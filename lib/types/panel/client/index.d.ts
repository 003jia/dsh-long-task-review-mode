/** Browser half: native right-sidebar cockpit registration (header launcher merged into Mode). */
import type { Context } from '@deepseek-ai/cordis';
import type { Request, Snapshot } from '../../wire.ts';
import { type LoopKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** Loop observer copy. */
        loopFlow: LoopKey;
    }
}
export declare const TAB_ID = "@deepseek-ai/dsh-client-ui-loop-flow";
export declare const TAB_KIND = "claude-loop-flow";
/** Native sidebar navigation, registration and copy services. */
export declare const inject: string[];
export interface PanelClientOptions {
    act?: (request: Request) => Promise<Snapshot>;
}
/**
 * Register the Long-Task cockpit tab through the desktop's native right-sidebar extension point.
 * @param ctx - Client context with the native sidebar services.
 * @param options - Optional host operator callback for in-panel actions.
 */
export declare function apply(ctx: Context, options?: PanelClientOptions): void;
