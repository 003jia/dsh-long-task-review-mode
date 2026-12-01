/** Deterministic packing of one Laya completion request into its byte budget. */
import type { LayaCompletionRequest } from './types.ts';
export interface PackedCompletionState {
    state: Record<string, unknown>;
    inputBytes: number;
    evidenceTotal: number;
    evidenceIncluded: number;
    evidenceDropped: number;
    evidenceExcerpted: boolean;
}
/**
 * Pack requirement, candidate and evidence into the local model's byte budget.
 * The requirement is the contract and is never truncated: an oversized requirement fails
 * closed. Evidence keeps the caller's priority order and is packed first, because checks
 * and diffs are the independent signal; the candidate summary takes the remaining bytes and
 * is shortened with an explicit marker. The optional evidence floor reserves a small
 * excerpt per receipt before spending the rest in priority order.
 * @param request - requirement, candidate and evidence in priority order.
 * @param budgetBytes - complete JSON state budget.
 * @returns the assembled state and exact packing statistics.
 */
export declare function packCompletionState(request: LayaCompletionRequest, budgetBytes: number, floorBytes?: number): PackedCompletionState;
