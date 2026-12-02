/** Snapshot job-start changes without updating the worktree, index or stash list. */
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFile, lstat, mkdtemp, readFile, readdir, realpath, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import { classifyProtectedPath, normalizeRelPath } from './test-guard.ts'

export interface BaselineSnapshot {
  tree: string | null
  untracked: Record<string, string>
  complete: boolean
}

const exec = promisify(execFile)

export async function captureBaselineSnapshot(cwd: string, signal = AbortSignal.timeout(8000), limit = 256): Promise<BaselineSnapshot> {
  const result: BaselineSnapshot = { tree: null, untracked: {}, complete: false }
  if (!cwd) return result
  const resolved = await realpath(cwd).catch(()=>null)
  if (!resolved) return result
  const root = resolved
  async function git(args: string[], env = process.env) {
    const {stdout} = await exec('git', args, { cwd:root, env, signal, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 })
    return stdout
  }

  try {
    const repo = (await git(['rev-parse', '--show-toplevel'])).trimEnd()
    const head = (await git(['rev-parse','--verify','HEAD']).catch(()=> '')).trim()
    if (head) {
      const index = (await git(['rev-parse','--path-format=absolute','--git-path','index'])).trimEnd()
      const temp = await mkdtemp(join(tmpdir(),'dsh-loop-index-'))
      try {
        const copy = join(temp,'index')
        await copyFile(index,copy)
        result.tree = (await git(['-c','core.splitIndex=false','stash','create'], { ...process.env, GIT_INDEX_FILE:copy })).trim() || head
      } finally {
        await rm(temp,{recursive:true,force:true})
      }
    }
    const names = (await git(['ls-files', '-z', '--full-name', '--others', '--exclude-standard'])).split('\0').filter(Boolean)
    const protectedPaths = names.map(name => relative(root, resolve(repo, name)))
      .filter(name => name && !isAbsolute(name) && name !== '..' && !name.startsWith('..' + sep) && classifyProtectedPath(name))
    result.complete = protectedPaths.length <= limit
    for (const name of protectedPaths.slice(0, limit)) {
      try {
        const path = resolve(root, name)
        if (!(await lstat(path)).isFile()) { result.complete = false; continue }
        const bytes = await readFile(path, {signal})
        result.untracked[normalizeRelPath(name)] = createHash('sha256').update(bytes).digest('hex')
      } catch {
        result.complete = false
        signal.throwIfAborted()
      }
    }
  } catch {
    // A non-git workspace has no commit to diff against; record the protected files that already exist
    // so overwriting one later is reported as a modification instead of a new test.
    const found: string[] = []
    let complete = true
    async function walk(dir: string, depth: number): Promise<void> {
      if (!complete) return
      if (depth > 8) { complete = false; return }
      let entries
      try { entries = await readdir(dir, { withFileTypes: true }) } catch { return }
      for (const entry of entries) {
        signal.throwIfAborted()
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'coverage' || entry.name.startsWith('.')) continue
        const full = join(dir, entry.name)
        if (entry.isDirectory()) { await walk(full, depth + 1); continue }
        if (!entry.isFile()) continue
        const name = normalizeRelPath(relative(root, full))
        if (!classifyProtectedPath(name)) continue
        if (found.length >= limit) { complete = false; return }
        found.push(name)
      }
    }
    await walk(root, 0)
    for (const name of found) {
      try {
        const bytes = await readFile(resolve(root, name), { signal })
        result.untracked[name] = createHash('sha256').update(bytes).digest('hex')
      } catch {
        complete = false
        signal.throwIfAborted()
      }
    }
    result.complete = complete
  }
  return result
}
