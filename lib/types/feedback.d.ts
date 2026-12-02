/** Authenticated human feedback and its primary-model decision live in the session journal. */
import { z } from 'zod';
import { type Session, type SessionEvent } from '@deepseek-ai/dsh-session';
export declare const feedbackDecision: z.ZodObject<{
    id: z.ZodString;
    action: z.ZodEnum<{
        continue: "continue";
        revise: "revise";
        new: "new";
        discuss: "discuss";
    }>;
    reason: z.ZodString;
    kind: z.ZodOptional<z.ZodEnum<{
        coding: "coding";
        non_coding: "non_coding";
    }>>;
}, z.core.$strict>;
export type FeedbackDecision = z.infer<typeof feedbackDecision>;
export declare const feedbackInput: z.ZodObject<{
    id: z.ZodString;
    text: z.ZodString;
    context: z.ZodBoolean;
    incomplete: z.ZodBoolean;
}, z.core.$strip>;
export type FeedbackInput = z.infer<typeof feedbackInput>;
declare const feedbackRecord: z.ZodDiscriminatedUnion<[z.ZodObject<{
    type: z.ZodLiteral<"received">;
    jobId: z.ZodString;
    input: z.ZodObject<{
        id: z.ZodString;
        text: z.ZodString;
        context: z.ZodBoolean;
        incomplete: z.ZodBoolean;
    }, z.core.$strip>;
}, z.core.$strip>, z.ZodObject<{
    type: z.ZodLiteral<"decided">;
    jobId: z.ZodString;
    decision: z.ZodObject<{
        id: z.ZodString;
        action: z.ZodEnum<{
            continue: "continue";
            revise: "revise";
            new: "new";
            discuss: "discuss";
        }>;
        reason: z.ZodString;
        kind: z.ZodOptional<z.ZodEnum<{
            coding: "coding";
            non_coding: "non_coding";
        }>>;
    }, z.core.$strict>;
}, z.core.$strip>], "type">;
type FeedbackRecord = z.infer<typeof feedbackRecord>;
declare module '@deepseek-ai/dsh-session/types' {
    interface PluginRecordMap {
        'plugin:long-task/feedback': FeedbackRecord;
    }
}
export declare function recordFeedback(session: Session, record: FeedbackRecord): void;
export declare function readFeedback(event: SessionEvent): FeedbackRecord | undefined;
/** The native agent already sees the exact human message, including attachments and conversation context. */
export declare function feedbackInstruction(input: FeedbackInput, job: object): string;
export {};
