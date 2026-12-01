/** Non-secret reviewer settings. Secrets are accepted only on the write boundary. */
import { z } from 'zod';
export declare const endpointSchema: z.ZodString;
export declare const reviewerPatchSchema: z.ZodObject<{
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
export declare const reviewerSettingsSchema: z.ZodObject<{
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
export type ReviewerSettings = z.infer<typeof reviewerSettingsSchema>;
export declare const reviewerSelectionSchema: z.ZodObject<{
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
}, z.core.$strict>;
export type ReviewerSelection = z.infer<typeof reviewerSelectionSchema>;
export interface ReviewerView {
    settings: ReviewerSettings;
    credentialConfigured: boolean;
    phase: 'unconfigured' | 'configured' | 'checking' | 'ready' | 'failed';
    error: string | null;
    test: {
        backend: 'laya' | 'jev' | 'subagent';
        model: string | null;
        rate: number | null;
        elapsedMs: number;
        at: number;
    } | null;
}
