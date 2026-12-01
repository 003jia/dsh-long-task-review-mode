import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots';
import type { ToolUsageView } from '../types.ts';
/** Read-only counters with a turn/session SegmentedControl; per-tool breakdown stays collapsed by default. */
export declare function ToolUsage({ usage, turnMetrics, t, }: {
    usage: ToolUsageView | undefined;
    turnMetrics?: {
        steps: number;
        calls: number;
        failed: number;
    } | undefined;
    t: PropsLocale<'loopFlow'>['t'];
}): import("react").JSX.Element;
