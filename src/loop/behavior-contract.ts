/** Behavior checks bind literal human requirements to independent test files before product work. */
import { createHash } from 'node:crypto'
import { lstat } from 'node:fs/promises'
import { posix } from 'node:path'
import type { FileSystem, FsTarget } from '@deepseek-ai/dsh-fs'
import { parse } from 'acorn'
import { z } from 'zod'
import { isBehaviorCheckDraftFile } from './behavior-draft.ts'
import { excerpt } from './output-excerpt.ts'
import type { PlanDocument } from './plan-file.ts'

const maxChecksPerItem = 16
const maxFileBytes = 1024 * 1024
const maxTotalBytes = 64 * maxFileBytes
const requirementSchema = z.string().trim().min(1).max(1200)
export const reviewOnlyReasonSchema = z.string().trim().min(1).max(1200)

// Use a literal relative file on both Bash and PowerShell. In particular Node interprets globs itself.
const behaviorFileSchema = z.string().min(1).max(4096).refine(file =>
  file === file.trim() && /\.(?:js|mjs|cjs)$/.test(file)
  && /^[\p{L}\p{M}\p{N}\p{Pc} ./,+()@#=-]+$/u.test(file)
  && file.split('/').every(part => part !== '' && !/[. ]$/.test(part) && part.toLowerCase() !== '.git'),
  'Use a literal workspace-relative .mjs, .cjs or .js file without dot segments, quotes or glob patterns.')

export const behaviorCheckSchema = z.object({ requirement: requirementSchema, file: behaviorFileSchema }).strict()
export const behaviorChecksSchema = z.array(behaviorCheckSchema).min(1).max(maxChecksPerItem)
const frozenCheckSchema = behaviorCheckSchema.extend({ sha256: z.string().regex(/^[a-f0-9]{64}$/) })
const frozenTaskSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,40}$/),
  checks: z.array(frozenCheckSchema).max(maxChecksPerItem),
  reviewOnlyReason: reviewOnlyReasonSchema.optional(),
  /** Replaced by a fresh file after explicit human feedback. Never an eligible replacement file again. */
  retiredChecks: z.array(frozenCheckSchema).optional(),
}).strict().refine(task => (task.checks.length > 0) !== (task.reviewOnlyReason !== undefined),
  'A frozen item has executable checks or a qualitative reason.')

export const frozenBehaviorContractSchema = z.object({
  version: z.literal(1), tasks: z.array(frozenTaskSchema).min(1).max(100),
}).strict().refine(contract => new Set(contract.tasks.map(task => task.id)).size === contract.tasks.length,
  'Frozen task identifiers must be unique.')
export type BehaviorCheck = z.infer<typeof behaviorCheckSchema>
export type FrozenBehaviorContract = z.infer<typeof frozenBehaviorContractSchema>
type FrozenCheck = z.infer<typeof frozenCheckSchema>
type FrozenTask = z.infer<typeof frozenTaskSchema>

/** Only the Host can supply authorization from a recorded human feedback decision. */
export interface BehaviorRevision {
  feedback: string
  approvedTaskIds: ReadonlySet<string>
}

/** A complete shell command is generated from a validated literal path, including the option terminator. */
export function behaviorCheckCommand(file: string): string {
  return "node --test --test-reporter=tap -- './" + behaviorFileSchema.parse(file) + "'"
}

/** Reject links anywhere below the session workspace, also when a link happens to point back inside. */
async function resolveCheck(fs: FileSystem, root: FsTarget, file: string, signal: AbortSignal): Promise<FsTarget> {
  const cwd = fs.processPath(root)
  let path = ''
  for (const part of file.split('/')) {
    path = path ? path + '/' + part : part
    const entry = await fs.lstat(path, { cwd }, signal)
    if (entry?.type !== (path === file ? 'file' : 'directory')) {
      throw new Error('Behavior check must already exist as a regular file without symlinks inside this workspace: ' + file)
    }
  }
  const target = await fs.resolve(file, { cwd, signal })
  if (!fs.contains(root, target)) throw new Error('Behavior check escapes the task workspace: ' + file)
  // Providers that explicitly identify this local file allow a link-count check. Remote files never use host paths.
  const local = fs.processPath(target)
  const mapping = fs as FileSystem & { processPathFromHostPath?(path: string): string | undefined }
  if (mapping.processPathFromHostPath?.(local) === local && (await lstat(local)).nlink !== 1) {
    throw new Error('Behavior check must have its own file, without hard links: ' + file)
  }
  return target
}

