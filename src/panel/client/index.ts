/** Browser half: native right-sidebar cockpit registration (header launcher merged into Mode). */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { Request, Snapshot } from '../../wire.ts'
import type {} from '../types.ts'
import { LoopPanel, type LoopPanelInjected } from './LoopPanel.tsx'
import { en, zh, type LoopKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Loop observer copy. */
    loopFlow: LoopKey
  }
}

export const TAB_ID = '@deepseek-ai/dsh-client-ui-loop-flow'
export const TAB_KIND = 'claude-loop-flow'
/** Native sidebar navigation, registration and copy services. */
export const inject = ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight']

export interface PanelClientOptions {
  act?: (request: Request) => Promise<Snapshot>
}

/**
 * Register the Long-Task cockpit tab through the desktop's native right-sidebar extension point.
 * @param ctx - Client context with the native sidebar services.
 * @param options - Optional host operator callback for in-panel actions.
 */
export function apply(ctx: Context, options?: PanelClientOptions): void {
  ctx.effect(() => ctx.locale.register('loopFlow', { en, zh }), 'ui-loop-flow: dictionaries')
  const t = ctx.locale.bind('loopFlow')
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: TAB_ID, kind: TAB_KIND, priority: 'extension',
    title: () => t('title'),
    guide: [{ id: TAB_KIND, order: 10, title: () => t('title'), description: () => t('guideDesc') }],
  }), 'ui-loop-flow: native tab type')
  ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab', key: TAB_ID, locale: 'loopFlow',
    inject: (): LoopPanelInjected => ({ act: options?.act }),
  }, LoopPanel))
}
