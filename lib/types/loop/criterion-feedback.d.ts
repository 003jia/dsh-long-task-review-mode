import { z } from 'zod';
import type { LayaCompletionScore } from '../laya/types.ts';
import type { BoundPlan } from './plan-file.ts';
declare const hostCheckSchema: z.ZodObject<{
    file: z.ZodString;
    tests: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export type HostCriterionCheck = z.infer<typeof hostCheckSchema>;
export declare const hostCriterionResultSchema: z.ZodObject<{
    requirement: z.ZodString;
    status: z.ZodEnum<{
        unmet: "unmet";
        insufficient: "insufficient";
    }>;
    source: z.ZodLiteral<"host">;
    detail: z.ZodString;
    checks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        file: z.ZodString;
        tests: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export type HostCriterionResult = z.infer<typeof hostCriterionResultSchema>;
type ModelResult = NonNullable<LayaCompletionScore['criterionResults']>[number];
/** The item declaration is authoritative only if the Host bound it, or it quotes an intact human statement. */
export declare function criteriaForPlan(plan: BoundPlan | null, original: string, taskId?: string): string[];
/** A reviewer cannot inject, reword, duplicate conflicting votes, or claim a criterion it wasn't sent. */
export declare function retainRequestedCriteria(score: LayaCompletionScore, requested?: readonly string[]): LayaCompletionScore;
/** A single executed suite can implement several clauses. Its first failure need not identify which one failed. */
export declare function hostCriterionFindings(requirements: readonly string[], detail: string, directAssertion: boolean, scope?: readonly string[], observed?: ReadonlyMap<string, string>, checks?: ReadonlyMap<string, HostCriterionCheck[]>): HostCriterionResult[];
/** Present provenance explicitly, including when the worker could not diagnose an individual clause. */
export declare function criterionFeedback(record?: {
    score: LayaCompletionScore | null;
    hostCriterionResults?: HostCriterionResult[];
}): (HostCriterionResult | ModelResult)[];
export {};
