/** Acceptance decisions are independent of collection, scoring, and persistence. */
export type ReviewerRole = 'gate' | 'advisory';
export type DecisionBasis = 'deterministic' | 'model' | 'self';
export type ModelVerdict = {
    passed: boolean;
    reason: string;
} | {
    error: string;
} | null;
export interface Decision {
    passed: boolean;
    basis: DecisionBasis | null;
    concerns: string[];
    reason: string;
}
export interface ItemDecisionInput {
    role: ReviewerRole;
    taskType: 'execution' | 'opinion';
    executedChecks: number;
    hostBlocked: string | null;
    hostReview: string | null;
    model: ModelVerdict;
}
export declare const NO_EXECUTED_CHECK = "No host check ran successfully for this item. Bind a frozen behavior test or run a plan check and resubmit.";
export declare function itemDecision(input: ItemDecisionInput): Decision;
export declare function overallDecision(input: {
    role: ReviewerRole;
    allOpinion: boolean;
    finalRerunPassed: boolean;
    hostBlocked: string | null;
    model: ModelVerdict;
}): Decision;
