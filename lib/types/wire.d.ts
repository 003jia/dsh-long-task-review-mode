/** Shared, strict operator contract. Mode changes never originate from model tools. */
import { z } from 'zod';
import type { ReviewSignal } from './reviewer-signals.ts';
import type { TestGuardSummary } from './loop/test-guard.ts';
import { type ReviewerView, type ReviewerSelection } from './reviewer-wire.ts';
import type { RemoteResult, TypertRemoteContribution, TypertRemoteNamespace } from '@deepseek-ai/dsh-typert-protocol';
export declare const PACKAGE = "@deepseek-ai/dsh-long-task";
/** Existing Claude Loop controls, independent of long-task acceptance history. */
export declare const loopSettingsSchema: z.ZodObject<{
    deferMcpTools: z.ZodBoolean;
    confirmPlan: z.ZodBoolean;
    maxToolTurns: z.ZodNumber;
    snipAtRatio: z.ZodNumber;
    compactAtRatio: z.ZodNumber;
    turnTokenBudget: z.ZodNumber;
    budgetCompletionRatio: z.ZodNumber;
    budgetDiminishingDelta: z.ZodNumber;
    maxTokensRecoveryLimit: z.ZodNumber;
    planAgentModel: z.ZodNullable<z.ZodString>;
    scope: z.ZodEnum<{
        long: "long";
        all: "all";
    }>;
    disciplineMode: z.ZodEnum<{
        off: "off";
        observe: "observe";
        advisory: "advisory";
        guard: "guard";
    }>;
    disciplineScope: z.ZodEnum<{
        ordinary: "ordinary";
        all: "all";
    }>;
    disciplineReadMemory: z.ZodBoolean;
    disciplineReplyStats: z.ZodBoolean;
    disciplineCallLimit: z.ZodNumber;
    disciplineTurnTokens: z.ZodNumber;
    disciplineMinRounds: z.ZodNumber;
    disciplineContextWarn: z.ZodNumber;
    disciplineReviewAt: z.ZodNumber;
    disciplineSessionStop: z.ZodNumber;
    disciplineStopAfter: z.ZodNumber;
    disciplineStickyEnabled: z.ZodBoolean;
    disciplineStickyTtlMinutes: z.ZodNumber;
    layaReviewMaxRepairs: z.ZodNumber;
    layaReviewTimeoutMs: z.ZodNumber;
    layaReviewStallRounds: z.ZodNumber;
}, z.core.$strict>;
export type LoopSettings = z.infer<typeof loopSettingsSchema>;
import type { DecisionBasis, ReviewerRole } from './loop/decision.ts';
export declare const reviewerRoleSchema: z.ZodEnum<{
    gate: "gate";
    advisory: "advisory";
}>;
export declare const decisionBasisSchema: z.ZodEnum<{
    model: "model";
    deterministic: "deterministic";
    self: "self";
}>;
export declare const signalModeSchema: z.ZodEnum<{
    off: "off";
    observe: "observe";
    gate: "gate";
}>;
export type SignalMode = z.infer<typeof signalModeSchema>;
export declare const signalGatesSchema: z.ZodRecord<z.ZodString, z.ZodNumber>;
export declare const requestSchema: z.ZodDiscriminatedUnion<[z.ZodObject<{
    op: z.ZodLiteral<"status">;
    sessionId: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"resumeTurn">;
    sessionId: z.ZodString;
    jobId: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodEnum<{
        ordinary: "ordinary";
        long: "long";
        new: "new";
        end: "end";
        resume: "resume";
        pause: "pause";
        acknowledge: "acknowledge";
    }>;
    sessionId: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"settings">;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"saveReviewPolicy">;
    reviewerRole: z.ZodOptional<z.ZodEnum<{
        gate: "gate";
        advisory: "advisory";
    }>>;
    enabled: z.ZodOptional<z.ZodBoolean>;
    reviewerSignals: z.ZodOptional<z.ZodEnum<{
        off: "off";
        observe: "observe";
        gate: "gate";
    }>>;
    reviewerSignalGates: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodNumber>>;
    testGuard: z.ZodOptional<z.ZodEnum<{
        off: "off";
        observe: "observe";
        gate: "gate";
    }>>;
    nonCodingMode: z.ZodOptional<z.ZodEnum<{
        direct: "direct";
        selfCheck: "selfCheck";
        independent: "independent";
    }>>;
    confirmPlan: z.ZodOptional<z.ZodBoolean>;
    reviewerArbitration: z.ZodOptional<z.ZodBoolean>;
    reviewerArbitrationMargin: z.ZodOptional<z.ZodNumber>;
    autoDelegate: z.ZodOptional<z.ZodBoolean>;
    maxDelegates: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"supplement">;
    sessionId: z.ZodString;
    text: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"setSticky">;
    sessionId: z.ZodString;
    current: z.ZodOptional<z.ZodString>;
    next: z.ZodOptional<z.ZodString>;
    blocked: z.ZodOptional<z.ZodString>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"clearSticky">;
    sessionId: z.ZodString;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"saveReviewer">;
    reviewer: z.ZodObject<{
        backend: z.ZodEnum<{
            laya: "laya";
            jev: "jev";
            subagent: "subagent";
        }>;
        endpoint: z.ZodString;
        model: z.ZodString;
        timeoutMs: z.ZodNumber;
        codeEvidence: z.ZodDefault<z.ZodBoolean>;
        subagentProvider: z.ZodDefault<z.ZodString>;
        subagentModelProvider: z.ZodDefault<z.ZodString>;
        subagentModel: z.ZodDefault<z.ZodString>;
    }, z.core.$strict>;
    apiKey: z.ZodOptional<z.ZodString>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"patchReviewer">;
    reviewer: z.ZodObject<{
        backend: z.ZodOptional<z.ZodEnum<{
            laya: "laya";
            jev: "jev";
            subagent: "subagent";
        }>>;
        endpoint: z.ZodOptional<z.ZodString>;
        model: z.ZodOptional<z.ZodString>;
        timeoutMs: z.ZodOptional<z.ZodNumber>;
        codeEvidence: z.ZodOptional<z.ZodBoolean>;
        subagentProvider: z.ZodOptional<z.ZodString>;
        subagentModelProvider: z.ZodOptional<z.ZodString>;
        subagentModel: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>;
    apiKey: z.ZodOptional<z.ZodString>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"testReviewer">;
    backend: z.ZodEnum<{
        laya: "laya";
        jev: "jev";
        subagent: "subagent";
    }>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"cancelReviewerTest">;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"saveLoop">;
    loop: z.ZodObject<{
        deferMcpTools: z.ZodOptional<z.ZodBoolean>;
        confirmPlan: z.ZodOptional<z.ZodBoolean>;
        maxToolTurns: z.ZodOptional<z.ZodNumber>;
        snipAtRatio: z.ZodOptional<z.ZodNumber>;
        compactAtRatio: z.ZodOptional<z.ZodNumber>;
        turnTokenBudget: z.ZodOptional<z.ZodNumber>;
        budgetCompletionRatio: z.ZodOptional<z.ZodNumber>;
        budgetDiminishingDelta: z.ZodOptional<z.ZodNumber>;
        maxTokensRecoveryLimit: z.ZodOptional<z.ZodNumber>;
        planAgentModel: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        scope: z.ZodOptional<z.ZodEnum<{
            long: "long";
            all: "all";
        }>>;
        disciplineMode: z.ZodOptional<z.ZodEnum<{
            off: "off";
            observe: "observe";
            advisory: "advisory";
            guard: "guard";
        }>>;
        disciplineScope: z.ZodOptional<z.ZodEnum<{
            ordinary: "ordinary";
            all: "all";
        }>>;
        disciplineReadMemory: z.ZodOptional<z.ZodBoolean>;
        disciplineReplyStats: z.ZodOptional<z.ZodBoolean>;
        disciplineCallLimit: z.ZodOptional<z.ZodNumber>;
        disciplineTurnTokens: z.ZodOptional<z.ZodNumber>;
        disciplineMinRounds: z.ZodOptional<z.ZodNumber>;
        disciplineContextWarn: z.ZodOptional<z.ZodNumber>;
        disciplineReviewAt: z.ZodOptional<z.ZodNumber>;
        disciplineSessionStop: z.ZodOptional<z.ZodNumber>;
        disciplineStopAfter: z.ZodOptional<z.ZodNumber>;
        disciplineStickyEnabled: z.ZodOptional<z.ZodBoolean>;
        disciplineStickyTtlMinutes: z.ZodOptional<z.ZodNumber>;
        layaReviewMaxRepairs: z.ZodOptional<z.ZodNumber>;
        layaReviewTimeoutMs: z.ZodOptional<z.ZodNumber>;
        layaReviewStallRounds: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strict>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"extend">;
    sessionId: z.ZodString;
    toolCalls: z.ZodOptional<z.ZodNumber>;
    minutes: z.ZodOptional<z.ZodNumber>;
    modelTokens: z.ZodOptional<z.ZodNumber>;
    cost: z.ZodOptional<z.ZodNumber>;
    assessments: z.ZodOptional<z.ZodNumber>;
}, z.core.$strict>, z.ZodObject<{
    op: z.ZodLiteral<"save">;
    maxModelTokens: z.ZodOptional<z.ZodNumber>;
    maxCost: z.ZodOptional<z.ZodNumber>;
    inputPerMillion: z.ZodOptional<z.ZodNumber>;
    outputPerMillion: z.ZodOptional<z.ZodNumber>;
    threshold: z.ZodOptional<z.ZodNumber>;
    noProgressLimit: z.ZodOptional<z.ZodNumber>;
    maxToolCalls: z.ZodOptional<z.ZodNumber>;
    maxAssessments: z.ZodOptional<z.ZodNumber>;
    maxMinutes: z.ZodOptional<z.ZodNumber>;
    nonCodingMode: z.ZodOptional<z.ZodEnum<{
        direct: "direct";
        selfCheck: "selfCheck";
        independent: "independent";
    }>>;
}, z.core.$strict>], "op">;
export type Request = z.infer<typeof requestSchema>;
export interface FileRecord {
    path: string;
    type: 'file' | 'directory' | 'symlink';
    hash: string;
    bytes: number;
}
export interface Acceptance {
    hostFindings?: import('./loop/host-findings.ts').HostFinding[] | undefined;
    basis?: DecisionBasis | undefined;
    concerns?: string[] | undefined;
    criterionResults?: import('./laya/criterion-results.ts').CriterionResult[] | undefined;
    signals?: ReviewSignal[] | undefined;
    testGuard?: TestGuardSummary | undefined;
    jobId: string;
    taskId: string;
    at: number;
    fingerprint: string;
    result: string;
    evidenceIds: string[];
    score: number | null;
    paths: string[];
    files: FileRecord[];
    manifestVersion?: 2;
}
/** Budget ceilings captured when a job starts; later global setting changes do not move them. */
export interface BudgetLimits {
    toolCalls: number;
    minutes: number;
    modelTokens: number;
    cost: number;
    assessments: number;
    noProgress: number;
}
/** Per-job budget: creation snapshot plus operator extensions. Null means a legacy job that follows live settings. */
export interface JobBudget {
    limits: BudgetLimits;
    extra: Partial<BudgetLimits>;
    warned80: boolean;
}
export interface JobState {
    hostDetectors: SignalMode;
    reviewerRole: ReviewerRole;
    testGuardVersion?: 1 | undefined;
    baselineTree: string | null;
    baselineUntracked: Record<string, string>;
    baselineComplete: boolean;
    behaviorContractVersion?: 1 | undefined;
    evidenceFormat: 1 | 2;
    reviewerSignalExclusions: string[];
    signalMode: SignalMode;
    signalGates: Record<string, number>;
    testGuard: SignalMode;
    baselineCommit: string | null;
    inputPerMillion: number;
    outputPerMillion: number;
    route: 'pending' | 'coding' | 'non_coding';
    planConfirmed: boolean;
    planAwaitingConfirmation: boolean;
    routingReason: string;
    reviewEnabled: boolean;
    nonCodingMode: 'direct' | 'selfCheck' | 'independent';
    reviewerArbitration: boolean;
    reviewerArbitrationMargin: number;
    autoDelegate: boolean;
    maxDelegates: number;
    inputTurn: number | null;
    implementation: {
        planPath: string;
        analysisScopeHash: string | null;
        kind?: 'pending' | 'coding' | 'non_coding';
        feedbackId?: string;
    } | null;
    reviewer: ReviewerSelection | null;
    resolvedReviewerModel: string | null;
    resumeRequested: boolean;
    mode: 'ordinary' | 'long';
    jobId: string | null;
    cwd: string;
    phase: 'idle' | 'active' | 'paused' | 'blocked' | 'done' | 'ended';
    reason: string;
    startedAt: number;
    elapsedMs: number;
    activeSince: number;
    threshold: number;
    inputTokens: number;
    outputTokens: number;
    usageUnknown: boolean;
    toolCalls: number;
    assessments: number;
    noProgress: number;
    lastProgress: string;
    acceptances: Acceptance[];
    changes: {
        taskId: string;
        paths: string[];
        reason: string;
    }[];
    revalidating: string[];
    pendingCalls: string[];
    history: {
        jobId: string;
        phase: string;
        at: number;
    }[];
    budget: JobBudget | null;
}
/** Incremental job-record envelope; a plain JobState remains a full snapshot. */
export interface JobDelta {
    v: 2;
    delta: Partial<JobState>;
}
export interface Snapshot {
    reviewer: ReviewerView;
    loop: LoopSettings;
    job: JobState | null;
    laya: {
        phase: string;
        error: string | null;
    };
    settings: {
        reviewerRole: ReviewerRole;
        reviewerSignals: SignalMode;
        reviewerSignalGates: Record<string, number>;
        testGuard: SignalMode;
        independentReview: boolean;
        confirmPlan: boolean;
        nonCodingMode: 'direct' | 'selfCheck' | 'independent';
        reviewerArbitration: boolean;
        reviewerArbitrationMargin: number;
        autoDelegate: boolean;
        maxDelegates: number;
        maxModelTokens: number;
        maxCost: number;
        inputPerMillion: number;
        outputPerMillion: number;
        threshold: number;
        noProgressLimit: number;
        maxToolCalls: number;
        maxAssessments: number;
        maxMinutes: number;
    };
    planPath: string | null;
    currentTaskId: string | null;
    tasks: {
        id: string;
        title: string;
        passed: boolean;
    }[];
}
export declare const remoteContribution: TypertRemoteContribution;
declare module '@deepseek-ai/dsh-typert-protocol' {
    interface TypertRemoteMap {
        'longTasks/request': (request: Request) => Promise<RemoteResult<Snapshot>>;
    }
    interface TypertRemoteNamespaceMap {
        longTasks: TypertRemoteNamespace<'longTasks'>;
    }
}
