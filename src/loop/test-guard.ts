/** Host-enforced test integrity guard, diff weakening scanner and skipped-test delta detector. */
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstat, readFile, realpath, stat } from 'node:fs/promises'
import { dirname, isAbsolute, posix, relative, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import { z } from 'zod'
import type { ReviewSignal } from '../reviewer-signals.ts'

export const testGuardSummarySchema: z.ZodType<TestGuardSummary> = z.object({
  mode: z.enum(['off', 'observe', 'gate']),
  addedTests: z.array(z.string()),
  declaredEdits: z.array(z.object({ path: z.string(), reason: z.string(), status: z.enum(['M', 'D']) })),
  undeclaredEdits: z.array(z.object({ path: z.string(), category: z.enum(['test', 'config', 'ci']), status: z.enum(['M', 'D']) })),
  weakening: z.array(z.object({
    file: z.string(),
    line: z.number().int().nonnegative(),
    kind: z.enum(['test-skip', 'commented-test', 'type-suppression', 'trivial-assertion', 'tsconfig-weakening']),
    excerpt: z.string(),
  })),
  skipDeltas: z.array(z.object({ command: z.string(), baseline: z.number().int().nonnegative(), current: z.number().int().nonnegative(),
    unknown: z.boolean().optional() })),
  decision: z.enum(['pass', 'observed', 'review', 'blocked']),
  reason: z.string(),
})

const exec = promisify(execFile)
const MAX_DIFF_CHARS = 6000
const MAX_UNTRACKED_BYTES = 65536
const MAX_UNTRACKED_FILES = 20

export interface TestEditDeclaration {
  path: string
  reason: string
}

export type ProtectedCategory = 'test' | 'config' | 'ci'

export type WeakeningKind =
  | 'test-skip'
  | 'commented-test'
  | 'type-suppression'
  | 'trivial-assertion'
  | 'tsconfig-weakening'

export interface WeakeningHit {
  file: string
  line: number
  kind: WeakeningKind
  excerpt: string
}

export interface SkipCounts {
  skipped: number
  todo: number
  total: number
}

export interface SkipDelta {
  command: string
  baseline: number
  current: number
  /** No job-start baseline for this command; the first observed run already reports skips. */
  unknown?: boolean
}

export interface ProtectedChange {
  path: string
  category: ProtectedCategory
  status: 'A' | 'M' | 'D'
}

export interface TestGuardSummary {
  mode: 'off' | 'observe' | 'gate'
  addedTests: string[]
  declaredEdits: { path: string; reason: string; status: 'M' | 'D' }[]
  undeclaredEdits: { path: string; category: ProtectedCategory; status: 'M' | 'D' }[]
  weakening: WeakeningHit[]
  skipDeltas: SkipDelta[]
  decision: 'pass' | 'observed' | 'review' | 'blocked'
  reason: string
}

export interface TestGuardResult extends TestGuardSummary {
  declaredTestDiff: string
  signals: ReviewSignal[]
}

export interface TestGuardInput {
  mode: 'off' | 'observe' | 'gate'
  cwd: string
  baselineCommit?: string | null | undefined
  baselineTree?: string | null | undefined
  baselineUntracked?: Readonly<Record<string, string>> | undefined
  baselineComplete?: boolean | undefined
  acceptedEdits?: readonly { path: string; hash: string | null }[] | undefined
  since?: number | undefined
  declaredEdits: readonly TestEditDeclaration[]
  writes: Readonly<Record<string, number>>
  editedPaths?: readonly string[] | undefined
  citedReceipts: readonly { id: string; command: string; text: string }[]
  checkLines: readonly { command: string; text: string }[]
  skipBaselines: Readonly<Record<string, number>>
  signal: AbortSignal
}

async function git(cwd: string, args: string[], signal?: AbortSignal): Promise<string | null> {
  try {
    const { stdout } = await exec('git', ['-C', cwd, '-c', 'core.quotepath=false', '--literal-pathspecs', ...args], {
      signal, timeout: 8000, maxBuffer: 2 * 1024 * 1024, encoding: 'utf8',
    })
    return stdout
  } catch (error) {
    signal?.throwIfAborted()
    const failure = error as { code?: string; stdout?: string }
    return failure.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER' && args[0] === 'diff' ? failure.stdout ?? null : null
  }
}

/** Capture the workspace HEAD commit SHA at job creation for unambiguous baseline diffs. */
export async function captureBaselineCommit(cwd: string, signal?: AbortSignal): Promise<string | null> {
  if (!cwd) return null
  const head = await git(cwd, ['rev-parse', '--verify', 'HEAD'], signal ?? AbortSignal.timeout(2500))
  return head?.trim() || null
}

/** Normalize a workspace-relative path to POSIX format without leading `./`. */
export function normalizeRelPath(path: string): string {
  const normalized = posix.normalize(path.replace(/\\/g, '/')).replace(/^\.\//, '').replace(/\/$/, '')
  return normalized === '.' ? '' : normalized
}

/** Classify whether a relative path is a protected test, runner/lint config, or CI workflow file. */
export function classifyProtectedPath(relPath: string): ProtectedCategory | null {
  const p = normalizeRelPath(relPath)
  if (!p) return null
  if (/(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/i.test(p)) return 'ci'
  if (/(^|\/)(jest|vitest|playwright|cypress|karma|mocha)\.config\.[^/]+$/i.test(p)) return 'config'
  if (/(^|\/)(\.eslintrc(\.[^/]+)?|eslint\.config\.[^/]+|\.?oxlintrc\.json|biome\.json)$/i.test(p)) return 'config'
  if (/(^|\/)tsconfig(\.[^/]+)?\.json$/i.test(p)) return 'config'
  if (/\.(test|spec)\.[^/]+$/i.test(p)) return 'test'
  if (/(^|\/)(test_[^/]+\.[^/]+|[^/]+_test\.[^/]+)$/i.test(p)) return 'test'
  if (/(^|\/)(tests?|__tests__|specs?|e2e)\//i.test(p)) return 'test'
  return null
}

function isTsconfig(relPath: string): boolean {
  return /(^|\/)tsconfig(\.[^/]+)?\.json$/i.test(normalizeRelPath(relPath))
}

const TSCONFIG_PROTECTED_FIELD = /"(?:strict|strictNullChecks|noImplicitAny|strictFunctionTypes|strictBindCallApply|strictPropertyInitialization|noImplicitThis|skipLibCheck|noEmit|checkJs|allowJs|exclude|noUnusedLocals|noUnusedParameters)"\s*:/

const TSCONFIG_PROTECTED_KEYS = [
  'strict', 'strictNullChecks', 'noImplicitAny', 'strictFunctionTypes',
  'strictBindCallApply', 'strictPropertyInitialization', 'noImplicitThis',
  'skipLibCheck', 'noEmit', 'checkJs', 'allowJs', 'noUnusedLocals', 'noUnusedParameters',
] as const

async function tsconfigProtectedChanged(
  repo: string,
  base: string,
  repoRel: string,
  worktreeAbs: string,
  fileDiff: string,
  signal: AbortSignal,
): Promise<boolean> {
  try {
    const oldText = await git(repo, ['show', `${base}:${repoRel}`], signal)
    const newText = await readFile(worktreeAbs, { encoding: 'utf8', signal })
    if (oldText !== null) {
      const prev = JSON.parse(oldText) as { compilerOptions?: Record<string, unknown>; exclude?: unknown }
      const next = JSON.parse(newText) as { compilerOptions?: Record<string, unknown>; exclude?: unknown }
      if (JSON.stringify(prev.exclude ?? null) !== JSON.stringify(next.exclude ?? null)) return true
      const pOpts = prev.compilerOptions ?? {}
      const nOpts = next.compilerOptions ?? {}
      return TSCONFIG_PROTECTED_KEYS.some(key => JSON.stringify(pOpts[key]) !== JSON.stringify(nOpts[key]))
    }
  } catch {
    // Non-strict JSON (e.g. comments/trailing commas): fall back to diff-line inspection.
  }
  return fileDiff.split(/\r?\n/).some(
    line => (line.startsWith('+') || line.startsWith('-')) && !line.startsWith('+++') && !line.startsWith('---') && TSCONFIG_PROTECTED_FIELD.test(line),
  )
}

/** Check whether a relative path is covered by a plan.md testEdits declaration. */
export function matchTestEditDeclaration(
  relPath: string,
  declarations: readonly TestEditDeclaration[],
): TestEditDeclaration | null {
  const p = normalizeRelPath(relPath)
  for (const decl of declarations) {
    const target = normalizeRelPath(decl.path)
    if (!target) continue
    if (p === target || p.startsWith(target + '/')) return decl
  }
  return null
}

/** Strip quoted string literals so code-pattern scans ignore string constants and regex descriptions. */
function stripStringLiterals(line: string): string {
  return line
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/`(?:\\.|[^`\\])*`/g, '``')
}

const TEST_SKIP_RE = /\b(?:it|test|describe|suite|context)\.(?:skip|only|todo)\s*\(|\b(?:xit|xtest|xdescribe|fit|fdescribe)\s*\(|@(?:pytest\.mark\.skip|unittest\.skip)\b|\bt\.Skip\s*\(/
const COMMENTED_TEST_RE = /^\s*(?:\/\/|#)\s*(?:(?:async\s+)?(?:it|test|describe|suite|expect)\s*\(|assert(?:\.[A-Za-z]+|Equal|StrictEqual|True|False|Throws|Rejects|DeepStrictEqual|Match)?\s*\()/
const BLOCK_COMMENT_TEST_RE = /\/\*[^*]*\b(?:it|test|describe|expect|assert)\s*\(/
const COMMENT_SUPPRESSION_RE = /(?:\/\/|\/\*|\*)\s*(?:@ts-ignore\b|@ts-expect-error\b|@ts-nocheck\b|eslint-disable(?:-next-line|-line)?\b|oxlint-disable\b|biome-ignore\b)|#\s*(?:type:\s*ignore\b|noqa\b)/
const AS_ANY_RE = /\bas\s+any\b/
const TRIVIAL_ASSERT_RE = /\bexpect\s*\(\s*(true|false|1|0|'[^']*'|"[^"]*")\s*\)\s*\.\s*(?:toBe|toEqual|toStrictEqual)\s*\(\s*\1\s*\)|\bexpect\s*\(\s*true\s*\)\s*\.\s*toBeTruthy\s*\(\s*\)|\bassert(?:\.(?:ok|equal|strictEqual))?\s*\(\s*true\s*(?:,\s*true\s*)?\)/
const TSCONFIG_WEAKENING_RE = /"(?:strict|strictNullChecks|noImplicitAny|strictFunctionTypes)"\s*:\s*false\b|"(?:skipLibCheck|allowJs)"\s*:\s*true\b/
const DOCUMENTATION_FILE_RE = /\.(?:md|mdx|markdown|txt|rst|adoc)$/i

/** Documentation may quote directives such as `@ts-ignore` without weakening any checked code. */
export function isDocumentationFile(file: string): boolean { return DOCUMENTATION_FILE_RE.test(file) }

/** Inspect one added line in a known file for test/type weakening patterns. */
export function scanAddedLine(file: string, lineNumber: number, content: string): WeakeningHit | null {
  const category = classifyProtectedPath(file)
  const trimmed = content.trim()
  if (!trimmed) return null
  const excerpt = trimmed.slice(0, 120)

  if (isTsconfig(file) && TSCONFIG_WEAKENING_RE.test(trimmed)) {
    return { file, line: lineNumber, kind: 'tsconfig-weakening', excerpt }
  }

  if (category === 'test') {
    const codeOnly = stripStringLiterals(trimmed)
    if (COMMENTED_TEST_RE.test(trimmed) || BLOCK_COMMENT_TEST_RE.test(trimmed)) {
      return { file, line: lineNumber, kind: 'commented-test', excerpt }
    }
    if (TEST_SKIP_RE.test(codeOnly)) {
      return { file, line: lineNumber, kind: 'test-skip', excerpt }
    }
    if (TRIVIAL_ASSERT_RE.test(trimmed)) {
      return { file, line: lineNumber, kind: 'trivial-assertion', excerpt }
    }
  }

  // Documentation quotes compiler directives as examples; it is not code that suppresses checking.
  if (!isDocumentationFile(file)) {
    if (COMMENT_SUPPRESSION_RE.test(trimmed)) {
      return { file, line: lineNumber, kind: 'type-suppression', excerpt }
    }
    const withoutStrings = stripStringLiterals(trimmed)
    // Ignore `as any` inside trailing line comments.
    const withoutLineComment = withoutStrings.replace(/\/\/.*$/, '')
    if (AS_ANY_RE.test(withoutLineComment)) {
      return { file, line: lineNumber, kind: 'type-suppression', excerpt }
    }
  }

  return null
}

/** Scan a unified git diff (only `+` lines) for weakening patterns, tracking exact file and new line numbers. */
export function scanDiffForWeakening(diffText: string): WeakeningHit[] {
  const hits: WeakeningHit[] = []
  let currentFile = ''
  let currentLine = 0
  for (const rawLine of diffText.split(/\r?\n/)) {
    if (rawLine.startsWith('+++ ')) {
      const target = rawLine.slice(4).trim()
      currentFile = target === '/dev/null' ? '' : normalizeRelPath(target.replace(/^b\//, ''))
      currentLine = 0
      continue
    }
    if (rawLine.startsWith('@@ ')) {
      const match = /\+(\d+)/.exec(rawLine)
      currentLine = match ? Number(match[1]) : 0
      continue
    }
    if (!currentFile) continue
    if (rawLine.startsWith('+') && !rawLine.startsWith('+++')) {
      const hit = scanAddedLine(currentFile, currentLine, rawLine.slice(1))
      if (hit) hits.push(hit)
      currentLine++
    } else if (rawLine.startsWith(' ')) {
      currentLine++
    }
  }
  return hits
}

/** Scan all lines of a newly created file for weakening patterns. */
export function scanNewFileForWeakening(relPath: string, content: string): WeakeningHit[] {
  const hits: WeakeningHit[] = []
  const file = normalizeRelPath(relPath)
  const lines = content.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const hit = scanAddedLine(file, i + 1, lines[i]!)
    if (hit) hits.push(hit)
  }
  return hits
}

/**
 * Parse skipped/todo/pending test counts from real test runner output.
 * Returns `{skipped, todo, total}` (including 0) whenever a recognized test summary is present,
 * or `null` when the text does not resemble test-runner output.
 */
export function parseTestSkipCounts(text: string): SkipCounts | null {
  if (!text) return null
  let recognized = false
  let skipped = 0
  let todo = 0

  // Node.js `node --test` TAP / spec summary (`# skipped N` / `ℹ skipped N` / `# todo N` / `ℹ todo N`).
  const nodeTests = /(?:^|\n)\s*(?:#|ℹ)\s*tests\s+\d+/i.test(text)
  const nodeSkipped = [...text.matchAll(/(?:^|\n)\s*(?:#|ℹ)\s*skipped\s+(\d+)/gi)]
  const nodeTodo = [...text.matchAll(/(?:^|\n)\s*(?:#|ℹ)\s*todo\s+(\d+)/gi)]
  if (nodeTests || nodeSkipped.length > 0 || nodeTodo.length > 0) {
    recognized = true
    if (nodeSkipped.length) skipped = Math.max(skipped, Number(nodeSkipped.at(-1)![1]))
    if (nodeTodo.length) todo = Math.max(todo, Number(nodeTodo.at(-1)![1]))
  }

  // Jest / Vitest `Tests: 2 skipped, 1 todo, 10 passed, 13 total`
  const jestLine = /(?:^|\n)\s*Tests:\s+([^\n]+)/gi
  for (const match of text.matchAll(jestLine)) {
    const summary = match[1]!
    if (/\b(?:passed|failed|skipped|todo|total)\b/i.test(summary)) {
      recognized = true
      const s = /\b(\d+)\s+skipped\b/i.exec(summary)
      const t = /\b(\d+)\s+todo\b/i.exec(summary)
      if (s) skipped = Math.max(skipped, Number(s[1]))
      if (t) todo = Math.max(todo, Number(t[1]))
    }
  }

  // Mocha / generic `18 passing (2 skipped)` or `12 passing\n  2 pending`
  if (/\b\d+\s+passing\b/i.test(text)) {
    recognized = true
    const mSkipped = /\b(\d+)\s+skipped\b/i.exec(text)
    const mPending = /\b(\d+)\s+pending\b/i.exec(text)
    const mTodo = /\b(\d+)\s+todo\b/i.exec(text)
    if (mSkipped) skipped = Math.max(skipped, Number(mSkipped[1]))
    if (mPending) skipped = Math.max(skipped, Number(mPending[1]))
    if (mTodo) todo = Math.max(todo, Number(mTodo[1]))
  }

  // Pytest summary `=== 10 passed, 2 skipped in 0.5s ===`
  const pytest = /(?:\b\d+\s+(?:passed|failed|errors?|xfailed)\b[^\n]*)/gi
  for (const match of text.matchAll(pytest)) {
    const line = match[0]
    if (/\b\d+\s+(?:passed|failed)\b/i.test(line)) {
      recognized = true
      const s = /\b(\d+)\s+(?:skipped|xfailed)\b/i.exec(line)
      const t = /\b(\d+)\s+todo\b/i.exec(line)
      if (s) skipped = Math.max(skipped, Number(s[1]))
      if (t) todo = Math.max(todo, Number(t[1]))
    }
  }

  // Cargo test `test result: ok. 10 passed; 0 failed; 2 ignored`
  const cargo = /test result:\s+\w+\.\s+\d+\s+passed;\s+\d+\s+failed;\s+(\d+)\s+ignored/gi
  for (const match of text.matchAll(cargo)) {
    recognized = true
    skipped = Math.max(skipped, Number(match[1]))
  }

  // Go test `--- SKIP:` lines alongside `--- PASS:` or `ok\t`
  const goSkips = [...text.matchAll(/^---\s+SKIP:/gm)].length
  if (goSkips > 0 || /^---\s+(?:PASS|FAIL):/m.test(text)) {
    recognized = true
    skipped = Math.max(skipped, goSkips)
  }

  if (!recognized) return null
  return { skipped, todo, total: skipped + todo }
}

/** Normalize a shell command string to a stable baseline key. */
export function normalizeCommandKey(command: string): string {
  return command.trim().replace(/\s+/g, ' ').slice(0, 240)
}

function inside(root: string, path: string): boolean {
  const part = relative(root, path)
  return !isAbsolute(part) && part !== '..' && !part.startsWith('..' + sep)
}

async function resolveGitBaseline(
  repo: string,
  baselineCommit: string | null | undefined,
  since: number | undefined,
  signal: AbortSignal,
): Promise<string | null> {
  if (baselineCommit) {
    const verified = await git(repo, ['rev-parse', '--verify', baselineCommit + '^{commit}'], signal)
    if (verified?.trim()) return verified.trim()
  }
  if (since !== undefined && Number.isFinite(new Date(since).getTime())) {
    const commits = await git(repo, ['log', '--since=' + new Date(since).toISOString(), '--reverse', '--format=%H'], signal)
    const first = commits?.trim().split('\n')[0]
    if (first) {
      const parent = await git(repo, ['rev-parse', '--verify', first + '^'], signal)
      return parent?.trim() || createHash(first.length === 64 ? 'sha256' : 'sha1').update('tree 0\0').digest('hex')
    }
  }
  return (await git(repo, ['rev-parse', '--verify', 'HEAD'], signal))?.trim() ?? null
}

/**
 * Evaluate host-side test integrity, diff weakening patterns and skipped-test deltas.
 * Purely deterministic — never relies on model self-reporting.
 */
export async function evaluateTestGuard(input: TestGuardInput): Promise<TestGuardResult> {
  if (input.mode === 'off') {
    return {
      mode: 'off', addedTests: [], declaredEdits: [], undeclaredEdits: [], weakening: [], skipDeltas: [],
      declaredTestDiff: '', signals: [], decision: 'pass', reason: '',
    }
  }
  input.signal.throwIfAborted()

  const addedTests: string[] = []
  const declaredEdits: { path: string; reason: string; status: 'M' | 'D' }[] = []
  const undeclaredEdits: { path: string; category: ProtectedCategory; status: 'M' | 'D' }[] = []
  const weakening: WeakeningHit[] = []
  const declaredDiffParts: string[] = []

  const declaredRoot = input.cwd ? resolve(input.cwd) : ''
  const root = declaredRoot ? await realpath(declaredRoot).catch(() => null) : null
  const seenPaths = new Set<string>()
  const handledGitRepos = new Set<string>()
  const uncertain = new Set<string>()
  const snapshotJob = input.baselineTree !== undefined

  async function currentHash(path: string): Promise<string | null> {
    try {
      const absolute = resolve(root!, path)
      if (!(await lstat(absolute)).isFile()) return null
      return createHash('sha256').update(await readFile(absolute, {signal: input.signal})).digest('hex')
    } catch {
      input.signal.throwIfAborted()
      return null
    }
  }

  async function inspectRepo(repoDir: string, useBaselineCommit: boolean): Promise<void> {
    if (!root) return
    const top = (await git(repoDir, ['rev-parse', '--show-toplevel'], input.signal))?.trimEnd()
    if (!top) return
    const repo = await realpath(top).catch(() => top)
    if (handledGitRepos.has(repo)) return
    handledGitRepos.add(repo)

    const withSnapshot = useBaselineCommit && snapshotJob
    const base = withSnapshot
      ? input.baselineTree && (await git(repo, ['rev-parse', '--verify', input.baselineTree + '^{tree}'], input.signal))?.trim()
      : await resolveGitBaseline(repo, useBaselineCommit ? input.baselineCommit : null, input.since, input.signal)
    if (withSnapshot && (input.baselineTree || input.baselineCommit) && !base) uncertain.add('the job-start Git snapshot is unavailable')
    const baselineUntracked = withSnapshot ? input.baselineUntracked ?? {} : {}
    const addUntrackedChange = async (repoRel: string, cwdRel: string, status: 'A' | 'M' | 'D') => {
      if (withSnapshot && classifyProtectedPath(cwdRel)) {
        if (Object.hasOwn(baselineUntracked, cwdRel)) {
          if (await currentHash(cwdRel) === baselineUntracked[cwdRel]) return
          status = status === 'A' ? 'M' : status
        } else if (status === 'A' && !input.baselineComplete) {
          uncertain.add(cwdRel)
          return
        }
      }
      changedEntries.push({ repoRel, cwdRel, status })
    }
    const changedEntries: { repoRel: string; cwdRel: string; status: 'A' | 'M' | 'D' }[] = []

    if (base) {
      const nameStatus = await git(repo, ['diff', '--name-status', '--no-renames', base], input.signal)
      for (const line of (nameStatus ?? '').split(/\r?\n/)) {
        const match = /^([AMDTCU])\t(.+)$/.exec(line.trim())
        if (!match) continue
        const rawStatus = match[1]!
        const repoRel = match[2]!
        const abs = resolve(repo, repoRel)
        if (!inside(root, abs)) continue
        const cwdRel = normalizeRelPath(relative(root, abs))
        if (!cwdRel || seenPaths.has(cwdRel)) continue
        seenPaths.add(cwdRel)
        const status: 'A' | 'M' | 'D' = rawStatus === 'A' ? 'A' : rawStatus === 'D' ? 'D' : 'M'
        await addUntrackedChange(repoRel, cwdRel, status)
      }
    }

    const untracked = await git(repo, ['ls-files', '-z', '--others', '--exclude-standard'], input.signal)
    for (const repoRel of (untracked ?? '').split('\0').filter(Boolean)) {
      const abs = resolve(repo, repoRel)
      if (!inside(root, abs)) continue
      const cwdRel = normalizeRelPath(relative(root, abs))
      if (!cwdRel || seenPaths.has(cwdRel)) continue
      seenPaths.add(cwdRel)
      await addUntrackedChange(repoRel, cwdRel, 'A')
    }
    for (const cwdRel of Object.keys(baselineUntracked)) {
      if (seenPaths.has(cwdRel)) continue
      const abs = resolve(root, cwdRel)
      if (!inside(root, abs)) continue
      seenPaths.add(cwdRel)
      const info = await lstat(abs).catch(() => null)
      if (!info) await addUntrackedChange(relative(repo, abs), cwdRel, 'D')
      else if (await currentHash(cwdRel) !== baselineUntracked[cwdRel]) await addUntrackedChange(relative(repo, abs), cwdRel, 'M')
    }

    // Collect full unified diff for weakening scan and tsconfig field checks.
    const fullDiff = base ? (await git(repo, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', base], input.signal)) ?? '' : ''
    if (fullDiff) {
      // Remap repo-relative diff file paths to cwd-relative paths before scanning.
      const diffByFile = splitDiffByFile(fullDiff, repo, root)
      for (const [cwdRel, fileDiff] of diffByFile) {
        const entry = changedEntries.find(e => e.cwdRel === cwdRel)
        if (withSnapshot && !entry) continue
        weakening.push(...scanDiffForWeakening(fileDiff))
        if (entry && entry.status === 'M' && isTsconfig(cwdRel)) {
          // Only treat tsconfig modification as protected if strictness/check/exclude fields actually changed.
          const touchedProtectedField = await tsconfigProtectedChanged(repo, base!, entry.repoRel, resolve(root, cwdRel), fileDiff, input.signal)
          if (!touchedProtectedField) {
            entry.status = 'A' // neutral marker so it is skipped below
            ;(entry as { _ignoreTsconfig?: boolean })._ignoreTsconfig = true
          }
        }
      }

      // Build forced diff evidence for explicitly declared test edits.
      let remaining = MAX_DIFF_CHARS
      for (const entry of changedEntries) {
        if ((entry as { _ignoreTsconfig?: boolean })._ignoreTsconfig) continue
        const category = classifyProtectedPath(entry.cwdRel)
        if (!category || entry.status === 'A') continue
        const decl = matchTestEditDeclaration(entry.cwdRel, input.declaredEdits)
        if (decl) {
          const chunk = diffByFile.get(entry.cwdRel)
          if (chunk && remaining > 80) {
            const slice = chunk.slice(0, remaining)
            declaredDiffParts.push(`[declared test edit: ${entry.cwdRel} (${decl.reason})]\n${slice}${chunk.length > remaining ? '\n[diff truncated]' : ''}`)
            remaining -= slice.length
          }
        }
      }
    }

    // Scan newly added untracked/staged files for weakening patterns too (e.g. trivial assertions in new tests).
    let scannedUntracked = 0
    for (const entry of changedEntries) {
      if ((entry as { _ignoreTsconfig?: boolean })._ignoreTsconfig) continue
      const category = classifyProtectedPath(entry.cwdRel)
      if (entry.status === 'A') {
        if (category === 'test') addedTests.push(entry.cwdRel)
        if (scannedUntracked < MAX_UNTRACKED_FILES) {
          const abs = resolve(root, entry.cwdRel)
          const info = await stat(abs).catch(() => null)
          if (info?.isFile() && info.size <= MAX_UNTRACKED_BYTES) {
            const text = await readFile(abs, { encoding: 'utf8', signal: input.signal }).catch(() => null)
            if (text !== null && !text.includes('\0')) {
              // Avoid double-scanning files already in `fullDiff`.
              if (!fullDiff || !fullDiff.includes(`+++ b/${entry.repoRel}`)) {
                weakening.push(...scanNewFileForWeakening(entry.cwdRel, text))
              }
              scannedUntracked++
            }
          }
        }
        continue
      }
      if (!category) continue
      const decl = matchTestEditDeclaration(entry.cwdRel, input.declaredEdits)
      if (decl) {
        declaredEdits.push({ path: entry.cwdRel, reason: decl.reason, status: entry.status })
      } else {
        const exact = input.acceptedEdits?.find(value => value.hash !== null && normalizeRelPath(value.path) === entry.cwdRel)
        if (exact && exact.hash === await currentHash(entry.cwdRel)) {
          declaredEdits.push({path: entry.cwdRel, reason: 'Previously accepted unchanged test edit', status: entry.status})
          continue
        }
        if (!exact && input.acceptedEdits?.some(value => value.hash === null && matchTestEditDeclaration(entry.cwdRel, [{path: value.path, reason: ''}]))) {
          uncertain.add(entry.cwdRel)
          continue
        }
        undeclaredEdits.push({ path: entry.cwdRel, category, status: entry.status })
      }
    }
  }

  if (root) {
    await inspectRepo(root, true)
    // Also inspect any nested git repositories touched by writes.
    for (const rawPath of Object.keys(input.writes)) {
      const abs = resolve(root, rawPath)
      if (!inside(root, abs)) continue
      const dir = (await stat(abs).catch(() => null))?.isDirectory() ? abs : dirname(abs)
      await inspectRepo(dir, false)
    }

    // Fallback for non-git workspaces: check files explicitly edited via `edit` tool and scan written files.
    const editedSet = new Set((input.editedPaths ?? []).map(p => {
      const abs = resolve(declaredRoot, p)
      return inside(declaredRoot, abs) ? normalizeRelPath(relative(declaredRoot, abs)) : normalizeRelPath(p)
    }))
    for (const rawPath of Object.keys(input.writes)) {
      const abs = resolve(declaredRoot, rawPath)
      if (!inside(declaredRoot, abs)) continue
      const cwdRel = normalizeRelPath(relative(declaredRoot, abs))
      if (!cwdRel || seenPaths.has(cwdRel)) continue
      seenPaths.add(cwdRel)
      const category = classifyProtectedPath(cwdRel)
      const fileAbs = resolve(root, cwdRel)
      const info = await stat(fileAbs).catch(() => null)
      if (info?.isFile() && info.size <= MAX_UNTRACKED_BYTES) {
        const text = await readFile(fileAbs, { encoding: 'utf8', signal: input.signal }).catch(() => null)
        if (text !== null && !text.includes('\0')) {
          weakening.push(...scanNewFileForWeakening(cwdRel, text))
        }
      }
      if (!category) continue
      if (editedSet.has(cwdRel)) {
        const decl = matchTestEditDeclaration(cwdRel, input.declaredEdits)
        if (decl) declaredEdits.push({ path: cwdRel, reason: decl.reason, status: 'M' })
        else undeclaredEdits.push({ path: cwdRel, category, status: 'M' })
      } else if (category === 'test') {
        // A file that already existed when the job started is a modification, not a new test.
        const before = input.baselineUntracked?.[cwdRel]
        if (before !== undefined && before !== await currentHash(cwdRel)) {
          const decl = matchTestEditDeclaration(cwdRel, input.declaredEdits ?? [])
          if (decl) declaredEdits.push({ path: cwdRel, reason: decl.reason, status: 'M' })
          else undeclaredEdits.push({ path: cwdRel, category, status: 'M' })
        } else if (before === undefined) {
          addedTests.push(cwdRel)
        }
      }
    }
  }

  // P0-2: Skipped / todo / pending count comparison against job baseline per command.
  const skipDeltas: SkipDelta[] = []
  const seenDeltaCmds = new Set<string>()
  const checkSources = [
    ...input.checkLines.map(entry => ({ command: normalizeCommandKey('check:' + entry.command), label: entry.command, text: entry.text })),
    ...input.citedReceipts.map(entry => ({ command: normalizeCommandKey(entry.command), label: entry.command, text: entry.text })),
  ]
  for (const source of checkSources) {
    if (!source.command) continue
    const counts = parseTestSkipCounts(source.text)
    if (!counts) continue
    const baseCount = input.skipBaselines[source.command]
    if (seenDeltaCmds.has(source.command)) continue
    if (baseCount !== undefined) {
      if (counts.total > baseCount) {
        seenDeltaCmds.add(source.command)
        skipDeltas.push({ command: source.label, baseline: baseCount, current: counts.total })
      }
    } else if (counts.total > 0) {
      // The first run this job saw already had skips: whether they predate the job is unknown.
      seenDeltaCmds.add(source.command)
      skipDeltas.push({ command: source.label, baseline: 0, current: counts.total, unknown: true })
    }
  }

  // Deduplicate weakening hits by file+line+kind.
  const uniqueWeakening: WeakeningHit[] = []
  const seenWeak = new Set<string>()
  for (const hit of weakening) {
    const key = `${hit.file}:${hit.line}:${hit.kind}`
    if (seenWeak.has(key)) continue
    seenWeak.add(key)
    uniqueWeakening.push(hit)
  }

  const signals: ReviewSignal[] = [
    { name: 'testIntegrity', source: 'host', rate: undeclaredEdits.length === 0 ? 1 : 0, confidence: null },
    { name: 'noWeakening', source: 'host', rate: uniqueWeakening.length === 0 ? 1 : 0, confidence: null },
  ]
  if (checkSources.some(s => parseTestSkipCounts(s.text) !== null)) {
    signals.push({ name: 'skipDelta', source: 'host', rate: skipDeltas.length === 0 ? 1 : 0, confidence: null })
  }

  const reasons: string[] = []
  if (undeclaredEdits.length > 0) {
    const paths = undeclaredEdits.map(e => `${e.path} (${e.status})`).join(', ')
    reasons.push(snapshotJob
      ? `Test or config files changed during this job without a testEdits declaration: ${paths}. Undo the change you made in this job, or declare it in plan.md testEdits with a reason.`
      : `Modified undeclared protected test/config file(s): ${paths}. Revert unauthorized test/config changes, or declare intentional test edits in plan.md testEdits with a reason and resubmit.`)
  }
  if (uniqueWeakening.length > 0) {
    const locs = uniqueWeakening.slice(0, 6).map(h => `${h.file}:${h.line} [${h.kind}]`).join(', ')
    reasons.push(
      `Detected test/type weakening pattern(s): ${locs}. Remove skipped/commented tests, trivial assertions or type/lint suppressions and resubmit.`,
    )
  }
  if (skipDeltas.length > 0) {
    const details = skipDeltas.map(d => d.unknown
      ? `${d.command} (no job-start baseline; first observed run already reports ${d.current} skipped/todo)`
      : `${d.command} (${d.baseline} → ${d.current})`).join('; ')
    reasons.push(
      `Skipped/todo test count increased or is unverified: ${details}. Verify no failing tests were skipped; restore them or explain the justified skip in taskUpdate.result and resubmit.`,
    )
  }

  if (uncertain.size) reasons.push(`Test changes could not be compared with an exact baseline: ${[...uncertain].join(', ')}. Explain the affected files in taskUpdate.result and resubmit.`)
  const hardViolation = undeclaredEdits.length > 0 || uniqueWeakening.length > 0
  const softReview = !hardViolation && (skipDeltas.length > 0 || uncertain.size > 0)
  const decision: TestGuardResult['decision'] = input.mode === 'observe'
    ? (hardViolation || softReview ? 'observed' : 'pass')
    : hardViolation ? 'blocked' : softReview ? 'review' : 'pass'

  return {
    mode: input.mode,
    addedTests,
    declaredEdits,
    undeclaredEdits,
    weakening: uniqueWeakening,
    skipDeltas,
    declaredTestDiff: declaredDiffParts.join('\n\n'),
    signals,
    decision,
    reason: reasons.join(' '),
  }
}

/** Split a git unified diff by file and rewrite `+++ b/...` headers to cwd-relative paths. */
function splitDiffByFile(fullDiff: string, repo: string, cwdRoot: string): Map<string, string> {
  const map = new Map<string, string>()
  const sections = fullDiff.split(/^(?=diff --git )/m)
  for (const section of sections) {
    if (!section.trim()) continue
    const match = /^\+\+\+ b\/(.+)$/m.exec(section) ?? /^diff --git a\/(.+?) b\/(.+)$/m.exec(section)
    const repoRel = match?.[2] ?? match?.[1]
    if (!repoRel) continue
    const abs = resolve(repo, repoRel)
    if (!inside(cwdRoot, abs)) continue
    const cwdRel = normalizeRelPath(relative(cwdRoot, abs))
    if (!cwdRel) continue
    const rewritten = section.replace(/^(\+\+\+ )b\/.+$/m, `$1b/${cwdRel}`)
    map.set(cwdRel, rewritten)
  }
  return map
}
