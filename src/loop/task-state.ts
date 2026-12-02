/** Pure task-list derivations shared by the review handler and unit tests. */
import {createHash} from 'node:crypto'
import type {FailedDimension, LayaCompletionScore, LayaTaskAssessment, LayaTaskItem} from '../laya/types.ts'
import type {ReviewState} from './completion-review.ts'
import {gateFailures} from '../reviewer-signals.ts'

/** Stable digest of one JSON-serializable value. */
export function digest(value: unknown): string { return createHash('sha256').update(JSON.stringify(value)).digest('hex') }

/** Fingerprint one item plus the receipts it cites, so a cached judgment is reused only for identical evidence. */
export function fingerprint(task: LayaTaskItem, receipts: Record<string, string>): string {
  return digest({ task: { id: task.id, title: task.title, requirement: task.requirement, status: task.status,
    result: task.result, evidenceIds: task.evidenceIds, dependsOn: task.dependsOn ?? [], affectedPaths: task.affectedPaths ?? [],
    critical: task.critical ?? false,...task.taskType==='opinion'?{taskType:'opinion'}:{},
    ...(task.coverageExemptions?.length ? {coverageExemptions:task.coverageExemptions} : {}),
    ...(task.testEdits?.length ? { testEdits: task.testEdits } : {}) }, receipts: task.evidenceIds.map(id => [id, receipts[id] ?? null]) })
}

/** Minimum rate for each auxiliary rubric dimension; completion alone cannot pass a weak delivery. */
export const DIMENSION_FLOOR = 0.5

/** Extract rubric dimensions below the configured floor, sorted worst-first. */
export function failedDimensions(score: LayaCompletionScore | null, floor = DIMENSION_FLOOR): FailedDimension[] {
  if (!score) return []
  return (score.dimensions ?? [])
    .filter(dimension => dimension.rate < floor)
    .sort((a, b) => a.rate - b.rate)
    .map(dimension => ({ dim: dimension.name, score: dimension.rate, floor }))
}

/** Format actionable dimension-level repair guidance naming the weakest dimension and exact shortfall. */
export function formatFailedDimensionsHint(dims: readonly FailedDimension[]): string {
  if (dims.length === 0) return ''
  const worst = dims[0]!
  const details = dims.map(d => {
    const got = (d.score * 100).toFixed(1)
    const need = (d.floor * 100).toFixed(0)
    const gap = ((d.floor - d.score) * 100).toFixed(1)
    return `${d.dim} (${got}% < ${need}%, short by ${gap} pts)`
  }).join(', ')
  return `Weak rubric dimension(s): ${details}. Focus repair on "${worst.dim}" and resubmit.`
}

/**
 * Apply the acceptance policy to one score. Legacy cached scores predate dimension recording
 * and keep their original rate + critical decision.
 */
export function passes(score: LayaCompletionScore | null, threshold: number, critical: boolean | undefined,
  floor = DIMENSION_FLOOR, gates: Readonly<Record<string, number>> = {}): boolean {
  if (score === null || score.rate * 100 < threshold) return false
  if (critical === true && score.criticalSatisfied !== true) return false
  return (score.dimensions ?? []).every(dimension => dimension.rate >= floor) && gateFailures(score.signals, gates).length === 0
}

/** Merge declared tasks with cached assessments, reusing a judgment only when its fingerprint and checks are unchanged. */
export function displayedItems(state: ReviewState, threshold: number): LayaTaskAssessment[] {
  return state.tasks.map((task) => {
    const key = fingerprint(task, state.receipts), old = state.assessments[task.id], checksHash = digest(task.checks ?? [])
    return old?.fingerprint === key && (old.checksHash === undefined || old.checksHash === checksHash)
      ? { ...old, checksHash, reused: true, passed: old.basis === 'deterministic' ? old.passed : passes(old.score, threshold, task.critical, DIMENSION_FLOOR, state.signalGates ?? {}) }
      : { ...task, fingerprint: key, checksHash, score: null,
        passed: false, reason: task.status === 'completed' ? 'Awaiting item assessment.' : 'This task is not completed.', reused: false }
  })
}

/** Reopen only the named items. Shared-file changes are surfaced separately for revalidation. */
export function expandAffected(tasks: readonly LayaTaskItem[], ids: readonly string[]): Set<string> {
  void tasks
  return new Set(ids)
}

/** Reset the named items to pending while preserving every other item. */
export function reopen(tasks: readonly LayaTaskItem[], ids: ReadonlySet<string>): LayaTaskItem[] {
  return tasks.map(task => ids.has(task.id) ? { ...task, status: 'pending', result: '', evidenceIds: [] } : task)
}

/** Count recorded tool work when deciding whether repeated stops represent a stall. */
export function progressKey(input: {
  stage: 'tasks' | 'overall'
  fingerprints: readonly string[]
  candidate?: string | undefined
  lastReceipt: number
}): string {
  return digest([input.stage, input.fingerprints, input.candidate ?? null, input.lastReceipt])
}

/** The original event already contains the raw model output for each previously assessed item. */
export function slimItems(items: readonly LayaTaskAssessment[], assessedIds: readonly string[]): LayaTaskAssessment[] {
  const assessed = new Set(assessedIds)
  return items.map(item => item.score && !assessed.has(item.id)
    ? {...item, score: {...item.score, json: ''}}
    : item)
}

/** Keep the evidence cited by this event's assessments once, in plan and citation order. */
export function reviewEvidence(
  tasks: readonly LayaTaskItem[],
  receipts: Readonly<Record<string, string>>,
  assessedIds: readonly string[],
): string[] {
  const assessed = new Set(assessedIds)
  const citations = new Set(tasks.filter(task => assessed.has(task.id)).flatMap(task => task.evidenceIds))
  return [...citations].filter(id => Object.hasOwn(receipts, id)).map(id => `[${id}] ${receipts[id]}`)
}