/** Read through the same filesystem capability used for deliverables, never through a host-global path. */
async function readCheck(fs: FileSystem, root: FsTarget, file: string, signal: AbortSignal,
  inspect?: (file: string, source: string) => Promise<void>) {
  const target = await resolveCheck(fs, root, file, signal)
  const before = await fs.stat(target, signal)
  if (before?.type !== 'file' || (before.size ?? 0) > maxFileBytes) {
    throw new Error('Behavior check must be a regular test file of at most 1 MiB: ' + file)
  }
  const bytes = await fs.readBytes(target, signal, maxFileBytes)
  if (!bytes.length || bytes.length > maxFileBytes || (before.size !== undefined && before.size !== bytes.length)) {
    throw new Error('Empty, incomplete or oversized behavior check: ' + file)
  }
  const current = await resolveCheck(fs, root, file, signal)
  const after = await fs.stat(current, signal)
  if (fs.processPath(target) !== fs.processPath(current) || after?.type !== 'file' || before.version !== after.version) {
    throw new Error('Behavior check changed while its contents were read: ' + file)
  }
  let source: string
  try { source = new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  catch { throw new Error('Behavior check must contain UTF-8 JavaScript: ' + file) }
  await inspect?.(file, source)
  return { target, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, source: excerpt(source, 800) }
}

function sameClause(a: BehaviorCheck, b: BehaviorCheck): boolean {
  return a.file === b.file && a.requirement === b.requirement
}

function allChecks(task: FrozenTask): FrozenCheck[] {
  return [...task.checks, ...(task.retiredChecks ?? [])]
}

/** Deduplicate reads within one inspection, never between two sides of a test run. */
function checkReader(fs: FileSystem, root: FsTarget, signal: AbortSignal, inspect?: (file: string, source: string) => Promise<void>) {
  const snapshots = new Map<string, Awaited<ReturnType<typeof readCheck>>>()
  let totalBytes = 0
  async function read(file: string) {
    let snapshot = snapshots.get(file)
    if (!snapshot) {
      snapshot = await readCheck(fs, root, file, signal, inspect)
      totalBytes += snapshot.bytes
      if (totalBytes > maxTotalBytes) throw new Error('The independently frozen test files exceed the 64 MiB job limit.')
      snapshots.set(file, snapshot)
    }
    return snapshot
  }
  return { snapshots, read }
}

/** Validate the plumbing of a new job-specific test before it becomes immutable. Never run product code here. */
async function validateDraftImports(fs: FileSystem, root: FsTarget, file: string, source: string,
  planned: FsTarget[], signal: AbortSignal): Promise<void> {
  let program: ReturnType<typeof parse>
  try {
    if (file.endsWith('.cjs')) program = parse(source, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true })
    else {
      try { program = parse(source, { ecmaVersion: 'latest', sourceType: 'module' }) }
      catch (error) {
        if (!file.endsWith('.js')) throw error
        program = parse(source, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true })
      }
    }
  } catch (error) {
    throw new Error('Fix JavaScript syntax in behavior draft ' + file + ' before importing the plan: ' + (error instanceof Error ? error.message : String(error)))
  }
  const cwd = fs.processPath(root), directory = posix.dirname(file)
  for (const declaration of program.body) {
    if (declaration.type !== 'ImportDeclaration' && declaration.type !== 'ExportNamedDeclaration' && declaration.type !== 'ExportAllDeclaration') continue
    const specifier = declaration.source?.value
    if (typeof specifier !== 'string' || !/^\.{1,2}(?:\/|$)/.test(specifier)) continue
    // Node resolves ESM relative to the importing file and treats query/hash as module identifiers.
    const path = decodeURIComponent(specifier.split(/[?#]/, 1)[0]!)
    const target = await fs.resolve(posix.join(directory, path), { cwd, signal })
    const inside = fs.contains(root, target)
    const info = inside ? await fs.stat(target, signal) : undefined
    if (inside && (info?.type === 'file' || (!info && planned.some(affected => fs.processPath(affected) !== cwd && fs.contains(affected, target))))) continue
    const possible = planned.map(entry => fs.processPath(entry).replace(/\\/g, '/'))
      .filter(entry => posix.basename(entry) === posix.basename(path))
    const rootPath = cwd.replace(/\\/g, '/')
    const candidate = possible.length === 1 ? posix.relative(posix.join(rootPath, directory), possible[0]!) : ''
    const hint = candidate ? ' The relative import for the declared deliverable is ' + (candidate.startsWith('.') ? candidate : './' + candidate) + '.' : ''
    throw new Error('Fix the static import ' + JSON.stringify(specifier) + ' in ' + file
      + ' before freezing. It must resolve to a workspace file or a declared future deliverable.' + hint
      + ' The node:test working directory is the project root.')
  }
}

/**
 * Freeze each new file once, preserving existing hashes on reimport or replay.
 * Replacing an unfinished clause requires actual human feedback and a fresh independently frozen file.
 */
export async function bindBehaviorContract(fs: FileSystem, cwd: string, plan: PlanDocument, originalRequirement: string,
  signal: AbortSignal, previous?: FrozenBehaviorContract, revision?: BehaviorRevision, jobId?: string): Promise<FrozenBehaviorContract> {
  signal.throwIfAborted()
  const root = await fs.resolve(cwd, { signal })
  const nextIds = new Set(plan.tasks.map(task => task.id))
  const priorFiles = new Set<string>(), priorHashes = new Set<string>(), retiredFiles = new Set<string>()
  const affected = new Set(plan.tasks.flatMap(task => task.affectedPaths))
  const edits = new Set(plan.tasks.flatMap(task => (task.testEdits ?? []).map(edit => edit.path)))
  const owned: { target: FsTarget; wholeWorkspace: boolean }[] = [], planned: FsTarget[] = []
  for (const path of new Set([...affected, ...edits])) {
    const target = await fs.resolve(path, { cwd, signal })
    if (!fs.contains(root, target)) throw new Error('Declared deliverable or test edit escapes the task workspace: ' + path)
    owned.push({ target, wholeWorkspace: !edits.has(path) && fs.processPath(root) === fs.processPath(target) })
    if (affected.has(path)) planned.push(target)
  }
  const alreadyFrozen = new Set((previous?.tasks ?? []).flatMap(task => allChecks(task).map(check => check.file)))
  const { snapshots, read } = checkReader(fs, root, signal, async (file, source) => {
    if (jobId && isBehaviorCheckDraftFile(jobId, file) && !alreadyFrozen.has(file)) {
      await validateDraftImports(fs, root, file, source, planned, signal)
    }
  })
  for (const task of previous?.tasks ?? []) {
    if (!nextIds.has(task.id)) throw new Error('Preserve the frozen acceptance contract for task ' + task.id + '.')
    for (const check of allChecks(task)) {
      const current = await read(check.file)
      if (current.sha256 !== check.sha256) throw new Error('Restore the original frozen behavior check before continuing: ' + check.file)
      priorFiles.add(fs.processPath(current.target))
      priorHashes.add(check.sha256)
      if (task.retiredChecks?.includes(check)) retiredFiles.add(fs.processPath(current.target))
    }
  }
  const frozen: FrozenTask[] = []
  for (const task of plan.tasks) {
    const prior = previous?.tasks.find(item => item.id === task.id)
    if (task.taskType === 'opinion') {
      if (!task.reviewOnlyReason || task.behaviorChecks?.length) throw new Error('Opinion task ' + task.id + ' must declare only reviewOnlyReason explaining the qualitative assessment.')
      if (prior && prior.reviewOnlyReason !== task.reviewOnlyReason) throw new Error('Cannot replace a frozen behavior contract or its review-only reason for ' + task.id + '.')
      frozen.push({ id: task.id, checks: [], reviewOnlyReason: task.reviewOnlyReason })
      continue
    }
    if (!task.behaviorChecks?.length || task.reviewOnlyReason) throw new Error('Execution task ' + task.id + ' requires behaviorChecks tied to the original human requirement.')
    if (prior?.reviewOnlyReason !== undefined) throw new Error('Preserve the frozen review-only item and add its new execution requirement as a separate task.')
    const checks: FrozenCheck[] = []
    for (const check of task.behaviorChecks) {
      if (!originalRequirement.includes(check.requirement)) throw new Error('Behavior check for ' + task.id + ' must quote a literal excerpt of the original human requirement: ' + check.requirement)
      if (checks.some(item => sameClause(item, check))) throw new Error('Duplicate behavior check clause in ' + task.id + ': ' + check.file)
      const snapshot = await read(check.file)
      if (retiredFiles.has(fs.processPath(snapshot.target)) && !prior?.checks.some(item => sameClause(item, check))) {
        throw new Error('A retired behavior check cannot be registered as a new clause: ' + check.file)
      }
      const dedicated = !!jobId && isBehaviorCheckDraftFile(jobId, check.file)
      if (owned.some(path => fs.contains(path.target, snapshot.target) && !(path.wholeWorkspace && dedicated))) {
        throw new Error('Use an independent behavior check outside every declared deliverable or test edit: ' + check.file)
      }
      checks.push({ ...check, sha256: snapshot.sha256 })
    }
    const removed = prior?.checks.filter(old => !checks.some(check => sameClause(check, old))) ?? []
    const added = checks.filter(check => !prior?.checks.some(old => sameClause(check, old)))
    if (removed.length) {
      const userChanged = revision?.feedback.trim() && !revision.approvedTaskIds.has(task.id)
        && plan.changes.at(-1)?.affectedTaskIds.includes(task.id)
      const coversRemoved = added.length >= removed.length
        && new Set(added.map(check => check.file)).size >= new Set(removed.map(check => check.file)).size
        && new Set(added.map(check => check.requirement)).size >= new Set(removed.map(check => check.requirement)).size
      if (!revision || !userChanged || !coversRemoved || added.some(check => !revision.feedback.includes(check.requirement)
        || priorFiles.has(fs.processPath(snapshots.get(check.file)!.target)) || priorHashes.has(check.sha256))) {
        throw new Error('A frozen clause can only be replaced for an unfinished task named in a human revision, using its exact feedback and a new test file: ' + task.id)
      }
    }
    const retiredChecks = [...(prior?.retiredChecks ?? []), ...removed]
    frozen.push({ id: task.id, checks, ...(retiredChecks.length ? { retiredChecks } : {}) })
  }
  return { version: 1, tasks: frozen }
}

/** Re-read the selected item, or the whole contract, before and after the approved test runner. */
export async function verifyBehaviorContract(fs: FileSystem, cwd: string, contract: FrozenBehaviorContract,
  signal: AbortSignal, taskId?: string, inspect?: (file: string, source: string) => Promise<void>): Promise<Record<string, string>> {
  signal.throwIfAborted()
  const tasks = taskId === undefined ? contract.tasks : contract.tasks.filter(task => task.id === taskId)
  if (!tasks.length) throw new Error('No frozen behavior contract for task ' + String(taskId) + '.')
  const { snapshots, read } = checkReader(fs, await fs.resolve(cwd, { signal }), signal, inspect)
  for (const check of tasks.flatMap(allChecks)) {
    const current = await read(check.file)
    if (current.sha256 !== check.sha256) throw new Error('Frozen behavior check changed after plan import. Restore the originally bound file: ' + check.file)
  }
  return Object.fromEntries(tasks.flatMap(task => task.checks.map(check => [check.file, snapshots.get(check.file)!.source])))
}
