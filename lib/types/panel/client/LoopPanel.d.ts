import type { PropsLocale, PropsRuntime, InjectFace } from '@deepseek-ai/dsh-client-ui-slots';
import type { Request, Snapshot } from '../../wire.ts';
export interface LoopOpenInjected {
    openLoop(): void;
}
export interface LoopPanelInjected {
    act?: ((request: Request) => Promise<Snapshot>) | undefined;
}
type PanelProps = PropsRuntime<'sidebar.right.pane.tab'> & PropsLocale<'loopFlow'> & InjectFace<LoopPanelInjected>;
type ToggleProps = PropsRuntime<'conversation.session.header.utilities'> & PropsLocale<'loopFlow'> & InjectFace<LoopOpenInjected>;
/** Retained export for standalone compatibility; no longer registered when Mode owns the header capsule. */
export declare function LoopToggle({ openLoop, t, useProjection }: ToggleProps): import("react").JSX.Element | null;
export declare function LoopPanel({ sessionId, useProjection, useSession, useSessionStatus, useTabInfo, act, t }: PanelProps): import("react").JSX.Element;
export {};
