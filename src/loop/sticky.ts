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
import type { Context, Volatile } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { appendPluginRecord, pluginRecordOf, type Session, type SessionEvent } from '@deepseek-ai/dsh-session'
import type { ProjectionHandle } from '@deepseek-ai/dsh-session-projection'
import { defineTool, type ToolRunContext, type ToolRuntime } from '@deepseek-ai/dsh-tools'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'
import { readJobRecord } from '../job-record.ts'
import { LONG_TASK_PRESET } from '../mode-preset.ts'
import type { StickyNote, StickyView } from '../panel/types.ts'
import type { DisciplineMode } from './discipline.ts'
import {
  DEFAULT_STICKY_TTL_MINUTES,
  STICKY_MAX_CHARS,
  STICKY_PROJECTION_KEY,
  STICKY_RECORD_TYPE,
  emptyStickyView,
  formatStickyBanner,
  isStickyExpired,
  normalizeStickyField,
  stickyNoteSchema,
  stickyRecordSchema,
  stickyViewSchema,
} from './sticky-core.ts'
export type { StickyNote, StickyView }
export {
  DEFAULT_STICKY_TTL_MINUTES,
  STICKY_MAX_CHARS,
  STICKY_PROJECTION_KEY,
  STICKY_RECORD_TYPE,
  emptyStickyView,
  formatStickyBanner,
  isStickyExpired,
  normalizeStickyField,
  stickyNoteSchema,
  stickyRecordSchema,
  stickyViewSchema,
}

const MAX_TRACKED_SESSIONS = 200

/** Pure projection fold so the Cockpit UI and Host share one replay-safe sticky state. */
export function foldStickyView(state: StickyView, event: SessionEvent): StickyView {
  const rec = pluginRecordOf(event)
  if (rec?.type === STICKY_RECORD_TYPE) {
    const parsed = stickyRecordSchema.safeParse(rec.data)
    return parsed.success ? { note: parsed.data } : state
  }
  if (!state.note) return state
  if ((event.type === 'turn/end' || event.type === 'turn/start') && state.note.jobId === null) {
    // Ordinary-session sticky notes (jobId === null) auto-clear on turn end & next turn start (1.12.0 contract).
    return { note: null }
  }
  const job = readJobRecord(event)?.job ?? readJobRecord(event)?.delta
  if (job) {
    const finished = job.phase === 'done' || job.phase === 'ended'
    const switched = state.note.jobId !== null && typeof job.jobId === 'string' && job.jobId !== state.note.jobId
    if (finished || switched) return { note: null }
  }
  return state
}

export interface StickyConfigSlice {
  disciplineMode: Volatile<DisciplineMode>
  disciplineStickyEnabled: Volatile<boolean>
  disciplineStickyTtlMinutes: Volatile<number>
}

interface SessionStickyRuntime {
  note: StickyNote | null
  turn: number
  currentStep: number
  toolSteps: number
  requestedByHashTag: boolean
  pendingReanchor: boolean
  reanchorStep: number
  updatedAt: number
}

interface StickyToolArgs {
  action?: unknown
  current?: unknown
  next?: unknown
  blocked?: unknown
}

interface StickyToolResult {
  action: 'update' | 'show' | 'clear'
  active: boolean
  expired?: boolean
  remainingSec?: number
  note?: { current: string; next: string; blocked: string; source: 'model' | 'user' }
  text: string
}

function isPrimarySession(session: Session): boolean {
  return session.header.origin !== 'subagent' && (session.header.delegationDepth ?? 0) === 0
}

function promptHasStickyTag(event: SessionEvent): boolean {
  if (event.type !== 'user/message' || event.data.source.kind !== 'user') return false
  const text = event.data.content
    .flatMap(block => (block.type === 'text' ? [block.text] : []))
    .join('\n')
  return /(?:^|\s)#即时贴(?:\s|$)/u.test(text)
}

export interface StickyController {
  get(session: Session, now?: number): StickyNote | null
  set(
    session: Session,
    fields: { current?: string | undefined; next?: string | undefined; blocked?: string | undefined },
    source: 'model' | 'user',
  ): StickyNote | null
  clear(session: Session): boolean
}

