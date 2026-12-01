import type { Context } from '@deepseek-ai/cordis'
import type { ConversationNodeDefinition } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-chat/client'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { isStepUpdate, STEP_UPDATE, type ActionKey, type StepUpdate } from '../step-update.ts'
import css from './LongTask.module.css'

declare module '@deepseek-ai/dsh-client-ui-chat/client' {
  interface ChatNodeDataMap { 'long-task-step-action': StepUpdate }
}
declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap { longTaskStep: ActionKey | 'next' | 'more' }
}

const en = { next: 'Next action', readFile: 'Read', editFile: 'Edit', writeFile: 'Write', search: 'Search the workspace',
  command: 'Run a command', program: 'Run a tool program', plan: 'Update the task plan', review: 'Check task progress',
  tool: 'Use', more: 'additional actions' }
const zh: typeof en = { next: '本步计划', readFile: '读取文件', editFile: '编辑文件', writeFile: '写入文件', search: '查找工作区内容',
  command: '运行命令', program: '执行工具程序', plan: '更新任务计划', review: '检查任务进度', tool: '调用工具', more: '项其他操作' }

/** Each marker has its own durable key and sorts immediately before its native calls on replay. */
const definition: ConversationNodeDefinition<StepUpdate> = {
  kind: 'long-task-step-action', target: 'chat',
  match: event => String(event.type) === STEP_UPDATE && 'ignorable' in event && event.ignorable === true
    && isStepUpdate(event.data) && event.data.sourceSeq < event.seq
    ? { id: String(event.data.sourceSeq), role: 'start' } : null,
  start: (_context, match) => match.event.data as unknown as StepUpdate,
  update: context => context.state,
  buildViewNode: context => context.state ? {
    key: context.key, kind: 'long-task-step-action', id: context.id, target: 'chat',
    anchorSeq: context.state.sourceSeq, location: context.start?.location ?? { kind: 'unresolved' },
    visibility: 'visible', groupTree: 'turn', data: context.state,
  } : null,
}

function StepActionRow({ node, t }: PropsRuntime<'conversation.chat.node', 'long-task-step-action'> & PropsLocale<'longTaskStep'>) {
  const { actions, remaining } = node.data
  const labels = actions.map(({ kind, detail }) => {
    if (!detail) return t(kind)
    if (kind === 'command' || kind === 'program') return detail
    return t(kind) + ' ' + detail
  })
  if (remaining) labels.push('+' + remaining + ' ' + t('more'))
  return <p className={css.stepAction} data-long-task-step-action="">
    <span>{t('next')}</span>{' '}{labels.join(' · ')}
  </p>
}

export function registerStepActionRow(ctx: Context): void {
  ctx.effect(() => ctx.locale.register('longTaskStep', { en, zh }), 'long task step copy')
  ctx.inject(['uiConversation'], ctx => {
    ctx.uiConversation.events.register(definition)
    ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
      name: 'conversation.chat.node', key: 'long-task-step-action', locale: 'longTaskStep',
    }, StepActionRow))
  })
}
