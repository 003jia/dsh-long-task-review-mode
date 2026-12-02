/** Per-clause diagnostics share the original completion input and do not participate in its score. */
import { z } from 'zod';
import type { PackedCompletionState } from './budget.ts';
export declare const criterionReasonSchema: z.ZodEnum<{
    unbound_evidence: "unbound_evidence";
    incomplete_evidence: "incomplete_evidence";
    unanswered: "unanswered";
    question_budget: "question_budget";
    low_confidence: "low_confidence";
}>;
export type CriterionReason = z.infer<typeof criterionReasonSchema>;
export declare const criterionResultSchema: z.ZodObject<{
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
}, z.core.$strip>;
export type CriterionResult = z.infer<typeof criterionResultSchema>;
export declare const COMPLETION_HEAD_TOKENS = 512;
declare const choices: {
    unmet: string;
    insufficient: string;
    satisfied: string;
};
type ClauseQuestion = {
    type: 'choice';
    instructions: string;
    criteria: typeof choices;
};
interface Clause {
    id: string;
    requirement: string;
}
export interface CriterionQuestions {
    entries: Clause[];
    questions: Record<string, ClauseQuestion>;
}
/**
 * Keep whole original clauses in the per-question head. Every unasked clause keeps an entry and
 * produces an explicit insufficient result. The shared packed state is never rewritten.
 */
export declare function planCriterionQuestions(criteria: readonly string[] | undefined, maxResponseCharacters?: number): CriterionQuestions;
/** Read the actual model labels, then make only defensible, clause-attributable diagnostics visible. */
export declare function readCriterionResults(plan: CriterionQuestions, answers: unknown, packed: PackedCompletionState, originalEvidence?: readonly string[], trustedBehaviorEvidence?: readonly string[]): CriterionResult[];
export {};
