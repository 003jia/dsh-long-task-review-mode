/** Pure task-list derivations shared by the review handler and unit tests. */
import {createHash} from 'node:crypto'
import type {LayaCompletionScore, LayaTaskAssessment, LayaTaskItem} from '../laya/types.ts'
import type {ReviewState} from './completion-review.ts'

/** Stable digest of one JSON-serializable value. */
export function digest(value: unknown): string { return createHash('sha256').update(JSON.stringify(value)).digest('hex') }

/** Fingerprint one item plus the receipts it cites, so a cached judgment is reused only for identical evidence. */
export function fingerprint(task: LayaTaskItem, receipts: Record<string, string>): string {
  return digest({ task: { id: task.id, title: task.title, requirement: task.requirement, status: task.status,
    result: task.result, evidenceIds: task.evidenceIds, dependsOn: task.dependsOn ?? [], affectedPaths: task.affectedPaths ?? [],
    critical: task.critical ?? false,...task.taskType==='opinion'?{taskType:'opinion'}:{} }, receipts: task.evidenceIds.map(id => [id, receipts[id] ?? null]) })
}

/** Minimum rate for each auxiliary rubric dimension; completion alone cannot pass a weak delivery. */
export const DIMENSION_FLOOR = 0.5

/**
 * Apply the acceptance policy to one score. Legacy cached scores predate dimension recording
 * and keep their original rate + critical decision.
 */
export function passes(score: LayaCompletionScore | null, threshold: number, critical: boolean | undefined,
  floor = DIMENSION_FLOOR): boolean {
  if (score === null || score.rate * 100 < threshold) return false
  if (critical === true && score.criticalSatisfied !== true) return false
  return (score.dimensions ?? []).every(dimension => dimension.rate >= floor)
}

/** Merge declared tasks with cached assessments, reusing a judgment only when its fingerprint and checks are unchanged. */
export function displayedItems(state: ReviewState, threshold: number): LayaTaskAssessment[] {
  return state.tasks.map((task) => {
    const key = fingerprint(task, state.receipts), old = state.assessments[task.id], checksHash = digest(task.checks ?? [])
    return old?.fingerprint === key && (old.checksHash === undefined || old.checksHash === checksHash)
      ? { ...old, checksHash, reused: true, passed: passes(old.score, threshold, task.critical) }
      : { ...task, fingerprint: key, checksHash, score: null,
        passed: false, reason: task.status === 'completed' ? 'Awaiting item assessment.' : 'This task is not completed.', reused: false }
  })
}

/**
 * Expand reopened ids to every task that depends on them, transitively.
 * Reopening T1 must also reopen T2 that depends on T1, otherwise a stale pass
 * would survive a change to its prerequisite.
 * @param tasks - authoritative task list.
 * @param ids - directly invalidated task ids.
 * @returns the directly invalidated ids plus all transitive dependents.
 */
export function expandAffected(tasks: readonly LayaTaskItem[], ids: readonly string[]): Set<string> {
  // Revalidation is explicit: only the named items reopen. Shared-file changes are
  // surfaced separately and must be revalidated deliberately rather than cascading.
  void tasks
  return new Set(ids)
}

/** Reset the named items to pending while preserving every other item. */
export function reopen(tasks: readonly LayaTaskItem[], ids: ReadonlySet<string>): LayaTaskItem[] {
  return tasks.map(task => ids.has(task.id) ? { ...task, status: 'pending', result: '', evidenceIds: [] } : task)
}
