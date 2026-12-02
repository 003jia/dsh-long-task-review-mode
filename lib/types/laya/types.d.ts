/** Shared settings, inference requests, and Remote views for local Laya. */
import type { Branded } from '@deepseek-ai/dsh-brand';
import type { RemoteResult, TypertRemoteNamespace } from '@deepseek-ai/dsh-typert-protocol';
import type { SessionId, SessionSeq } from '@deepseek-ai/dsh-session/types';
/** Correlates one settings-page invocation and its cancellation. */
export type LayaRequestId = Branded<'LayaRequestId'>;
/** Persisted settings contain a local executable and non-secret model controls. */
export interface LayaSettings {
    enabled: boolean;
    launcher: string;
    device: 'auto' | 'cpu' | 'mps' | 'cuda';
    models: string[];
    preload: boolean;
    offline: boolean;
    timeoutMs: number;
}
/** Classification and task routing perform inference; model routing only explains checkpoint selection. */
export type LayaMode = 'classify' | 'task-route' | 'model-route';
/** A candidate's name is returned as the selected class or task destination. */
export interface LayaCandidate {
    name: string;
    description: string;
}
/** One bounded manual invocation; the Host always constructs an object-valued MCP state. */
export interface LayaRequest {
    id: LayaRequestId;
    mode: LayaMode;
    text: string;
    instructions: string;
    candidates: LayaCandidate[];
    lang: 'auto' | 'zh' | 'en';
}
/** Actual discovered tool metadata, without executing the tool. */
export interface LayaTool {
    name: string;
    description: string;
    schema: string;
}
/** A read of the controller's configuration and live MCP connection. */
export interface LayaView {
    settings: LayaSettings;
    phase: 'disabled' | 'connecting' | 'ready' | 'failed';
    error: string | null;
    actualDevice: string | null;
    loadedModels: string[];
    version: string | null;
    statusJson: string | null;
    tools: LayaTool[];
    completionReviews: LayaCompletionReview[];
}
/** Text and recorded tool evidence supplied by the completion policy. */
export interface LayaCompletionRequest {
    signals?: 'observe' | 'gate' | undefined;
    excludedSignals?: readonly string[] | undefined;
    /** Exact, host-bound human clauses for optional diagnostics on the local reviewer. */
    criteria?: string[] | undefined;
    /** Current Host-run behavior receipts included in evidence. Used locally to establish attribution. */
    criterionEvidence?: string[] | undefined;
    requirement: string;
    output: string;
    evidence: string[];
    /** When `'opinion'`, the judge scores content quality and expects no execution receipts. */
    taskType?: 'execution' | 'opinion' | undefined;
    /** Require independent confirmation that all mandatory criteria have evidence. */
    critical?: boolean | undefined;
}
/** A stable task requirement; model completion is separate from Laya approval. */
export interface LayaTaskItem {
    taskType?: 'execution' | 'opinion';
    id: string;
    title: string;
    requirement: string;
    status: 'pending' | 'in_progress' | 'completed';
    result: string;
    evidenceIds: string[];
    /** Earlier task IDs whose delivered behavior this task depends on. */
    dependsOn?: string[] | undefined;
    /** Source paths whose modification invalidates this item's prior judgment. */
    affectedPaths?: string[] | undefined;
    /** A mandatory requirement cannot pass on a percentage alone. */
    critical?: boolean | undefined;
    /** Deterministic shell checks declared in plan.md; run by the host before scoring. */
    checks?: string[] | undefined;
    /** Independent test files bound to literal excerpts of the user's request when a versioned plan is imported. */
    behaviorChecks?: import('../loop/behavior-contract.ts').BehaviorCheck[] | undefined;
    coverageExemptions?: import('../loop/host-findings.ts').CoverageExemptions | undefined;
    /** Rationale supplied to the judge for a genuinely qualitative opinion item. */
    reviewOnlyReason?: string | undefined;
    /** Intentional edits to protected test/config files declared in plan.md with reasons. */
    testEdits?: {
        path: string;
        reason: string;
    }[] | undefined;
}
/** Structured dimension failure attribution returned to repair prompts and UI. */
export interface FailedDimension {
    dim: 'coverage' | 'constraints' | 'evidence';
    score: number;
    floor: number;
}
/** Laya selects a gap category; it does not generate a free-form explanation. */
export type LayaGap = 'missing' | 'partial' | 'evidence' | 'constraints' | 'defect' | 'none';
/** Each ordinal score is normalized to a share of the five-level rubric. */
export interface LayaCompletionScore {
    /** Per-clause observations are separate from the overall score, dimensions and mandatory gate. */
    criterionResults?: import('./criterion-results.ts').CriterionResult[] | undefined;
    signals?: import('../reviewer-signals.ts').ReviewSignal[] | undefined;
    signalElapsedMs?: number | undefined;
    rate: number;
    dimensions: {
        name: 'coverage' | 'constraints' | 'evidence';
        rate: number;
    }[];
    confidence: number | null;
    model: string | null;
    device: string | null;
    elapsedMs: number;
    json: string;
    gap?: LayaGap | undefined;
    /** Binary confirmation of mandatory requirements, requested only for critical work. */
    criticalSatisfied?: boolean | undefined;
    /** UTF-8 bytes of the first assembled input. */
    inputBytes?: number | undefined;
    /** Evidence entries submitted for this assessment. */
    evidenceTotal?: number | undefined;
    /** Evidence entries that survived the input budget. */
    evidenceIncluded?: number | undefined;
    /** Evidence entries dropped or cleared by the input budget. */
    evidenceDropped?: number | undefined;
    /** Whether any evidence was excerpted with the not-verified marker. */
    evidenceExcerpted?: boolean | undefined;
}
/** Per-item judgment retained with the exact requirement and submitted evidence references. */
export interface LayaTaskAssessment extends LayaTaskItem {
    basis?: import('../loop/decision.ts').DecisionBasis | undefined;
    concerns?: string[] | undefined;
    hostFindings?: import('../loop/host-findings.ts').HostFinding[] | undefined;
    hostCriterionResults?: import('../loop/criterion-feedback.ts').HostCriterionResult[] | undefined;
    fingerprint: string;
    /** Digest of the deterministic checks the cached judgment was based on. */
    checksHash?: string | undefined;
    score: LayaCompletionScore | null;
    passed: boolean;
    reason: string;
    reused: boolean;
    /** Rubric dimensions below floor, sorted worst-first. */
    failedDimensions?: FailedDimension[] | undefined;
    /** Deterministic host test-guard decision recorded for this item. */
    testGuard?: import('../loop/test-guard.ts').TestGuardSummary | undefined;
}
/** One durable completion decision, retained in the session's review notice. */
export interface LayaCompletionReview {
    basis?: import('../loop/decision.ts').DecisionBasis | undefined;
    concerns?: string[] | undefined;
    hostFindings?: import('../loop/host-findings.ts').HostFinding[] | undefined;
    reviewedPlanSeq?: number | undefined;
    hostCriterionResults?: import('../loop/criterion-feedback.ts').HostCriterionResult[] | undefined;
    sessionId: SessionId;
    turn: number;
    attempt: number;
    at: number;
    outputSeq: SessionSeq | null;
    threshold: number;
    maxRepairs: number;
    outcome: 'progress' | 'passed' | 'repair' | 'blocked' | 'error' | 'borderline';
    error: string | null;
    requirement: string;
    output: string;
    evidence: string[];
    score: LayaCompletionScore | null;
    policy?: 'task-items-v1' | 'task-items-v2' | undefined;
    stage?: 'tasks' | 'overall' | undefined;
    items?: LayaTaskAssessment[] | undefined;
    passedItems?: number | undefined;
    totalItems?: number | undefined;
    /** Primary-model self assessments are separate from Laya judgments. */
    reviewer?: 'laya' | 'jev' | 'subagent' | 'primary' | undefined;
    /** Items actually scored in this receipt; cached items are excluded. */
    assessedTaskIds?: string[] | undefined;
    /** First item still awaiting approval in the plan's order. */
    currentTaskId?: string | null | undefined;
    /** Primary model's explanation mapping an overall gap to affected task items. */
    repairAnalysis?: string | null | undefined;
    /** Detects repeated stopping candidates without new work. */
    progressKey?: string | undefined;
    /** A blocked outcome caused by repeated unchanged repair candidates. */
    stalled?: boolean | undefined;
    /** This row is a primary-model borderline arbitration, not an independent judgment. */
    arbitration?: boolean | undefined;
    /** Rubric dimensions below floor on an overall assessment. */
    failedDimensions?: FailedDimension[] | undefined;
    /** Deterministic host test-guard decision recorded for this review. */
    testGuard?: import('../loop/test-guard.ts').TestGuardSummary | undefined;
}
/** Existing local MCP provider's completion-scoring face. */
export interface LayaCompletionEvaluator {
    status(): LayaView;
    /**
     * Estimate completion of one task candidate.
     * @param request - original requirement, candidate answer and execution evidence.
     * @param signal - caller cancellation.
     * @returns ordinal completion estimates, distinct from confidence.
     */
    evaluateCompletion(request: LayaCompletionRequest, signal: AbortSignal): Promise<LayaCompletionScore>;
}
/** Completion policy reads its durable projection for loaded sessions. */
import type { ReviewState } from '../loop/completion-review.ts';
import type { Session } from '@deepseek-ai/dsh-session';
export interface LayaCompletionHistory {
    /** @returns bounded recent decisions derived from live session logs. */
    list(): LayaCompletionReview[];
    /** @param session - session whose review projection is read. @returns its current review state, when registered. */
    reviewOf(session: Session): ReviewState | undefined;
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        layaController: LayaCompletionEvaluator;
        claudeCompletionReviews: LayaCompletionHistory;
    }
}
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'laya-completion-review': {
            kind: 'laya-completion-review';
            form: 'notice';
            summary: string;
            review: LayaCompletionReview;
        };
        'claude-loop-alignment': {
            kind: 'claude-loop-alignment';
        };
        'laya-task-list': {
            kind: 'laya-task-list';
            appliedFeedbackRevision?: boolean;
            reopenedByOverallCheck?: boolean;
            form: 'notice';
            summary: string;
            turn: number;
            tasks: LayaTaskItem[];
            taskKind?: 'coding' | 'non_coding' | undefined;
            reviewMode?: 'laya' | 'self' | 'skip' | undefined;
            routingReason?: string | undefined;
            contextRequirement?: string | undefined;
            inheritedRequirement?: string | undefined;
            inheritedIncomplete?: boolean | undefined;
            invalidatedTaskIds?: string[] | undefined;
            repairAnalysis?: string | undefined;
            overallRepairResolved?: boolean | undefined;
        };
        'laya-task-protocol': {
            kind: 'laya-task-protocol';
            key?: string;
        };
        'laya-assessment-start': {
            kind: 'laya-assessment-start';
            form: 'notice';
            summary: string;
            turn: number;
        };
    }
}
/** Result summary accompanies the bounded original JSON response. */
export interface LayaResult {
    id: LayaRequestId;
    tool: 'laya_predict' | 'laya_route';
    elapsedMs: number;
    selected: string | null;
    confidence: number | null;
    lowConfidence: boolean;
    model: string | null;
    device: string | null;
    json: string;
}
declare module '@deepseek-ai/dsh-typert-protocol' {
    interface TypertRemoteMap {
        'laya/status': () => Promise<RemoteResult<LayaView>>;
        'laya/save': (settings: Partial<LayaSettings>) => Promise<RemoteResult<LayaView>>;
        'laya/reconnect': () => Promise<RemoteResult<LayaView>>;
        'laya/refresh': () => Promise<RemoteResult<LayaView>>;
        'laya/run': (request: LayaRequest) => Promise<RemoteResult<LayaResult>>;
        'laya/cancel': (request: {
            id: LayaRequestId;
        }) => Promise<RemoteResult<{
            cancelled: boolean;
        }>>;
    }
    interface TypertRemoteNamespaceMap {
        laya: TypertRemoteNamespace<'laya'>;
    }
}
