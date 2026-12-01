/**
 * Short-lived execution sticky note (即时贴 · tool-discipline 1.12.0 native DSH port).
 *
 * Maintains a session-isolated, bounded execution cursor (`current` / `next` / `blocked`)
 * for autonomous Long Task execution and `#即时贴`-tagged turns:
 * - Whole-note overwrite on `update` (omitted fields are cleared so stale blockers never linger)
 * - On-demand `show` with automatic TTL expiration cleanup
 * - Auto-clear on ordinary turn completion/restart, and on Long Task completion/end/job switch
 * - Survives `snip` & context compaction inside an active Long Task and re-anchors the model
 * - Mirrors changes into a durable session projection (`claude-loop-sticky`) for the live Cockpit UI
 */
import type { Context, Volatile } from '@deepseek-ai/cordis';
import { type Session, type SessionEvent } from '@deepseek-ai/dsh-session';
import type { StickyNote, StickyView } from '../panel/types.ts';
import type { DisciplineMode } from './discipline.ts';
import { DEFAULT_STICKY_TTL_MINUTES, STICKY_MAX_CHARS, STICKY_PROJECTION_KEY, STICKY_RECORD_TYPE, emptyStickyView, formatStickyBanner, isStickyExpired, normalizeStickyField, stickyNoteSchema, stickyRecordSchema, stickyViewSchema } from './sticky-core.ts';
export type { StickyNote, StickyView };
export { DEFAULT_STICKY_TTL_MINUTES, STICKY_MAX_CHARS, STICKY_PROJECTION_KEY, STICKY_RECORD_TYPE, emptyStickyView, formatStickyBanner, isStickyExpired, normalizeStickyField, stickyNoteSchema, stickyRecordSchema, stickyViewSchema, };
/** Pure projection fold so the Cockpit UI and Host share one replay-safe sticky state. */
export declare function foldStickyView(state: StickyView, event: SessionEvent): StickyView;
export interface StickyConfigSlice {
    disciplineMode: Volatile<DisciplineMode>;
    disciplineStickyEnabled: Volatile<boolean>;
    disciplineStickyTtlMinutes: Volatile<number>;
}
export interface StickyController {
    get(session: Session, now?: number): StickyNote | null;
    set(session: Session, fields: {
        current?: string | undefined;
        next?: string | undefined;
        blocked?: string | undefined;
    }, source: 'model' | 'user'): StickyNote | null;
    clear(session: Session): boolean;
}
export declare function registerStickyNotes(ctx: Context, config: StickyConfigSlice): Promise<StickyController>;
declare module '@deepseek-ai/dsh-session/types' {
    interface PluginRecordMap {
        'plugin:long-task/sticky': StickyNote | null;
    }
}
