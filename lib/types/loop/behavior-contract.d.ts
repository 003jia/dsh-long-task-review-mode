import type { FileSystem } from '@deepseek-ai/dsh-fs';
import { z } from 'zod';
import type { PlanDocument } from './plan-file.ts';
export declare const reviewOnlyReasonSchema: z.ZodString;
export declare const behaviorCheckSchema: z.ZodObject<{
    requirement: z.ZodString;
    file: z.ZodString;
}, z.core.$strict>;
export declare const behaviorChecksSchema: z.ZodArray<z.ZodObject<{
    requirement: z.ZodString;
    file: z.ZodString;
}, z.core.$strict>>;
export declare const frozenBehaviorContractSchema: z.ZodObject<{
    version: z.ZodLiteral<1>;
    tasks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        checks: z.ZodArray<z.ZodObject<{
            requirement: z.ZodString;
            file: z.ZodString;
            sha256: z.ZodString;
        }, z.core.$strict>>;
        reviewOnlyReason: z.ZodOptional<z.ZodString>;
        retiredChecks: z.ZodOptional<z.ZodArray<z.ZodObject<{
            requirement: z.ZodString;
            file: z.ZodString;
            sha256: z.ZodString;
        }, z.core.$strict>>>;
    }, z.core.$strict>>;
}, z.core.$strict>;
export type BehaviorCheck = z.infer<typeof behaviorCheckSchema>;
export type FrozenBehaviorContract = z.infer<typeof frozenBehaviorContractSchema>;
/** Only the Host can supply authorization from a recorded human feedback decision. */
export interface BehaviorRevision {
    feedback: string;
    approvedTaskIds: ReadonlySet<string>;
}
/** A complete shell command is generated from a validated literal path, including the option terminator. */
export declare function behaviorCheckCommand(file: string): string;
/**
 * Freeze each new file once, preserving existing hashes on reimport or replay.
 * Replacing an unfinished clause requires actual human feedback and a fresh independently frozen file.
 */
export declare function bindBehaviorContract(fs: FileSystem, cwd: string, plan: PlanDocument, originalRequirement: string, signal: AbortSignal, previous?: FrozenBehaviorContract, revision?: BehaviorRevision, jobId?: string): Promise<FrozenBehaviorContract>;
/** Re-read the selected item, or the whole contract, before and after the approved test runner. */
export declare function verifyBehaviorContract(fs: FileSystem, cwd: string, contract: FrozenBehaviorContract, signal: AbortSignal, taskId?: string, inspect?: (file: string, source: string) => Promise<void>): Promise<Record<string, string>>;
