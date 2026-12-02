/** Pure subagent-reviewer protocol: the requested JSON shape, tolerant parsing and the read-only prompt. */
import { z } from 'zod';
import type { LayaCompletionRequest } from './laya/types.ts';
/** The one JSON object a reviewer subagent must return; unknown fields are discarded. */
export declare const subagentVerdictSchema: z.ZodObject<{
    rate: z.ZodNumber;
    dimensions: z.ZodObject<{
        coverage: z.ZodNumber;
        constraints: z.ZodNumber;
        evidence: z.ZodNumber;
    }, z.core.$strip>;
    confidence: z.ZodNullable<z.ZodNumber>;
    gap: z.ZodEnum<{
        constraints: "constraints";
        evidence: "evidence";
        missing: "missing";
        partial: "partial";
        defect: "defect";
        none: "none";
    }>;
    criticalSatisfied: z.ZodBoolean;
    reason: z.ZodString;
}, z.core.$strip>;
export type SubagentVerdict = z.infer<typeof subagentVerdictSchema>;
/** Read the verdict from model text, tolerating a Markdown fence or surrounding prose. */
export declare function parseSubagentVerdict(text: string): SubagentVerdict;
/** Read-only review prompt; the child must verify evidence itself and may not change files. */
export declare function subagentReviewPrompt(request: LayaCompletionRequest): string;
