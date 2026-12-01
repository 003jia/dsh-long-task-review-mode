/** Snapshot a Git worktree through the session filesystem. Git object storage is not a deliverable. */
import {cachedDigest, rememberDigest, type FileDigests} from './file-digests.ts'
import {createHash} from 'node:crypto'
import type {FileSystem, FsDirEntry, FsInfo, FsTarget} from '@deepseek-ai/dsh-fs'

const MiB = 1024 * 1024
const maxBytes = 256 * MiB, maxEntries = 8192, chunkSize = MiB
export interface RepositoryBudget { bytes: number; entries: number }

/** One digest covers worktree contents, HEAD, and logical branch and tag references. */
export async function repositorySnapshot(fs: FileSystem, workspace: FsTarget, repo: FsTarget, entries: FsDirEntry[],
  signal: AbortSignal, budget: RepositoryBudget, cache?: FileDigests): Promise<{hash: string; bytes: number}> {
  let worktreeBytes = 0
  const scope = fs.processPath(repo)
  const overBudget = () => new Error(`仓库交付路径 ${scope} 超过完整校验预算，请在 affectedPaths 声明本项的具体交付文件。`)
  function count(depth: number) {
    signal.throwIfAborted()
    if (++budget.entries > maxEntries || depth > 32) throw overBudget()
  }
  async function resolveInside(base: FsTarget, path: string) {
    const target = await fs.resolve(path, {cwd: fs.processPath(base), signal})
    if (!fs.contains(workspace, target)) throw new Error(`交付路径越过工作目录：${path}`)
    return target
  }
  async function stable(target: FsTarget, before: Pick<FsInfo, 'version'>) {
    if ((await fs.stat(target, signal))?.version !== before.version) throw new Error(`交付物在检查时变化：${fs.processPath(target)}`)
  }
  async function fileDigest(target: FsTarget, info: Pick<FsInfo, 'size' | 'version'>, worktree = true) {
    const remaining = maxBytes - budget.bytes, key = fs.processPath(target)
    const cached = cachedDigest(cache, key, info.version)
    if (cached) {
      if (cached.bytes > remaining) throw overBudget()
      await stable(target, info)
      budget.bytes += cached.bytes
      if (worktree) worktreeBytes += cached.bytes
      return cached.hash
    }
    const digest = createHash('sha256')
    if (info.size !== undefined && info.size > remaining) throw overBudget()
    let length = 0
    if (info.size !== undefined && info.size > chunkSize && typeof fs.readByteRange === 'function') {
      while (length < info.size) {
        signal.throwIfAborted()
        const size = Math.min(chunkSize, info.size - length)
        const data = await fs.readByteRange(target, {offset: length, length: size}, signal)
        if (data.byteLength !== size) throw new Error(`交付物在检查时变化：${fs.processPath(target)}`)
        digest.update(data)
        length += size
      }
    } else {
      // Older providers without byte windows still enforce a bounded single allocation.
      const data = await fs.readBytes(target, signal, Math.min(remaining, 32 * MiB))
      length = data.byteLength
      digest.update(data)
    }
    await stable(target, info)
    budget.bytes += length
    if (worktree) worktreeBytes += length
    const hash = digest.digest('hex')
    rememberDigest(cache, key, info.version, hash, length)
    return hash
  }
  async function metadata(base: FsTarget, name: string, limit = 4096): Promise<string | undefined> {
    const target = await resolveInside(base, name)
    if (!fs.contains(base, target)) throw new Error(`Git 元数据路径越界：${name}`)
    const before = await fs.stat(target, signal)
    if (!before) return undefined
    const value = await fs.readBytes(target, signal, Math.min(limit, maxBytes - budget.bytes))
    budget.bytes += value.byteLength
    await stable(target, before)
    return Buffer.from(value).toString('utf8').trimEnd()
  }
  async function reftable(base: FsTarget, depth: number) {
    const list = await metadata(base, 'reftable/tables.list', 2 * MiB)
    if (list === undefined) return []
    const tables: string[][] = []
    for (const name of list.split(/\r?\n/).filter(Boolean)) {
      count(depth)
      if (!/^[\w.-]+\.(ref|log)$/.test(name)) throw new Error('无法解析 Git reftable 文件名。')
      const target = await resolveInside(base, 'reftable/' + name)
      const info = await fs.stat(target, signal)
      if (!fs.contains(base, target) || info?.type !== 'file') throw new Error('Git reftable 文件缺失或越界。')
      tables.push([name, await fileDigest(target, info, false)])
    }
    return tables
  }
  async function gitState(base: FsTarget, depth: number): Promise<string> {
    let gitDir = await resolveInside(base, '.git')
    const marker = await fs.stat(gitDir, signal)
    if (marker?.type === 'file') {
      const value = await metadata(base, '.git')
      if (!value?.startsWith('gitdir: ')) throw new Error('无法识别工作树的 .git 文件。')
      gitDir = await resolveInside(base, value.slice(8))
    }
    const commonPath = await metadata(gitDir, 'commondir')
    const common = commonPath ? await resolveInside(gitDir, commonPath) : gitDir
    const head = await metadata(gitDir, 'HEAD')
    if (!head) throw new Error('无法读取仓库 HEAD，请声明具体交付路径。')
    const refs = new Map<string, string>()
    const packed = await metadata(common, 'packed-refs', 2 * MiB)
    for (const line of packed?.split('\n') ?? []) {
      if (!line || line[0] === '#' || line[0] === '^') continue
      const match = /^([0-9a-f]{40}|[0-9a-f]{64}) (refs\/\S+)$/.exec(line.trimEnd())
      if (!match) throw new Error('无法解析 Git packed-refs，交付物检查未完成。')
      if (/^refs\/(heads|tags)\//.test(match[2]!)) {
        count(depth)
        refs.set(match[2]!, match[1]!)
      }
    }
    async function loose(name: string, level: number): Promise<void> {
      count(level)
      const target = await resolveInside(common, name)
      if (!fs.contains(common, target)) throw new Error(`Git 引用路径越界：${name}`)
      if ((await fs.lstat(name, {cwd: fs.processPath(common)}, signal))?.type === 'symlink') {
        throw new Error(`Git 引用使用软链接，请声明具体交付路径：${name}`)
      }
      const info = await fs.stat(target, signal)
      if (!info) return
      if (info.type === 'directory') {
        for (const child of await fs.listDir(target, signal)) {
          if (!child.name.endsWith('.lock')) await loose(name + '/' + child.name, level + 1)
        }
      } else {
        const value = await metadata(common, name)
        if (!value) throw new Error(`Git 引用在检查时变化：${name}`)
        refs.set(name, value)
      }
    }
    await loose('refs/heads', depth)
    await loose('refs/tags', depth)
    const sharedTables = await reftable(common, depth)
    const worktreeTables = commonPath ? await reftable(gitDir, depth) : []
    return JSON.stringify([head, [...refs].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0), sharedTables, worktreeTables])
  }
  async function tree(dir: FsTarget, children: FsDirEntry[], depth: number): Promise<string> {
    if (children.length > maxEntries - budget.entries) throw overBudget()
    const digest = createHash('sha256')
    for (const name of children.map(entry => entry.name).sort()) {
      count(depth)
      if (name === '.git') {
        digest.update(JSON.stringify([name, 'git', await gitState(dir, depth)]) + '\n')
        continue
      }
      const entry = await fs.lstat(name, {cwd: fs.processPath(dir)}, signal)
      const target = await resolveInside(dir, name)
      if (!entry || !fs.contains(repo, target)) throw new Error(`仓库交付文件消失或越界：${name}`)
      let value: string
      if (entry.type === 'symlink') {
        value = fs.processPath(target)
      } else if (entry.type === 'file') {
        value = await fileDigest(target, entry)
      } else if (entry.type === 'directory') {
        value = await tree(target, await fs.listDir(target, signal), depth + 1)
        await stable(target, entry)
      } else {
        throw new Error(`无法完整检查交付路径：${fs.processPath(target)}`)
      }
      digest.update(JSON.stringify([name, entry.type, value]) + '\n')
    }
    return digest.digest('hex')
  }
  const digest = await tree(repo, entries, 0)
  return {hash: digest, bytes: worktreeBytes}
}
