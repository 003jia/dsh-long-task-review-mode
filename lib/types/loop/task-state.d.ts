import type { FailedDimension, LayaCompletionScore, LayaTaskAssessment, LayaTaskItem } from '../laya/types.ts';
import type { ReviewState } from './completion-review.ts';
/** Stable digest of one JSON-serializable value. */
export declare function digest(value: unknown): string;
/** Fingerprint one item plus the receipts it cites, so a cached judgment is reused only for identical evidence. */
export declare function fingerprint(task: LayaTaskItem, receipts: Record<string, string>): string;
/** Minimum rate for each auxiliary rubric dimension; completion alone cannot pass a weak delivery. */
export declare const DIMENSION_FLOOR = 0.5;
/** Extract rubric dimensions below the configured floor, sorted worst-first. */
export declare function failedDimensions(score: LayaCompletionScore | null, floor?: number): FailedDimension[];
/** Format actionable dimension-level repair guidance naming the weakest dimension and exact shortfall. */
export declare function formatFailedDimensionsHint(dims: readonly FailedDimension[]): string;
/**
 * Apply the acceptance policy to one score. Legacy cached scores predate dimension recording
 * and keep their original rate + critical decision.
 */
export declare function passes(score: LayaCompletionScore | null, threshold: number, critical: boolean | undefined, floor?: number, gates?: Readonly<Record<string, number>>): boolean;
/** Merge declared tasks with cached assessments, reusing a judgment only when its fingerprint and checks are unchanged. */
export declare function displayedItems(state: ReviewState, threshold: number): LayaTaskAssessment[];
/** Reopen only the named items. Shared-file changes are surfaced separately for revalidation. */
export declare function expandAffected(tasks: readonly LayaTaskItem[], ids: readonly string[]): Set<string>;
/** Reset the named items to pending while preserving every other item. */
export declare function reopen(tasks: readonly LayaTaskItem[], ids: ReadonlySet<string>): LayaTaskItem[];
/** Count recorded tool work when deciding whether repeated stops represent a stall. */
export declare function progressKey(input: {
    stage: 'tasks' | 'overall';
    fingerprints: readonly string[];
    candidate?: string | undefined;
    lastReceipt: number;
}): string;
/** The original event already contains the raw model output for each previously assessed item. */
export declare function slimItems(items: readonly LayaTaskAssessment[], assessedIds: readonly string[]): LayaTaskAssessment[];
/** Keep the evidence cited by this event's assessments once, in plan and citation order. */
export declare function reviewEvidence(tasks: readonly LayaTaskItem[], receipts: Readonly<Record<string, string>>, assessedIds: readonly string[]): string[];
