/** A provider's version token is authoritative only for the same resolved file in this session. */
export interface FileDigest { version: string; hash: string; bytes: number }
export type FileDigests = Map<string, FileDigest>

export function cachedDigest(cache: FileDigests | undefined, path: string, version: string | undefined) {
  if (!version) return undefined
  const entry = cache?.get(path)
  return entry?.version === version ? entry : undefined
}

export function rememberDigest(cache: FileDigests | undefined, path: string, version: string | undefined, hash: string, bytes: number) {
  if (!cache || !version) return
  if (cache.size >= 8192 && !cache.has(path)) cache.delete(cache.keys().next().value!)
  cache.set(path, {version, hash, bytes})
}
