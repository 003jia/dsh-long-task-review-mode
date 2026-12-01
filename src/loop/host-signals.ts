import {resolve, sep} from 'node:path'
import type {ReviewSignal} from '../reviewer-signals.ts'

interface HostSignalInput {
  cwd: string
  affectedPaths: readonly string[]
  evidenceIds: readonly string[]
  planPaths: readonly string[]
  receipts: Readonly<Record<string, string>>
  writes: Readonly<Record<string, number>>
}

function includesPath(root: string, file: string): boolean {
  return file === root || file.startsWith(root.endsWith(sep) ? root : root + sep)
}

/** Use only observed write/receipt events. Facts that cannot be determined have no signal. */
export function hostSignals(input: HostSignalInput): ReviewSignal[] {
  const affected = input.affectedPaths.map(path => resolve(input.cwd, path))
  const planned = input.planPaths.map(path => resolve(input.cwd, path))
  const writes = Object.entries(input.writes).map(([path, seq]) => ({file: resolve(input.cwd, path), seq}))
  const itemWrites = writes.filter(write => affected.some(path => includesPath(path, write.file)))
  const cited = [...new Set(input.evidenceIds)].filter(id => Object.hasOwn(input.receipts, id))
  const sequences = cited.map(Number).filter(seq => Number.isSafeInteger(seq) && seq > 0)
  const statuses = cited.map(id => /^[^\r\n]+: (OK|ERROR)(?:\r?\n|$)/.exec(input.receipts[id])?.[1]).filter(Boolean)
  const signals: ReviewSignal[] = []
  if (itemWrites.length && sequences.length) {
    const afterLastEdit = Math.max(...sequences) > Math.max(...itemWrites.map(write => write.seq))
    signals.push({name: 'freshness', source: 'host', rate: Number(afterLastEdit), confidence: null})
  }
  if (statuses.length) {
    signals.push({name: 'receiptHealth', source: 'host', rate: statuses.filter(status => status === 'OK').length / statuses.length, confidence: null})
  }
  if (writes.length) {
    const withinPlan = writes.every(write => planned.some(path => includesPath(path, write.file)))
    signals.push({name: 'outOfScope', source: 'host', rate: Number(withinPlan), confidence: null})
  }
  return signals
}
