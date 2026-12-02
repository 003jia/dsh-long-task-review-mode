/** Host-collected changes and text excerpts for the plan's declared deliverables. */
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFile, realpath, stat } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path'
import { promisify } from 'node:util'

const DIFF_CHARS = 4000, MAX_FILE_BYTES = 262144, MAX_EXCERPT_LINES = 80, TOTAL_CHARS = 8000
const exec = promisify(execFile)

async function git(cwd: string, args: string[], signal: AbortSignal): Promise<string | null> {
  try {
    const {stdout} = await exec('git', ['-C', cwd, '--literal-pathspecs', ...args], {
      signal, timeout: 8000, maxBuffer: 512 * 1024, encoding: 'utf8',
    })
    return stdout
  } catch (error) {
    signal.throwIfAborted()
    // Large diffs may still supply a useful, bounded prefix. Other errors have no trusted output.
    const failure = error as {code?: string; stdout?: string}
    return failure.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER' && args[0] === 'diff' ? failure.stdout ?? null : null
  }
}

function inside(root: string, path: string): boolean {
  const part = relative(root, path)
  return !isAbsolute(part) && part !== '..' && !part.startsWith('..' + sep)
}

/** Resolve the nearest existing ancestor so deleted deliverables can still contribute a diff. */
async function inspectPath(root: string, path: string): Promise<{directory: string; file: string | null} | null> {
  let ancestor = path
  for (;;) {
    try {
      const target = await realpath(ancestor)
      if (!inside(root, target)) return null
      const info = await stat(target)
      return {
        directory: info.isDirectory() ? target : dirname(ancestor),
        file: ancestor === path && info.isFile() && info.size <= MAX_FILE_BYTES ? target : null,
      }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (ancestor === root || (code !== 'ENOENT' && code !== 'ENOTDIR')) return null
      ancestor = dirname(ancestor)
    }
  }
}

async function baseline(repo: string, paths: string[], since: number | undefined, signal: AbortSignal): Promise<string | null> {
  if (since !== undefined && Number.isFinite(new Date(since).getTime())) {
    const commits = await git(repo, ['log', '--since=' + new Date(since).toISOString(), '--reverse', '--format=%H', '--', ...paths], signal)
    const first = commits?.trim().split('\n')[0]
    if (first) {
      const parent = await git(repo, ['rev-parse', '--verify', first + '^'], signal)
      // A first commit has no parent. Git's empty-tree ID follows the repository's hash algorithm.
      return parent?.trim() || createHash(first.length === 64 ? 'sha256' : 'sha1').update('tree 0\0').digest('hex')
    }
  }
  return (await git(repo, ['rev-parse', '--verify', 'HEAD'], signal))?.trim() ?? null
}

/** Collect bounded diffs per repository and excerpts of regular text files, including untracked files. */
export async function codeEvidence(cwd: string, paths: readonly string[], signal: AbortSignal, since?: number): Promise<string> {
  signal.throwIfAborted()
  if (!cwd || paths.length === 0) return ''
  const declaredRoot = resolve(cwd)
  const root = await realpath(declaredRoot).catch(() => null)
  if (!root) return ''
  const repositories = new Map<string, string[]>()
  const directoryRepos = new Map<string, string | null>()
  const files: {label: string; path: string}[] = []
  for (const label of paths) {
    signal.throwIfAborted()
    const absolute = resolve(declaredRoot, label)
    if (!inside(declaredRoot, absolute)) continue
    const path = resolve(root, relative(declaredRoot, absolute))
    const info = await inspectPath(root, path)
    if (!info) continue
    if (info.file !== null) files.push({label, path: info.file})
    let repo = directoryRepos.get(info.directory)
    if (repo === undefined) {
      repo = (await git(info.directory, ['rev-parse', '--show-toplevel'], signal))?.trimEnd() ?? null
      directoryRepos.set(info.directory, repo)
    }
    if (repo) {
      const entries = repositories.get(repo)
      if (entries) entries.push(path)
      else repositories.set(repo, [path])
    }
  }

  const parts: string[] = []
  let remaining = DIFF_CHARS
  for (const [repo, affected] of repositories) {
    if (remaining <= 0) break
    const base = await baseline(repo, affected, since, signal)
    if (!base) continue
    const diff = await git(repo, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', base, '--', ...affected], signal)
    if (!diff?.trim()) continue
    const header = '[git diff ' + base.slice(0, 7) + '..worktree]\n'
    const marker = '\n[diff truncated]'
    remaining = Math.min(remaining, TOTAL_CHARS - parts.join('\n').length - header.length - marker.length - 1)
    if (remaining <= 0) break
    parts.push(header + diff.slice(0, remaining) + (diff.length > remaining ? marker : ''))
    remaining -= Math.min(diff.length, remaining)
  }
  let budget = TOTAL_CHARS - parts.join('\n').length - 16
  for (const {label, path} of files) {
    signal.throwIfAborted()
    if (budget <= 120) break
    try {
      const text = await readFile(path, {encoding: 'utf8', signal})
      if (text.includes('\0')) continue
      const block = '[file ' + label + ']\n' + text.split('\n').slice(0, MAX_EXCERPT_LINES).join('\n')
      if (block.length > budget) break
      parts.push(block)
      budget -= block.length + 1
    } catch {
      signal.throwIfAborted() // Other read errors mean the file was removed or became unavailable.
    }
  }
  return parts.join('\n')
}

/** Job-local source changes for deterministic checks, independent of the model evidence budget. */
export async function jobSourceDiff(cwd: string, paths: readonly string[], baselineTree: string | null, startedAt: number, signal: AbortSignal): Promise<string> {
  if (!cwd || !paths.length) return ''
  const root = await realpath(cwd).catch(() => null)
  if (!root) return ''
  const allowed = paths.map(path => resolve(root, path)).filter(path => inside(root, path))
  if (!allowed.length) return ''
  const diff = baselineTree ? await git(root, ['diff','--no-color','--no-ext-diff','--no-textconv',baselineTree,'--',...allowed],signal) : null
  const untracked = await git(root, ['ls-files','--others','--exclude-standard','--full-name','-z','--',...allowed],signal)
  const repo = (await git(root,['rev-parse','--show-toplevel'],signal))?.trimEnd()
  const parts = diff ? [diff] : []
  for (const name of (untracked ?? '').split('\0').filter(Boolean)) {
    if (!repo) break
    const path = resolve(repo, name)
    if (!inside(root,path)) continue
    try {
      const target = await realpath(path)
      if (target !== path) continue
      const info = await stat(path)
      if (!info.isFile() || info.size > MAX_FILE_BYTES || info.birthtimeMs < startedAt) continue
      const text = await readFile(path,{encoding:'utf8',signal})
      if (!text.includes('\0')) parts.push('+++ b/' + name + '\n' + text.split('\n').map(line=>'+'+line).join('\n'))
    } catch {
      signal.throwIfAborted()
    }
  }
  return parts.join('\n')
}
