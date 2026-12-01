import type { Context } from '@deepseek-ai/cordis'
import { appendPluginRecord, type Session } from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-system-prompt'
import type {} from '@deepseek-ai/dsh-tools'
import { STEP_UPDATE, type ActionKey, type StepAction, type StepUpdate } from '../step-update.ts'

const guidance = 'For work that uses tools, communicate in the user’s language in normal, visible assistant text. '
  + 'Before the first action, say briefly what you will do and what you want to find out. Then make the tool call in the same response. '
  + 'When results arrive, state the concrete finding and use it to choose the next action. '
  + 'If a check fails, name the observed failure and the next check. Group related calls under one short update. '
  + 'Skip narration for routine bookkeeping. Keep deliberation private. After the last result give the user the outcome.'

const clean = (value: unknown): string => typeof value === 'string'
  ? value.replace(/[\s\u0000-\u001f\u007f]+/gu, ' ').trim().slice(0, 160) : ''

const toolKinds = new Map<string, ActionKey>([
  ['read', 'readFile'], ['read_image', 'readFile'], ['write', 'writeFile'], ['edit', 'editFile'],
  ['grep', 'search'], ['glob', 'search'], ['ls', 'search'], ['bash', 'command'], ['run_code', 'program'],
  ['loop_tasks', 'plan'], ['laya_tasks', 'plan'],
])

function actionFor(name: string, raw: string): StepAction | undefined {
  const kind = toolKinds.get(name)
  if (!kind) return { kind: 'tool', detail: clean(name) }
  let args: Record<string, unknown> = {}
  try { const parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') args = parsed } catch { /* The tool owns malformed input errors. */ }
  if (kind === 'plan') {
    if (args.taskUpdate || args.selfReview || args.revalidateTaskIds || args.overallRepair) return { kind: 'review', detail: '' }
    if (!args.feedback && !args.kind && !args.planPath && !args.tasks && !args.exception) return undefined
  }
  // Use only fields intended for display. Never copy command lines, programs, file contents or tool output.
  if (kind === 'command' || kind === 'program') return { kind, detail: clean(args.description) }
  if (kind === 'readFile' || kind === 'writeFile' || kind === 'editFile') {
    const path = args.file_path ?? args.path
    return { kind, detail: typeof path === 'string' ? clean(path.split(/[\\/]/u).at(-1)) : '' }
  }
  return { kind, detail: '' }
}

/** Attach one public action to its native batch if the model omitted the requested prose. */
export function registerStepUpdates(ctx: Context): void {
  ctx.systemPrompt.context({
    name: 'long-task-step-updates', order: 410, required: true,
    text: ({ agent }) => agent && !agent.session.header.delegationDepth && ctx.longTasks.toolVisible(agent) ? guidance : '',
  })

  const pending = new WeakMap<Session, { jobId: string; calls: Set<string>; update: StepUpdate }>()
  ctx.on('session/event', (session, event) => {
    if (event.type === 'turn/end' || event.type === 'step/end') { pending.delete(session); return }
    if (event.type !== 'assistant/message') return
    pending.delete(session)
    if (event.data.interrupted || session.header.origin === 'subagent' || session.header.delegationDepth) return
    const blocks = event.data.message.content
    if (blocks.some(block => block.type === 'text' && block.text.trim())) return
    const job = ctx.longTasks.state(session)
    if (job.mode !== 'long' || job.phase !== 'active' || !job.jobId) return
    const calls = new Set<string>(), actions: StepAction[] = []
    for (const block of blocks) {
      if (block.type !== 'tool-call') continue
      const action = actionFor(block.name, block.arguments)
      if (!action) continue
      calls.add(block.id)
      if (actions.length < 3) actions.push(action)
    }
    if (actions.length) pending.set(session, { jobId: job.jobId, calls,
      update: { sourceSeq: event.seq, actions, remaining: calls.size - actions.length } })
  })
  ctx.on('tools/pre-execute', async (execution, next) => {
    const session = execution.agent?.session
    const batch = session && pending.get(session)
    if (session && batch && batch.calls.has(execution.callId)) {
      pending.delete(session) // Parallel siblings publish only once, before any awaited work.
      const job = ctx.longTasks.state(session)
      if (job.jobId === batch.jobId && job.mode === 'long' && job.phase === 'active') {
        appendPluginRecord(session, STEP_UPDATE, batch.update)
      }
    }
    return next()
  })
}
