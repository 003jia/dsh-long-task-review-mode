/** Shared acceptance rubric for local Laya and the TypeSafe Jev API. */
import type { LayaCompletionRequest } from './laya/types.ts';
/** Only local Laya receives the extra choice rows; cloud and historical rubric shapes stay compatible. */
export declare function layaCompletionQuestions(request: LayaCompletionRequest, maxResponseCharacters?: number): {
    diagnostics: import("./laya/criterion-results.ts").CriterionQuestions;
    questions: {
        completion: {
            type: string;
            instructions: string;
            criteria: string[];
        };
        coverage: {
            type: string;
            instructions: string;
            criteria: string[];
        };
        constraints: {
            type: string;
            instructions: string;
            criteria: string[];
        };
        evidence: {
            type: string;
            instructions: string;
            criteria: string[];
        };
        critical: {
            type: string;
            instructions: string;
            criteria: {
                unsupported: string;
                satisfied: string;
            };
        };
        gap: {
            type: string;
            instructions: string;
            criteria: {
                missing: string;
                partial: string;
                evidence: string;
                constraints: string;
                defect: string;
                none: string;
            };
        };
    };
};
export declare function completionQuestions(request: LayaCompletionRequest): {
    completion: {
        type: string;
        instructions: string;
        criteria: string[];
    };
    coverage: {
        type: string;
        instructions: string;
        criteria: string[];
    };
    constraints: {
        type: string;
        instructions: string;
        criteria: string[];
    };
    evidence: {
        type: string;
        instructions: string;
        criteria: string[];
    };
    critical: {
        type: string;
        instructions: string;
        criteria: {
            unsupported: string;
            satisfied: string;
        };
    };
    gap: {
        type: string;
        instructions: string;
        criteria: {
            missing: string;
            partial: string;
            evidence: string;
            constraints: string;
            defect: string;
            none: string;
        };
    };
};
