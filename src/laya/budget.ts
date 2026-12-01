/** Deterministic packing of one Laya completion request into its byte budget. */
import type { LayaCompletionRequest } from './types.ts'

const EVIDENCE_MARKER = '\n[excerpt: omitted evidence is not verified]'
const CANDIDATE_MARKER = '\n[candidate truncated to fit the local Laya input budget]'

export interface PackedCompletionState {
  state: Record<string, unknown>
  inputBytes: number
  evidenceTotal: number
  evidenceIncluded: number
  evidenceDropped: number
  evidenceExcerpted: boolean
}

function bytes(value: unknown): number {
  return Buffer.byteLength(JSON.stringify(value), 'utf8')
}

/** Cut a UTF-8 string to at most `maxBytes` without leaving a replacement character. */
function truncateUtf8(value: string, maxBytes: number): string {
  if (maxBytes <= 0) return ''
  const buffer = Buffer.from(value, 'utf8')
  if (buffer.length <= maxBytes) return value
  let sliced = buffer.subarray(0, maxBytes).toString('utf8')
  while (sliced.endsWith('�')) sliced = sliced.slice(0, -1)
  return sliced
}

/**
 * Assemble the completion state in the measured field order. The order is load-bearing
 * for the local multilingual checkpoint and differs by task type; do not reorder.
 */
function stateFor(request: LayaCompletionRequest, candidate: string, evidence: readonly string[],
  evidenceExcerpted: boolean, mandatory: boolean): Record<string, unknown> {
  const tail = {
    evidence_excerpted: evidenceExcerpted,
    ...(request.taskType === 'opinion' ? { task_type: request.taskType } : {}),
    ...(mandatory ? { mandatory: true } : {}),
  }
  return request.taskType === 'opinion'
    ? { completion_candidate: candidate, original_requirement: request.requirement, execution_evidence: [...evidence], ...tail }
    : { original_requirement: request.requirement, completion_candidate: candidate, execution_evidence: [...evidence], ...tail }
}

/** Largest truncated entry (plus marker) that still fits the remaining budget. */
function fitEntry(request: LayaCompletionRequest, candidate: string, kept: readonly string[], entry: string,
  budgetBytes: number, mandatory: boolean): string | null {
  let low = 0, high = Buffer.byteLength(entry, 'utf8'), best: string | null = null
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    const sliced = truncateUtf8(entry, middle) + EVIDENCE_MARKER
    if (bytes(stateFor(request, candidate, [...kept, sliced], true, mandatory)) <= budgetBytes) {
      best = sliced
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return best
}

/**
 * Pack requirement, candidate and evidence into the local model's byte budget.
 * The requirement is the contract and is never truncated: an oversized requirement fails
 * closed. Evidence keeps the caller's priority order and is packed first, because checks
 * and diffs are the independent signal; the candidate summary takes the remaining bytes and
 * is shortened with an explicit marker. Later evidence is dropped rather than redistributed.
 * @param request - requirement, candidate and evidence in priority order.
 * @param budgetBytes - complete JSON state budget.
 * @returns the assembled state and exact packing statistics.
 */
export function packCompletionState(request: LayaCompletionRequest, budgetBytes: number): PackedCompletionState {
  const mandatory = request.critical === true
  const evidenceTotal = request.evidence.length
  const requirementBytes = bytes(stateFor(request, '', [], false, mandatory))
  if (requirementBytes > budgetBytes) {
    const error = new Error('The requirement exceeds the local Laya input budget. Shorten the plan item requirement; it was not truncated.')
    error.name = 'LayaRequirementBudgetExceeded'
    throw error
  }

  // Reserve up to a quarter of the remaining JSON budget for the actual result.
  // Short candidates leave the rest for evidence, including UTF-8 and JSON escaping.
  const candidateBytes = bytes(request.output) - bytes('')
  const evidenceBudget = budgetBytes - Math.min(candidateBytes, Math.floor((budgetBytes - requirementBytes) / 4))
  const kept: string[] = []
  let excerpted = false
  for (const entry of request.evidence) {
    if (bytes(stateFor(request, '', [...kept, entry], excerpted, mandatory)) <= evidenceBudget) {
      kept.push(entry)
      continue
    }
    const fitted = fitEntry(request, '', kept, entry, evidenceBudget, mandatory)
    if (fitted !== null) kept.push(fitted)
    excerpted = true
    break
  }
  if (kept.length === 0 && evidenceTotal > 0) excerpted = true

  let candidate = request.output
  if (bytes(stateFor(request, candidate, kept, excerpted, mandatory)) > budgetBytes) {
    let low = 0, high = Buffer.byteLength(candidate, 'utf8'), best = ''
    while (low <= high) {
      const middle = Math.floor((low + high) / 2)
      const sliced = truncateUtf8(candidate, middle) + CANDIDATE_MARKER
      if (bytes(stateFor(request, sliced, kept, excerpted, mandatory)) <= budgetBytes) {
        best = sliced
        low = middle + 1
      } else {
        high = middle - 1
      }
    }
    candidate = best
  }

  const evidenceDropped = evidenceTotal - kept.length
  const state = stateFor(request, candidate, kept, excerpted, mandatory)
  return {
    state,
    inputBytes: bytes(state),
    evidenceTotal,
    evidenceIncluded: kept.length,
    evidenceDropped,
    evidenceExcerpted: excerpted,
  }
}
