import {lstatSync} from 'node:fs'
import {dirname, relative, resolve, sep} from 'node:path'

/** A new job may prepare its own independent assertions before importing a plan. */
export function behaviorCheckDirectory(jobId: string): string {
  return `.dsh/long-task/${jobId}/checks`
}

export function isBehaviorCheckDraftFile(jobId: string, file: string): boolean {
  if (!/^[a-zA-Z0-9_-]+$/.test(jobId)) return false
  const prefix = behaviorCheckDirectory(jobId) + '/'
  return file.startsWith(prefix) && /^[\w-][\w.-]{0,100}\.test\.(?:mjs|cjs|js)$/.test(file.slice(prefix.length))
}

/** Keep pre-plan writes within this job's local draft directory and off linked files. */
export function isBehaviorCheckDraftPath(cwd: string, jobId: string | null, candidate: string): boolean {
  if (!cwd || !jobId || candidate.includes('\0')
    || candidate.split(/[/\\]/).includes('..')) return false
  const root = resolve(cwd)
  const target = resolve(root, candidate)
  if (!isBehaviorCheckDraftFile(jobId, relative(root,target).split(sep).join('/'))) return false
  try {
    for (let path = target; path !== root; path = dirname(path)) {
      const entry = lstatSync(path, {throwIfNoEntry: false})
      if (entry && (path === target ? !entry.isFile() || entry.nlink !== 1 : !entry.isDirectory())) return false
    }
    return true
  } catch {
    return false
  }
}
