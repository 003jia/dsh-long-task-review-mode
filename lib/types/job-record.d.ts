import { z } from 'zod';
import { type SessionEvent } from '@deepseek-ai/dsh-session';
import { type JobState } from './wire.ts';
export declare const jobSchema: z.ZodObject<{
    hostDetectors: z.ZodDefault<z.ZodEnum<{
        off: "off";
        observe: "observe";
        gate: "gate";
    }>>;
    reviewerRole: z.ZodDefault<z.ZodEnum<{
        gate: "gate";
        advisory: "advisory";
    }>>;
    testGuardVersion: z.ZodOptional<z.ZodLiteral<1>>;
    baselineTree: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    baselineUntracked: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    baselineComplete: z.ZodDefault<z.ZodBoolean>;
    behaviorContractVersion: z.ZodOptional<z.ZodLiteral<1>>;
    evidenceFormat: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<1>, z.ZodLiteral<2>]>>;
    reviewerSignalExclusions: z.ZodDefault<z.ZodArray<z.ZodString>>;
    signalMode: z.ZodDefault<z.ZodEnum<{
        off: "off";
        observe: "observe";
        gate: "gate";
    }>>;
    signalGates: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodNumber>>;
    testGuard: z.ZodDefault<z.ZodEnum<{
        off: "off";
        observe: "observe";
        gate: "gate";
    }>>;
    baselineCommit: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    inputPerMillion: z.ZodDefault<z.ZodNumber>;
    outputPerMillion: z.ZodDefault<z.ZodNumber>;
    route: z.ZodDefault<z.ZodEnum<{
        pending: "pending";
        coding: "coding";
        non_coding: "non_coding";
    }>>;
    planConfirmed: z.ZodDefault<z.ZodBoolean>;
    planAwaitingConfirmation: z.ZodDefault<z.ZodBoolean>;
    routingReason: z.ZodDefault<z.ZodString>;
    reviewEnabled: z.ZodDefault<z.ZodBoolean>;
    nonCodingMode: z.ZodDefault<z.ZodEnum<{
        direct: "direct";
        selfCheck: "selfCheck";
        independent: "independent";
    }>>;
    reviewerArbitration: z.ZodDefault<z.ZodBoolean>;
    reviewerArbitrationMargin: z.ZodDefault<z.ZodNumber>;
    autoDelegate: z.ZodDefault<z.ZodBoolean>;
    maxDelegates: z.ZodDefault<z.ZodNumber>;
    inputTurn: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    implementation: z.ZodDefault<z.ZodNullable<z.ZodObject<{
        planPath: z.ZodString;
        analysisScopeHash: z.ZodNullable<z.ZodString>;
        kind: z.ZodOptional<z.ZodEnum<{
            pending: "pending";
            coding: "coding";
            non_coding: "non_coding";
        }>>;
        feedbackId: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    reviewer: z.ZodDefault<z.ZodNullable<z.ZodObject<{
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
        credentialRef: z.ZodString;
        revision: z.ZodString;
    }, z.core.$strict>>>;
    resolvedReviewerModel: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    resumeRequested: z.ZodDefault<z.ZodBoolean>;
    mode: z.ZodEnum<{
        ordinary: "ordinary";
        long: "long";
    }>;
    jobId: z.ZodNullable<z.ZodString>;
    cwd: z.ZodString;
    phase: z.ZodEnum<{
        blocked: "blocked";
        idle: "idle";
        active: "active";
        paused: "paused";
        done: "done";
        ended: "ended";
    }>;
    reason: z.ZodString;
    startedAt: z.ZodNumber;
    elapsedMs: z.ZodNumber;
    activeSince: z.ZodNumber;
    threshold: z.ZodNumber;
    inputTokens: z.ZodDefault<z.ZodNumber>;
    outputTokens: z.ZodDefault<z.ZodNumber>;
    usageUnknown: z.ZodDefault<z.ZodBoolean>;
    toolCalls: z.ZodNumber;
    assessments: z.ZodNumber;
    noProgress: z.ZodNumber;
    lastProgress: z.ZodString;
    acceptances: z.ZodArray<z.ZodObject<{
        jobId: z.ZodString;
        taskId: z.ZodString;
        at: z.ZodNumber;
        fingerprint: z.ZodString;
        result: z.ZodString;
        evidenceIds: z.ZodArray<z.ZodString>;
        score: z.ZodNullable<z.ZodNumber>;
        hostFindings: z.ZodOptional<z.ZodArray<z.ZodObject<{
            code: z.ZodEnum<{
                todo: "todo";
                "failing-receipt": "failing-receipt";
                stub: "stub";
                deferral: "deferral";
                "clause-literals": "clause-literals";
                "coverage-exemption": "coverage-exemption";
                "test-guard": "test-guard";
            }>;
            level: z.ZodEnum<{
                review: "review";
                block: "block";
                info: "info";
            }>;
            text: z.ZodString;
        }, z.core.$strip>>>;
        basis: z.ZodOptional<z.ZodEnum<{
            model: "model";
            deterministic: "deterministic";
            self: "self";
        }>>;
        concerns: z.ZodOptional<z.ZodArray<z.ZodString>>;
        criterionResults: z.ZodOptional<z.ZodArray<z.ZodObject<{
            requirement: z.ZodString;
            status: z.ZodEnum<{
                unmet: "unmet";
                insufficient: "insufficient";
                satisfied: "satisfied";
            }>;
            source: z.ZodOptional<z.ZodEnum<{
                laya: "laya";
                host: "host";
            }>>;
            reason: z.ZodOptional<z.ZodEnum<{
                unbound_evidence: "unbound_evidence";
                incomplete_evidence: "incomplete_evidence";
                unanswered: "unanswered";
                question_budget: "question_budget";
                low_confidence: "low_confidence";
            }>>;
            checks: z.ZodOptional<z.ZodArray<z.ZodObject<{
                file: z.ZodString;
                tests: z.ZodArray<z.ZodString>;
            }, z.core.$strip>>>;
        }, z.core.$strip>>>;
        signals: z.ZodOptional<z.ZodArray<z.ZodType<import("./reviewer-signals.ts").ReviewSignal, unknown, z.core.$ZodTypeInternals<import("./reviewer-signals.ts").ReviewSignal, unknown>>>>;
        testGuard: z.ZodOptional<z.ZodType<import("./loop/test-guard.ts").TestGuardSummary, unknown, z.core.$ZodTypeInternals<import("./loop/test-guard.ts").TestGuardSummary, unknown>>>;
        paths: z.ZodArray<z.ZodString>;
        files: z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            type: z.ZodEnum<{
                file: "file";
                directory: "directory";
                symlink: "symlink";
            }>;
            hash: z.ZodString;
            bytes: z.ZodNumber;
        }, z.core.$strip>>;
        manifestVersion: z.ZodOptional<z.ZodLiteral<2>>;
    }, z.core.$strip>>;
    changes: z.ZodArray<z.ZodObject<{
        taskId: z.ZodString;
        paths: z.ZodArray<z.ZodString>;
        reason: z.ZodString;
    }, z.core.$strip>>;
    revalidating: z.ZodArray<z.ZodString>;
    pendingCalls: z.ZodArray<z.ZodString>;
    history: z.ZodArray<z.ZodObject<{
        jobId: z.ZodString;
        phase: z.ZodString;
        at: z.ZodNumber;
    }, z.core.$strip>>;
    budget: z.ZodDefault<z.ZodNullable<z.ZodObject<{
        limits: z.ZodObject<{
            toolCalls: z.ZodNumber;
            minutes: z.ZodNumber;
            modelTokens: z.ZodNumber;
            cost: z.ZodNumber;
            assessments: z.ZodNumber;
            noProgress: z.ZodNumber;
        }, z.core.$strip>;
        extra: z.ZodObject<{
            toolCalls: z.ZodOptional<z.ZodNumber>;
            minutes: z.ZodOptional<z.ZodNumber>;
            modelTokens: z.ZodOptional<z.ZodNumber>;
            cost: z.ZodOptional<z.ZodNumber>;
            assessments: z.ZodOptional<z.ZodNumber>;
            noProgress: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>;
        warned80: z.ZodBoolean;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export interface JobRecord {
    job?: JobState;
    delta?: Partial<JobState>;
}
export declare function readJobRecord(event: SessionEvent): JobRecord | undefined;
/** Merge one record into the projection state; a snapshot replaces it. */
export declare function mergeJobRecord(state: JobState, record: JobRecord): JobState | undefined;
