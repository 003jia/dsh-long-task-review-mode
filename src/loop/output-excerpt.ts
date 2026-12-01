/** Keep both the command's initial context and its final result in a bounded receipt. */
export function excerpt(raw: string, limit: number): string {
  if (raw.length <= limit) return raw
  if (limit <= 0) return ''
  // Account for the marker itself, including the number of characters it displaces.
  let omitted = raw.length - limit
  let marker = ''
  for (;;) {
    marker = `\n[… ${omitted} characters omitted …]\n`
    if (marker.length >= limit) return raw.slice(-limit)
    const actual = raw.length - limit + marker.length
    if (omitted === actual) break
    omitted = actual
  }
  const available = limit - marker.length
  const head = Math.floor(available * 0.35)
  return raw.slice(0, head) + marker + raw.slice(-(available - head))
}

/** Keep the last `limit` characters, prefixing a marker when context was omitted. */
export function tail(raw: string, limit: number): string {
  if (raw.length <= limit) return raw
  return '[…]\n' + (limit > 0 ? raw.slice(-limit) : '')
}

/** Format 1 reproduces the exact receipt strings used by historic fingerprints. */
export function receiptText(name: string, failed: boolean, raw: string, limit: number, format: 1 | 2): string {
  const header = `${name}: ${failed ? 'ERROR' : 'OK'}\n`
  if (format === 2) return header + excerpt(raw, limit)
  return header + raw.slice(0, limit) + (raw.length > limit ? '\n[excerpt; full receipt not included]' : '')
}
