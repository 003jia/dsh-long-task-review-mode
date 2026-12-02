import type { criterionEn } from './criterion-labels.ts';
import type { LoopFlow } from '../panel/types.ts';
import type { BudgetLimits, JobState } from '../wire.ts';
/** Live calls in the current step are pending, not unresolved actions from a stopped run. */
export declare function hasUncertainActions(job: JobState, flow: LoopFlow | undefined): boolean;
/** Tick once per second only while a live timer is needed; zero overhead while idle. */
export declare function useLiveNow(enabled: boolean): number;
/** Effective elapsed milliseconds including the currently active run segment. */
export declare function jobLiveElapsedMs(job: JobState, now: number): number;
/** Effective per-job ceilings combining creation snapshot and runtime extensions. */
export declare function effectiveJobLimits(job: JobState): BudgetLimits | null;
/** Human-readable elapsed clock (`42s`, `12:05`, `1h 24m`). */
export declare function formatElapsedClock(ms: number): string;
/** Format one step's duration, supporting live running steps and multi-minute turns. */
export declare function formatStepDuration(start: number, end: number | null, now: number, secondsUnit: string): string;
/** Compact token counter (`840`, `12.4k`, `1.25M`). */
export declare function formatCompactCount(count: number): string;
/** Format the frozen route and reviewer identity, including the resolved or configured model name. */
export declare function formatReviewerSummary(job: JobState, copy: {
    routing: string;
    nonCoding: string;
    selfReview: string;
    subagentReviewer: string;
}): string;
/** Estimate actual cost spent from recorded tokens and configured/frozen per-million unit prices. */
export declare function estimatedCostUsed(job: JobState, fallbackPrices?: {
    inputPerMillion?: number;
    outputPerMillion?: number;
}): number | null;
/** Format cost figures with appropriate precision (`0.0042`, `1.25`). */
export declare function formatCostAmount(amount: number): string;
export interface ReportLabels {
    heading: string;
    jobId: string;
    status: string;
    routeAndReviewer: string;
    threshold: string;
    elapsed: string;
    toolCalls: string;
    tokens: string;
    cost?: string;
    testGuard?: string;
    assessments: string;
    acceptedHeading: string;
    none: string;
    changesHeading: string;
    reasonHeading: string;
    pathsLabel: string;
    advisoryHeading?: string;
    decisionName?: (basis: import('../loop/decision.ts').DecisionBasis) => string;
    criterionLabel?: (key: keyof typeof criterionEn) => string;
    signalHeading?: string;
    signalName?: (name: string) => string;
}
/** Build a localized Markdown acceptance report for the current job. */
export declare function buildAcceptanceReport(job: JobState, phaseText: string, reviewerText: string, now: number, labels: ReportLabels, flow?: LoopFlow, fallbackPrices?: {
    inputPerMillion?: number;
    outputPerMillion?: number;
}): string;
/** Trigger a browser download for a generated UTF-8 Markdown file. */
export declare function downloadMarkdown(filename: string, content: string): void;
