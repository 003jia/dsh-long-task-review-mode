import { z } from 'zod';
import type { LayaTaskItem } from '../laya/types.ts';
/** Versioned plan data accepted only from the file parser or a durable recorded snapshot. */
export declare const planDocumentSchema: z.ZodObject<{
    format: z.ZodLiteral<"claude-loop-plan/v1">;
    revision: z.ZodNumber;
    goal: z.ZodString;
    scope: z.ZodString;
    tasks: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        taskType: z.ZodDefault<z.ZodEnum<{
            execution: "execution";
            opinion: "opinion";
        }>>;
        title: z.ZodString;
        requirement: z.ZodString;
        deliverables: z.ZodArray<z.ZodString>;
        evidence: z.ZodArray<z.ZodString>;
        dependsOn: z.ZodArray<z.ZodString>;
        affectedPaths: z.ZodArray<z.ZodString>;
        critical: z.ZodBoolean;
        checks: z.ZodDefault<z.ZodArray<z.ZodString>>;
        testEdits: z.ZodOptional<z.ZodArray<z.ZodObject<{
            path: z.ZodString;
            reason: z.ZodString;
        }, z.core.$strict>>>;
        coverageExemptions: z.ZodOptional<z.ZodArray<z.ZodObject<{
            literal: z.ZodString;
            reason: z.ZodString;
        }, z.core.$strict>>>;
        behaviorChecks: z.ZodOptional<z.ZodArray<z.ZodObject<{
            requirement: z.ZodString;
            file: z.ZodString;
        }, z.core.$strict>>>;
        reviewOnlyReason: z.ZodOptional<z.ZodString>;
    }, z.core.$strict>>;
    exceptions: z.ZodObject<{
        recoverable: z.ZodString;
        revisePlan: z.ZodString;
        blocked: z.ZodString;
    }, z.core.$strict>;
    changes: z.ZodArray<z.ZodObject<{
        revision: z.ZodNumber;
        reason: z.ZodString;
        affectedTaskIds: z.ZodArray<z.ZodString>;
    }, z.core.$strict>>;
}, z.core.$strict>;
/** The accepted file and its exact hash, suitable for replay without accessing today's filesystem. */
export declare const boundPlanSchema: z.ZodObject<{
    path: z.ZodString;
    directory: z.ZodString;
    hash: z.ZodString;
    document: z.ZodObject<{
        format: z.ZodLiteral<"claude-loop-plan/v1">;
        revision: z.ZodNumber;
        goal: z.ZodString;
        scope: z.ZodString;
        tasks: z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            taskType: z.ZodDefault<z.ZodEnum<{
                execution: "execution";
                opinion: "opinion";
            }>>;
            title: z.ZodString;
            requirement: z.ZodString;
            deliverables: z.ZodArray<z.ZodString>;
            evidence: z.ZodArray<z.ZodString>;
            dependsOn: z.ZodArray<z.ZodString>;
            affectedPaths: z.ZodArray<z.ZodString>;
            critical: z.ZodBoolean;
            checks: z.ZodDefault<z.ZodArray<z.ZodString>>;
            testEdits: z.ZodOptional<z.ZodArray<z.ZodObject<{
                path: z.ZodString;
                reason: z.ZodString;
            }, z.core.$strict>>>;
            coverageExemptions: z.ZodOptional<z.ZodArray<z.ZodObject<{
                literal: z.ZodString;
                reason: z.ZodString;
            }, z.core.$strict>>>;
            behaviorChecks: z.ZodOptional<z.ZodArray<z.ZodObject<{
                requirement: z.ZodString;
                file: z.ZodString;
            }, z.core.$strict>>>;
            reviewOnlyReason: z.ZodOptional<z.ZodString>;
        }, z.core.$strict>>;
        exceptions: z.ZodObject<{
            recoverable: z.ZodString;
            revisePlan: z.ZodString;
            blocked: z.ZodString;
        }, z.core.$strict>;
        changes: z.ZodArray<z.ZodObject<{
            revision: z.ZodNumber;
            reason: z.ZodString;
            affectedTaskIds: z.ZodArray<z.ZodString>;
        }, z.core.$strict>>;
    }, z.core.$strict>;
    behaviorContract: z.ZodOptional<z.ZodObject<{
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
    }, z.core.$strict>>;
}, z.core.$strip>;
export type PlanDocument = z.infer<typeof planDocumentSchema>;
export type BoundPlan = z.infer<typeof boundPlanSchema>;
/** An unchanged example for historic or unversioned jobs. */
export declare const planTemplate: string;
/** A new coding job freezes the actual script and binds its behavior to the literal user request. */
export declare const behaviorPlanTemplate: string;
/**
 * Parse exactly one JSON block in plan.md and validate task ordering and revision history.
 * @param content - complete bounded Markdown text.
 * @param taskLimit - configured maximum task count.
 * @returns the authoritative plan document.
 */
export declare function parsePlan(content: string, taskLimit: number, previous?: PlanDocument): PlanDocument;
/**
 * Hash the complete file, including explanatory Markdown.
 * @param content - complete file text.
 * @returns SHA-256 identifying the imported file.
 */
export declare function planHash(content: string): string;
/** Compare the accepted goal and scope independently of Markdown formatting and task edits. */
export declare function planScopeHash(document: PlanDocument): string;
/**
 * Derive immutable task definitions while preserving progress of unchanged tasks.
 * @param plan - validated document.
 * @param previous - previously imported runtime items.
 * @returns tasks whose acceptance criteria come only from plan.md.
 */
export declare function planTasks(plan: PlanDocument, previous: readonly LayaTaskItem[]): LayaTaskItem[];
/**
 * Reject a first coding plan that cannot exercise the independent gate. Opinion-only plans
 * can pass without code evidence, and a plan without a critical item has no mandatory veto.
 * Called on first import and on feedback revisions; existing bound plans replay unchanged.
 * @param plan - validated plan document being imported.
 */
export declare function assertCodingPlan(plan: PlanDocument, validateTestEdits?: boolean): void;
/**
 * Validate an explicit revision without deleting or weakening accepted scope.
 * @param old - prior accepted document.
 * @param next - replacement document read from the same file.
 * @returns IDs to reopen, before dependency expansion.
 */
export declare function revisedTasks(old: PlanDocument, next: PlanDocument, approvedBeforeFeedback?: ReadonlySet<string>): string[];
