/** Primary-model task routing, sequential delivery, per-item review and final requirement assessment. */
import { Context, Service } from '@deepseek-ai/cordis';
import type { ToolRuntime } from '@deepseek-ai/dsh-tools';
import type { UserMessage } from '@deepseek-ai/dsh-llm';
import type { Agent } from '@deepseek-ai/dsh-agent';
import { type FeedbackInput } from '../feedback.ts';
import type { SessionSeq } from '@deepseek-ai/dsh-session/types';
import type { LayaCompletionReview, LayaTaskItem, LayaTaskAssessment } from '../laya/types.ts';
import type { ClaudeLoopAlignmentConfig } from './index.ts';
import type { BoundPlan } from './plan-file.ts';
import { type Borderline } from './arbitration.ts';
type TaskKind = 'coding' | 'non_coding';
type ReviewMode = 'laya' | 'self' | 'skip';
interface PreviousWork {
    plan: BoundPlan | null;
    reviewMode: 'laya' | 'self';
    contextRequirement: string;
    tasks: LayaTaskItem[];
    assessments: Record<string, LayaTaskAssessment>;
    receipts: Record<string, string>;
    exception: ReviewState['exception'];
}
export interface ReviewState {
    latestPlanSeq: number;
    evidenceFormat: 1 | 2;
    signalGates: Record<string, number>;
    protocolKey: string;
    /** Missing-literal groups already reported once; a repeat becomes a review note, not another block. */
    literalBlocks: string[];
    writes: Record<string, number>;
    jobId: string | null;
    feedback: FeedbackInput | null;
    discussing: boolean;
    revisionPending: boolean;
    revisionFeedback: string;
    pendingRequirement: string;
    pendingContext: boolean;
    threshold: number;
    turn: number;
    repairs: number;
    instructed: boolean;
    taskKind: TaskKind | null;
    reviewMode: ReviewMode | null;
    routingReason: string;
    contextRequirement: string;
    previousRequirement: string;
    previousRequirementIncomplete: boolean;
    previousWork: PreviousWork | null;
    requirement: string;
    requirementIncomplete: boolean;
    requiresContextInterpretation: boolean;
    output: string;
    outputIncomplete: boolean;
    outputSeq: SessionSeq | null;
    calls: Record<string, {
        name: string;
        paths: string[];
        command?: string | undefined;
        isEdit?: boolean | undefined;
    }>;
    receipts: Record<string, string>;
    receiptCommands: Record<string, string>;
    latestCommandReceipts: Record<string, {
        id: string;
        text: string;
    }>;
    trackCommandReceipts: boolean;
    skipBaselines: Record<string, number>;
    editedPaths: string[];
    dirtyPaths: string[];
    dirtyPathsIncomplete: boolean;
    tasks: LayaTaskItem[];
    taskRequirement: string;
    assessments: Record<string, LayaTaskAssessment>;
    overallRepair: boolean;
    repairAnalysis: string | null;
    stalls: number;
    lastRepairKey: string;
    reviews: LayaCompletionReview[];
    plan: BoundPlan | null;
    planError: string | null;
    /** The last unsuccessful overall assessment inside the threshold band, awaiting one primary-model arbitration. */
    borderline: Borderline | null;
    /** Candidate/evidence fingerprints already arbitrated; each is admitted only once. */
    arbitrated: string[];
    exception: {
        kind: 'recoverable' | 'blocked';
        taskId: string;
        summary: string;
    } | null;
}
declare module '@deepseek-ai/dsh-session-projection' {
}
export declare class CompletionReviews extends Service {
    private readonly config;
    /** Commands approved for the current job; one confirmation covers every assessment of that command. */
    private readonly approvedChecks;
    /** Baseline skipped/todo test counts observed for plan-declared checks in the current job. */
    private readonly checkSkipBaselines;
    private handle?;
    static inject: string[];
    /** @param ctx - owning plugin context. @param config - validated loop configuration. */
    constructor(ctx: Context, config: ClaudeLoopAlignmentConfig);
    /** Register the durable review projection and retain its reader. */
    private initProjection;
    /** @param session - session whose review projection is read. @returns the current review state, when registered. */
    reviewOf(session: import('@deepseek-ai/dsh-session').Session): ReviewState | undefined;
    /**
     * Read Laya history without presenting primary-model self reports as Laya judgments.
     * @returns recent Laya decisions, newest first.
     */
    list(): LayaCompletionReview[];
    /**
     * Identify a routed primary coding task.
     * @param agent - task owner.
     * @returns whether completion review applies.
     */
    enabledFor(agent: Agent): boolean;
    /**
     * Construct a deliberate loop stop.
     * @param message - reason.
     * @returns the terminal failure.
     */
    blocked(message: string): Error;
    /**
     * Identify intentional stops.
     * @param error - caught failure.
     * @returns whether the loop must stop.
     */
    isBlocked(error: unknown): boolean;
    private primary;
    private state;
    private planMessage;
    private readPlan;
    private checkPlan;
    private planningTool;
    /**
     * Request one semantic route decision from the primary model, and publish related source invalidation before the next step.
     * @param agent - primary task owner.
     * @param messages - input pending admission.
     * @returns a logged instruction or task-state notice, or null.
     */
    instructionFor(agent: Agent, _messages: readonly UserMessage[]): UserMessage | null;
    /**
     * Register routing, plan and self-review execution independent of the Laya switch.
     * @param tools - owning tool registry.
     */
    registerTool(tools: ToolRuntime): void;
    private judgingRequirement;
    private response;
    private record;
    /**
     * Run the plan-declared deterministic checks before scoring. A failure marks the item
     * for repair without consuming an assessment; infrastructure problems throw instead.
     * @returns check output lines for the reviewer, or null when a check failed.
     */
    /** Shell/approval-backed runner; direct execution remains only when the composition has no shell service. */
    private checkRunner;
    /** Current attestations for the named task, or every task for an overall verdict. */
    private checkBehavior;
    private behaviorGate;
    /** A deterministic counterexample can reopen its task without inventing a tool receipt or model score. */
    private holdBehavior;
    /** Remember literal groups that already blocked once, so a repeat becomes a review note. */
    private persistLiteralBlocks;
    private runItemChecks;
    /** Receipts recorded after the cited ones, so later failures cannot hide behind an early pass. */
    private autoReceipts;
    /** Whether host-collected code evidence may reach the selected reviewer. */
    private codeAllowed;
    /** Cited receipts plus host-added recent receipts, check output and bounded deliverable evidence. */
    private itemEvidence;
    /** Overall evidence: per-item summaries, uncited recent receipts and bounded deliverable evidence. */
    private overallEvidence;
    private inspectDelivery;
    private assessItem;
    private selfAssess;
    /** Candidate/evidence key shared by the borderline record and its one-shot arbitration. */
    private arbitrationKey;
    /** The current turn's borderable candidate that has not been arbitrated yet. */
    private pendingArbitration;
    /**
     * One primary-model qualitative review of a borderline overall candidate. It never
     * replaces the independent threshold: the rate must still reach the threshold and
     * every mandatory criterion must be explicitly confirmed; otherwise the candidate
     * is recorded as a failure and returns to the normal repair path.
     */
    private arbitrate;
    private continueTask;
    /**
     * Review the final candidate only after every task item is approved; direct incomplete work back to its current item.
     * @param agent - primary task owner.
     * @param turn - durable turn number.
     * @param signal - execution cancellation.
     * @returns whether continuation requires a fresh tool budget.
     */
    private readonly remindedFeedback;
    assess(agent: Agent, turn: number, signal: AbortSignal): Promise<boolean>;
}
export {};
