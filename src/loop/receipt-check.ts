import { normalizeCommandKey } from './test-guard.ts'

export interface FailingReceipt { id: string; command: string }

export function receiptFailed(text: string): boolean {
  const head = text.split(/\r?\n/, 1)[0] ?? ''
  if (/: ERROR$/.test(head)) return true
  const exit = /^\[check\] .+ → exit (-?\d+)\b/.exec(head)
  return exit !== null && Number(exit[1]) !== 0
}

export function failingReceipts(input: {
  cited: readonly string[]
  receipts: Readonly<Record<string, string>>
  commands: Readonly<Record<string, string>>
}): FailingReceipt[] {
  const latest = new Map<string, string>()
  for (const [id, raw] of Object.entries(input.commands)) {
    if (!Object.hasOwn(input.receipts, id)) continue
    const command = normalizeCommandKey(raw)
    if (command && (!latest.has(command) || BigInt(id) > BigInt(latest.get(command)!))) latest.set(command, id)
  }
  const failures = new Map<string, FailingReceipt>()
  for (const cited of input.cited) {
    const command = normalizeCommandKey(input.commands[cited] ?? '')
    const id = latest.get(command) ?? cited
    if (receiptFailed(input.receipts[id] ?? '')) failures.set(id, {id, command})
  }
  return [...failures.values()]
}
