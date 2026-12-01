/** Pure, peer-free sticky-note normalization, expiry, banner formatting and schema definitions. */
import { z } from 'zod';
import type { StickyNote, StickyView } from '../panel/types.ts';
export declare const STICKY_RECORD_TYPE: "plugin:long-task/sticky";
export declare const STICKY_PROJECTION_KEY: "claude-loop-sticky";
export declare const STICKY_MAX_CHARS = 240;
export declare const DEFAULT_STICKY_TTL_MINUTES = 30;
export declare const stickyNoteSchema: z.ZodObject<{
    current: z.ZodString;
    next: z.ZodString;
    blocked: z.ZodString;
    updatedAt: z.ZodNumber;
    ttlMs: z.ZodNumber;
    source: z.ZodEnum<{
        model: "model";
        user: "user";
    }>;
    jobId: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
export declare const stickyRecordSchema: z.ZodNullable<z.ZodObject<{
    current: z.ZodString;
    next: z.ZodString;
    blocked: z.ZodString;
    updatedAt: z.ZodNumber;
    ttlMs: z.ZodNumber;
    source: z.ZodEnum<{
        model: "model";
        user: "user";
    }>;
    jobId: z.ZodNullable<z.ZodString>;
}, z.core.$strip>>;
export declare const stickyViewSchema: z.ZodObject<{
    note: z.ZodNullable<z.ZodObject<{
        current: z.ZodString;
        next: z.ZodString;
        blocked: z.ZodString;
        updatedAt: z.ZodNumber;
        ttlMs: z.ZodNumber;
        source: z.ZodEnum<{
            model: "model";
            user: "user";
        }>;
        jobId: z.ZodNullable<z.ZodString>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare function emptyStickyView(): StickyView;
export declare function normalizeStickyField(value: unknown, maxChars?: number): string;
export declare function isStickyExpired(note: StickyNote | null | undefined, now?: number): boolean;
export declare function formatStickyBanner(note: StickyNote, now?: number): string;
