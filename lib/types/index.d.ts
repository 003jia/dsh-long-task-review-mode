/** Single installation unit for explicit long-task execution, local grading and native UI. */
import type { Context, Volatile } from '@deepseek-ai/cordis';
import schema from '@deepseek-ai/schemastery';
import * as Loop from './loop/index.ts';
import * as Laya from './laya/index.ts';
import * as Panel from './panel/index.ts';
import type { ReviewerRole } from './loop/decision.ts';
import type { ReviewerSelection } from './reviewer-wire.ts';
import { type SignalMode } from './wire.ts';
export type * from './laya/types.ts';
export type * from './panel/types.ts';
export declare const name = "long-task";
export declare const inject: string[];
export interface Config {
    hostDetectors: Volatile<SignalMode>;
    reviewerRole: Volatile<ReviewerRole>;
    reviewerSignals: Volatile<SignalMode>;
    reviewerSignalGates: Volatile<Record<string, number>>;
    testGuard: Volatile<SignalMode>;
    independentReview: Volatile<boolean>;
    nonCodingMode: Volatile<'direct' | 'selfCheck' | 'independent'>;
    reviewer: Volatile<ReviewerSelection>;
    reviewerMaxInputBytes: number;
    reviewerMaxResponseBytes: number;
    reviewerArbitration: Volatile<boolean>;
    reviewerArbitrationMargin: Volatile<number>;
    autoDelegate: Volatile<boolean>;
    maxDelegates: Volatile<number>;
    loop: Loop.ClaudeLoopAlignmentConfig;
    laya: Laya.Config;
    panel: Panel.Config;
    noProgressLimit: Volatile<number>;
    maxToolCalls: Volatile<number>;
    maxAssessments: Volatile<number>;
    maxMinutes: Volatile<number>;
    maxModelTokens: Volatile<number>;
    maxCost: Volatile<number>;
    inputPerMillion: Volatile<number>;
    outputPerMillion: Volatile<number>;
}
export declare const Config: schema<Schemastery.ObjectS<NoInfer<{
    hostDetectors: schema<"off" | "observe" | "gate", "off" | "observe" | "gate", "volatile-defined">;
    reviewerRole: schema<"gate" | "advisory", "gate" | "advisory", "volatile-defined">;
    reviewerSignals: schema<"off" | "observe" | "gate", "off" | "observe" | "gate", "volatile-defined">;
    reviewerSignalGates: schema<NoInfer<import("@deepseek-ai/cosmokit").Dict<number, string>>, NoInfer<import("@deepseek-ai/cosmokit").Dict<number, string>>, "volatile-defined">;
    testGuard: schema<"off" | "observe" | "gate", "off" | "observe" | "gate", "volatile-defined">;
    independentReview: schema<boolean, boolean, "volatile-defined">;
    nonCodingMode: schema<"direct" | "selfCheck" | "independent", "direct" | "selfCheck" | "independent", "volatile-defined">;
    reviewer: schema<NoInfer<Schemastery.ObjectS<NoInfer<{
        backend: schema<"laya" | "jev" | "subagent", "laya" | "jev" | "subagent", "defined">;
        endpoint: schema<string, string, "defined">;
        model: schema<string, string, "defined">;
        timeoutMs: schema<number, number, "defined">;
        codeEvidence: schema<boolean, boolean, "defined">;
        credentialRef: schema<string, string, "defined">;
        revision: schema<string, string, "defined">;
        subagentProvider: schema<string, string, "defined">;
        subagentModelProvider: schema<string, string, "defined">;
        subagentModel: schema<string, string, "defined">;
    }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
        backend: schema<"laya" | "jev" | "subagent", "laya" | "jev" | "subagent", "defined">;
        endpoint: schema<string, string, "defined">;
        model: schema<string, string, "defined">;
        timeoutMs: schema<number, number, "defined">;
        codeEvidence: schema<boolean, boolean, "defined">;
        credentialRef: schema<string, string, "defined">;
        revision: schema<string, string, "defined">;
        subagentProvider: schema<string, string, "defined">;
        subagentModelProvider: schema<string, string, "defined">;
        subagentModel: schema<string, string, "defined">;
    }>>>, "volatile">;
    reviewerMaxInputBytes: schema<number, number, "defined">;
    reviewerMaxResponseBytes: schema<number, number, "defined">;
    reviewerArbitration: schema<boolean, boolean, "volatile-defined">;
    reviewerArbitrationMargin: schema<number, number, "volatile-defined">;
    autoDelegate: schema<boolean, boolean, "volatile-defined">;
    maxDelegates: schema<number, number, "volatile-defined">;
    maxModelTokens: schema<number, number, "volatile-defined">;
    maxCost: schema<number, number, "volatile-defined">;
    inputPerMillion: schema<number, number, "volatile-defined">;
    outputPerMillion: schema<number, number, "volatile-defined">;
    loop: schema<Loop.ClaudeLoopAlignmentInput, Loop.ClaudeLoopAlignmentConfig>;
    laya: schema<Schemastery.ObjectS<NoInfer<{
        preferences: schema<NoInfer<Schemastery.ObjectS<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, "volatile">;
        startupTimeoutMs: schema<number, number, "defined">;
        maxResponseCharacters: schema<number, number, "defined">;
        completionEvidenceFloorBytes: schema<number, number, "defined">;
        signalTimeoutMs: schema<number, number, "defined">;
        completionInputBytes: schema<number, number, "defined">;
        completionMaxTokens: schema<number, number, "defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        preferences: schema<NoInfer<Schemastery.ObjectS<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, "volatile">;
        startupTimeoutMs: schema<number, number, "defined">;
        maxResponseCharacters: schema<number, number, "defined">;
        completionEvidenceFloorBytes: schema<number, number, "defined">;
        signalTimeoutMs: schema<number, number, "defined">;
        completionInputBytes: schema<number, number, "defined">;
        completionMaxTokens: schema<number, number, "defined">;
    }>>, "plain">;
    panel: schema<Schemastery.ObjectS<NoInfer<{
        maxSteps: schema<number, number, "defined">;
        maxReviews: schema<number, number, "defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        maxSteps: schema<number, number, "defined">;
        maxReviews: schema<number, number, "defined">;
    }>>, "plain">;
    noProgressLimit: schema<number, number, "volatile-defined">;
    maxToolCalls: schema<number, number, "volatile-defined">;
    maxAssessments: schema<number, number, "volatile-defined">;
    maxMinutes: schema<number, number, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    hostDetectors: schema<"off" | "observe" | "gate", "off" | "observe" | "gate", "volatile-defined">;
    reviewerRole: schema<"gate" | "advisory", "gate" | "advisory", "volatile-defined">;
    reviewerSignals: schema<"off" | "observe" | "gate", "off" | "observe" | "gate", "volatile-defined">;
    reviewerSignalGates: schema<NoInfer<import("@deepseek-ai/cosmokit").Dict<number, string>>, NoInfer<import("@deepseek-ai/cosmokit").Dict<number, string>>, "volatile-defined">;
    testGuard: schema<"off" | "observe" | "gate", "off" | "observe" | "gate", "volatile-defined">;
    independentReview: schema<boolean, boolean, "volatile-defined">;
    nonCodingMode: schema<"direct" | "selfCheck" | "independent", "direct" | "selfCheck" | "independent", "volatile-defined">;
    reviewer: schema<NoInfer<Schemastery.ObjectS<NoInfer<{
        backend: schema<"laya" | "jev" | "subagent", "laya" | "jev" | "subagent", "defined">;
        endpoint: schema<string, string, "defined">;
        model: schema<string, string, "defined">;
        timeoutMs: schema<number, number, "defined">;
        codeEvidence: schema<boolean, boolean, "defined">;
        credentialRef: schema<string, string, "defined">;
        revision: schema<string, string, "defined">;
        subagentProvider: schema<string, string, "defined">;
        subagentModelProvider: schema<string, string, "defined">;
        subagentModel: schema<string, string, "defined">;
    }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
        backend: schema<"laya" | "jev" | "subagent", "laya" | "jev" | "subagent", "defined">;
        endpoint: schema<string, string, "defined">;
        model: schema<string, string, "defined">;
        timeoutMs: schema<number, number, "defined">;
        codeEvidence: schema<boolean, boolean, "defined">;
        credentialRef: schema<string, string, "defined">;
        revision: schema<string, string, "defined">;
        subagentProvider: schema<string, string, "defined">;
        subagentModelProvider: schema<string, string, "defined">;
        subagentModel: schema<string, string, "defined">;
    }>>>, "volatile">;
    reviewerMaxInputBytes: schema<number, number, "defined">;
    reviewerMaxResponseBytes: schema<number, number, "defined">;
    reviewerArbitration: schema<boolean, boolean, "volatile-defined">;
    reviewerArbitrationMargin: schema<number, number, "volatile-defined">;
    autoDelegate: schema<boolean, boolean, "volatile-defined">;
    maxDelegates: schema<number, number, "volatile-defined">;
    maxModelTokens: schema<number, number, "volatile-defined">;
    maxCost: schema<number, number, "volatile-defined">;
    inputPerMillion: schema<number, number, "volatile-defined">;
    outputPerMillion: schema<number, number, "volatile-defined">;
    loop: schema<Loop.ClaudeLoopAlignmentInput, Loop.ClaudeLoopAlignmentConfig>;
    laya: schema<Schemastery.ObjectS<NoInfer<{
        preferences: schema<NoInfer<Schemastery.ObjectS<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, "volatile">;
        startupTimeoutMs: schema<number, number, "defined">;
        maxResponseCharacters: schema<number, number, "defined">;
        completionEvidenceFloorBytes: schema<number, number, "defined">;
        signalTimeoutMs: schema<number, number, "defined">;
        completionInputBytes: schema<number, number, "defined">;
        completionMaxTokens: schema<number, number, "defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        preferences: schema<NoInfer<Schemastery.ObjectS<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
            enabled: schema<boolean, boolean, "defined">;
            launcher: schema<string, string, "defined">;
            device: schema<"auto" | "cpu" | "mps" | "cuda", "auto" | "cpu" | "mps" | "cuda", "defined">;
            models: schema<string[], string[], "defined">;
            preload: schema<boolean, boolean, "defined">;
            offline: schema<boolean, boolean, "defined">;
            timeoutMs: schema<number, number, "defined">;
        }>>>, "volatile">;
        startupTimeoutMs: schema<number, number, "defined">;
        maxResponseCharacters: schema<number, number, "defined">;
        completionEvidenceFloorBytes: schema<number, number, "defined">;
        signalTimeoutMs: schema<number, number, "defined">;
        completionInputBytes: schema<number, number, "defined">;
        completionMaxTokens: schema<number, number, "defined">;
    }>>, "plain">;
    panel: schema<Schemastery.ObjectS<NoInfer<{
        maxSteps: schema<number, number, "defined">;
        maxReviews: schema<number, number, "defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        maxSteps: schema<number, number, "defined">;
        maxReviews: schema<number, number, "defined">;
    }>>, "plain">;
    noProgressLimit: schema<number, number, "volatile-defined">;
    maxToolCalls: schema<number, number, "volatile-defined">;
    maxAssessments: schema<number, number, "volatile-defined">;
    maxMinutes: schema<number, number, "volatile-defined">;
}>>, "plain">;
export declare function apply(ctx: Context, config: Config): Promise<void>;