export async function registerStickyNotes(ctx: Context, config: StickyConfigSlice): Promise<StickyController> {
  const sessions = new Map<string, SessionStickyRuntime>()
  let handle: ProjectionHandle<StickyView> | undefined
  if (ctx.get('sessionProjections')) {
    handle = await ctx.sessionProjections.register({
      key: STICKY_PROJECTION_KEY,
      stateVersion: 1,
      stateSchema: stickyViewSchema,
      init: emptyStickyView,
      apply: foldStickyView,
      wire: { viewSchema: stickyViewSchema, view: state => state },
    })
  }

  const ensureRuntime = (session: Session): SessionStickyRuntime => {
    const key = String(session.id)
    let state = sessions.get(key)
    if (state === undefined) {
      if (sessions.size >= MAX_TRACKED_SESSIONS) {
        let oldestKey: string | undefined
        let oldestAt = Infinity
        for (const [k, v] of sessions) {
          if (v.updatedAt < oldestAt) {
            oldestAt = v.updatedAt
            oldestKey = k
          }
        }
        if (oldestKey !== undefined) sessions.delete(oldestKey)
      }
      state = {
        note: null,
        turn: -1,
        currentStep: -1,
        toolSteps: 0,
        requestedByHashTag: false,
        pendingReanchor: false,
        reanchorStep: -1,
        updatedAt: Date.now(),
      }
      sessions.set(key, state)
    }
    state.updatedAt = Date.now()
    return state
  }

  const readDurableNote = (session: Session): StickyNote | null => {
    try {
      const projected = handle
        ? (handle.stateOf?.(session) ?? (ctx.sessionProjections.stateOf(session, STICKY_PROJECTION_KEY) as StickyView | undefined))
        : undefined
      if (projected) return projected.note
    } catch {
      // Fallback to in-memory runtime when projection store is unavailable
    }
    return sessions.get(String(session.id))?.note ?? null
  }

  const isLongTaskActive = (session: Session): boolean => {
    try {
      const job = ctx.longTasks.state(session)
      return job.mode === 'long' && ['active', 'paused', 'blocked'].includes(job.phase)
    } catch {
      return false
    }
  }

  const isLongTaskContext = (agent: Agent | undefined): boolean => {
    if (!agent || !isPrimarySession(agent.session)) return false
    try {
      const job = ctx.longTasks.state(agent.session)
      if (job.mode === 'long') return true
    } catch {
      // ignore if longTasks not ready
    }
    const preset = ctx.get('agentPresets')?.composedPreset(agent.ctx) ?? agent.session.header.agentPreset
    return preset === LONG_TASK_PRESET
  }

  const toolVisibleFor = (agent: Agent | undefined): boolean => {
    if (!agent || !isPrimarySession(agent.session)) return false
    if (!config.disciplineStickyEnabled.get()) return false
    if (isLongTaskContext(agent)) return true
    return config.disciplineMode.get() !== 'off'
  }

  const enabledFor = (agent: Agent | undefined): boolean => {
    if (!toolVisibleFor(agent) || !agent) return false
    if (isLongTaskContext(agent)) return true
    const rt = sessions.get(String(agent.session.id))
    const current = readDurableNote(agent.session)
    return Boolean(rt?.requestedByHashTag || (current && !isStickyExpired(current)))
  }

  const ttlMs = (): number => Math.max(1, config.disciplineStickyTtlMinutes.get() || DEFAULT_STICKY_TTL_MINUTES) * 60_000

  const persist = (session: Session, record: StickyNote | null): void => {
    try {
      appendPluginRecord(session, STICKY_RECORD_TYPE, record)
    } catch {
      // Non-fatal in minimal mock sessions
    }
  }

  const getActiveNote = (session: Session, now = Date.now()): StickyNote | null => {
    const note = readDurableNote(session)
    if (!note) return null
    if (isStickyExpired(note, now)) {
      const rt = sessions.get(String(session.id))
      if (rt) rt.note = null
      persist(session, null)
      return null
    }
    return note
  }

  const setNote = (
    session: Session,
    fields: { current?: string | undefined; next?: string | undefined; blocked?: string | undefined },
    source: 'model' | 'user',
  ): StickyNote | null => {
    const rt = ensureRuntime(session)
    const current = normalizeStickyField(fields.current)
    const next = normalizeStickyField(fields.next)
    const blocked = normalizeStickyField(fields.blocked)
    if (!current && !next && !blocked) {
      const existing = readDurableNote(session)
      rt.note = null
      rt.pendingReanchor = false
      rt.reanchorStep = -1
      if (existing !== null) persist(session, null)
      return null
    }
    let jobId: string | null = null
    try {
      jobId = ctx.longTasks.state(session).jobId
    } catch {
      jobId = null
    }
    const note: StickyNote = {
      current,
      next,
      blocked,
      updatedAt: Date.now(),
      ttlMs: ttlMs(),
      source,
      jobId,
    }
    rt.note = note
    rt.pendingReanchor = false
    rt.reanchorStep = -1
    persist(session, note)
    return note
  }

  const clearNote = (session: Session): boolean => {
    const rt = ensureRuntime(session)
    const existing = readDurableNote(session)
    const had = existing !== null || rt.note !== null
    rt.note = null
    rt.pendingReanchor = false
    rt.reanchorStep = -1
    if (had) persist(session, null)
    return had
  }

  // Hydrate live sticky runtime and enforce lifecycle cleanup
  ctx.on('session/event', (session, event: SessionEvent) => {
    if (!isPrimarySession(session)) return
    const rt = ensureRuntime(session)

    const rec = pluginRecordOf(event)
    if (rec?.type === STICKY_RECORD_TYPE) {
      const parsed = stickyRecordSchema.safeParse(rec.data)
      if (parsed.success) {
        rt.note = parsed.data && !isStickyExpired(parsed.data) ? parsed.data : null
      }
      return
    }

    if (rec?.type === 'plugin:long-task/state') {
      try {
        const job = ctx.longTasks.state(session)
        const active = readDurableNote(session)
        if (active) {
          const jobFinished = job.phase === 'done' || job.phase === 'ended'
          const jobSwitched = active.jobId !== null && job.jobId !== null && active.jobId !== job.jobId
          if (jobFinished || jobSwitched) {
            clearNote(session)
          }
        }
      } catch {
        // ignore
      }
      return
    }

    if (event.type === 'turn/start') {
      rt.turn = event.data.turn
      rt.currentStep = -1
      rt.toolSteps = 0
      rt.reanchorStep = -1
      if (!isLongTaskActive(session)) {
        rt.note = null
        rt.pendingReanchor = false
      }
      return
    }

    if (event.type === 'step/start') {
      rt.currentStep = event.data.step
      if (rt.pendingReanchor) {
        rt.reanchorStep = event.data.step
        rt.pendingReanchor = false
      }
      return
    }

    if (event.type === 'user/message' && event.data.source.kind === 'user') {
      rt.requestedByHashTag = promptHasStickyTag(event)
      return
    }

    if (event.type === 'tool/call') {
      rt.toolSteps += 1
      return
    }

    if (event.type === 'compaction/end' || event.type === 'compaction/prune') {
      const active = readDurableNote(session)
      if (active && !isStickyExpired(active)) {
        rt.pendingReanchor = true
      }
      return
    }

    if (event.type === 'turn/end') {
      rt.requestedByHashTag = false
      if (!isLongTaskActive(session)) {
        rt.note = null
        rt.pendingReanchor = false
      }
    }
  })

  // Register native `sticky_note` tool (zero shell overhead, session-isolated)
  const tools: ToolRuntime | undefined = ctx.get('tools')
  if (tools !== undefined) {
    const registerScoped = tools.register.bind(tools) as (
      definition: ReturnType<typeof defineTool>,
      options: { when: (context: { agent: Agent }) => boolean },
    ) => () => void

    registerScoped(defineTool({
      name: 'sticky_note',
      description:
        'Maintain a short-lived execution cursor (即时贴) for the current session: `current` (what is being worked on right now), '
        + '`next` (immediate next step), and `blocked` (optional blocker). Not for code facts or long-term memory. '
        + '`update` overwrites the whole note (omitted fields are cleared); `show` reads on demand; `clear` deletes it before final delivery.',
      parameters: {
        action: {
          type: 'string',
          enum: ['update', 'show', 'clear'],
          required: true,
          description: 'Action to perform: `update` (whole-note overwrite), `show` (read current note), or `clear` (delete note).',
        },
        current: {
          type: 'string',
          description: 'Short description of the active step (<= 240 chars). Used with `update`; omit to clear.',
        },
        next: {
          type: 'string',
          description: 'Short description of the immediate next step (<= 240 chars). Used with `update`; omit to clear.',
        },
        blocked: {
          type: 'string',
          description: 'Short description of any active blocker (<= 240 chars). Used with `update`; omit to clear.',
        },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            action: { type: 'string', enum: ['update', 'show', 'clear'] },
            active: { type: 'boolean' },
            expired: { type: 'boolean' },
            remainingSec: { type: 'integer' },
            note: {
              type: 'object',
              additionalProperties: false,
              properties: {
                current: { type: 'string' },
                next: { type: 'string' },
                blocked: { type: 'string' },
                source: { type: 'string', enum: ['model', 'user'] },
              },
            },
            text: { type: 'string' },
          },
        },
        render: (_args, value: StickyToolResult): ContentBlock[] => [
          { type: 'text', text: value.text },
        ],
      },
      isConcurrencySafe: () => false,
      execute(args: StickyToolArgs, exec: ToolRunContext): Promise<StickyToolResult> {
        const agent = exec.agent
        if (!agent || !isPrimarySession(agent.session)) {
          return Promise.reject(new Error('sticky_note 仅在主会话中可用。'))
        }
        if (!enabledFor(agent)) {
          return Promise.reject(new Error('本轮未启用即时贴；请在长任务模式中或在消息中使用 #即时贴。'))
        }
        const rawAction = typeof args.action === 'string' ? args.action.trim().toLowerCase() : ''
        const action = rawAction === 'set' ? 'update' : rawAction
        if (action !== 'update' && action !== 'show' && action !== 'clear') {
          return Promise.reject(new Error('action 必须为 update、show 或 clear。'))
        }
        if (action === 'clear') {
          const had = clearNote(agent.session)
          return Promise.resolve({
            action: 'clear',
            active: false,
            text: had ? '已清除本轮即时贴。' : '当前无即时贴。',
          })
        }
        if (action === 'show') {
          const now = Date.now()
          const rawBefore = readDurableNote(agent.session)
          const note = getActiveNote(agent.session, now)
          if (!note) {
            return Promise.resolve({
              action: 'show',
              active: false,
              ...(rawBefore ? { expired: true } : {}),
              text: rawBefore ? '本轮即时贴已过期并自动清除。' : '当前无即时贴。',
            })
          }
          const remainingSec = Math.max(0, Math.round((note.ttlMs - (now - note.updatedAt)) / 1000))
          return Promise.resolve({
            action: 'show',
            active: true,
            remainingSec,
            note: { current: note.current, next: note.next, blocked: note.blocked, source: note.source },
            text: formatStickyBanner(note, now),
          })
        }
        const saved = setNote(
          agent.session,
          {
            current: typeof args.current === 'string' ? args.current : undefined,
            next: typeof args.next === 'string' ? args.next : undefined,
            blocked: typeof args.blocked === 'string' ? args.blocked : undefined,
          },
          'model',
        )
        if (!saved) {
          return Promise.resolve({
            action: 'update',
            active: false,
            text: '即时贴字段均为空，已清除当前即时贴。',
          })
        }
        const now = Date.now()
        const remainingSec = Math.max(0, Math.round((saved.ttlMs - (now - saved.updatedAt)) / 1000))
        return Promise.resolve({
          action: 'update',
          active: true,
          remainingSec,
          note: { current: saved.current, next: saved.next, blocked: saved.blocked, source: saved.source },
          text: formatStickyBanner(saved, now),
        })
      },
    }), { when: ({ agent }) => toolVisibleFor(agent) })
  }

  // Concise system prompt rules for sticky note usage
  ctx.systemPrompt.section({
    name: 'claude-loop:sticky-rules',
    order: 952,
    interpolate: false,
    text: ({ agent }) => {
      if (!enabledFor(agent)) return ''
      return [
        '【本轮即时贴 · 执行游标】',
        '- 长任务多步自主执行（或用户消息包含 `#即时贴`）时，可用 `sticky_note` 工具维护短期游标：`current`（当前项）、`next`（下一步）、`blocked`（阻塞，可选）；不保存代码事实或长期记忆。',
        '- `update` 为整张覆盖（省略字段同步清空），需要找回进度时按需调用 `show`，整项任务交付或取消前调用 `clear` 清除。已清除或过期的旧贴条不再作为待办。',
      ].join('\n')
    },
  })

  // Dynamic context injection: pure & idempotent per step, only on high-value anchor moments
  ctx.systemPrompt.context({
    name: 'claude-loop:sticky-context',
    order: 222,
    interpolate: false,
    text: ({ agent }) => {
      if (!enabledFor(agent) || !agent) return ''
      const rt = ensureRuntime(agent.session)
      const lines: string[] = []
      if (rt.requestedByHashTag && rt.toolSteps === 0) {
        lines.push('【即时贴已激活】用户指定了 `#即时贴`：请使用 `sticky_note` 维护当前步骤、下一步和阻塞，完成交付前调用 `clear` 清除。')
      }
      const note = getActiveNote(agent.session)
      if (note) {
        const shouldInject =
          note.source === 'user'
          || rt.pendingReanchor
          || (rt.reanchorStep >= 0 && rt.reanchorStep === rt.currentStep)
          || rt.toolSteps === 0
        if (shouldInject) {
          lines.push(formatStickyBanner(note))
        }
      }
      return lines.join('\n')
    },
  })

  return {
    get: getActiveNote,
    set: setNote,
    clear: clearNote,
  }
}

declare module '@deepseek-ai/dsh-session/types' {
  interface PluginRecordMap {
    'plugin:long-task/sticky': StickyNote | null
  }
}
