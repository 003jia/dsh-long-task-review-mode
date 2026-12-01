/**
 * Global DSH tool-call & context-budget discipline integrated into Claude Loop (1.11.0 port).
 *
 * Unifies Comate tool-discipline 1.11.0 (per-turn input-token budget, high-context warnings,
 * repeated-denial turn termination, session review/stop checkpoints, reply runtime stats, and
 * mtime-verified read reuse) with DSH's in-process TokenMeter, session events, and native
 * tool scheduler — zero subprocess overhead and real token accounting.
 */
import { statSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Context, Volatile } from '@deepseek-ai/cordis'
import type { Agent, PreStepDecision } from '@deepseek-ai/dsh-agent'
import type { LlmRuntime } from '@deepseek-ai/dsh-llm'
import type { Session, SessionEvent } from '@deepseek-ai/dsh-session'
import type { TokenMeter } from '@deepseek-ai/dsh-token-meter'
import type { ToolExecution } from '@deepseek-ai/dsh-tools'
import { guardDenial } from '../guard-denial.ts'
import { LONG_TASK_PRESET } from '../mode-preset.ts'

export type DisciplineMode = 'off' | 'observe' | 'advisory' | 'guard'
export type DisciplineScope = 'all' | 'ordinary'

export interface DisciplineConfigSlice {
  disciplineMode: Volatile<DisciplineMode>
  disciplineScope: Volatile<DisciplineScope>
  disciplineReadMemory: Volatile<boolean>
  disciplineReplyStats: Volatile<boolean>
  disciplineCallLimit: Volatile<number>
  disciplineTurnTokens: Volatile<number>
  disciplineMinRounds: Volatile<number>
  disciplineContextWarn: Volatile<number>
  disciplineReviewAt: Volatile<number>
  disciplineSessionStop: Volatile<number>
  disciplineStopAfter: Volatile<number>
}

interface ReadMemoryEntry {
  tool: unknown
  cwd: string
  callId: string
  time: number
  reused: boolean
  mtimeMs?: number
  size?: number
  preview?: string
}

interface SessionDisciplineState {
  sessionCalls: number
  reviewed: boolean
  turn: number
  turnStartedAt: number
  firstStepAt: number
  turnCalls: number
  reusedCalls: number
  toolSteps: Set<number>
  currentStep: number
  checkpoint3Step?: number
  advisoryRoundStep?: number
  advisoryReviewStep?: number
  initialContextTokens: number
  liveContextTokens: number
  lastProviderInputTokens: number
  contextWindow: number
  spentInputTokens: number
  meteredSteps: Set<number>
  stuckSteps: number
  lastDeniedStep?: number
  terminateTurn: boolean
  countedCalls: Set<string>
  seenCalls: Map<string, string | undefined>
  readEntries: Map<string, ReadMemoryEntry>
  activeEffects: number
  cwd?: string
  updatedAt: number
}

const READ_RESULT_FIELDS = new Map<string, string>([
  ['read', 'lines'],
  ['grep', 'matches'],
  ['glob', 'paths'],
])
const READ_TTL_MS = 30 * 60 * 1000
const MAX_READ_ENTRIES = 200
const MAX_PREVIEW_CHARS = 360
const MAX_TRACKED_SESSIONS = 200

export function formatDurationCompact(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000))
  if (sec < 1) return '<1s'
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s === 0 ? `${m}m` : `${m}m${s}s`
}

export function formatTokensZh(value: number): string {
  const n = Math.max(0, Math.round(value))
  if (n >= 1_000_000) return `${Math.round(n / 10_000)}万`
  if (n >= 10_000) return `${(n / 10_000).toFixed(1).replace(/\.0$/, '')}万`
  return String(n)
}

function isPrimarySession(session: Session): boolean {
  return session.header.origin !== 'subagent' && (session.header.delegationDepth ?? 0) === 0
}

function isPrimaryAgent(agent: Agent | undefined): agent is Agent {
  return agent !== undefined && isPrimarySession(agent.session)
}

function currentWorkingDir(agent: Agent): string | undefined {
  try {
    const wd = (agent.ctx as unknown as { get(name: string): { get(session: Session): string | undefined } | undefined }).get('workingDirectory')
    return wd?.get(agent.session) ?? agent.session.header.cwd
  } catch {
    return agent.session.header.cwd
  }
}

function buildCallKey(name: string, args: unknown): string | undefined {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return undefined
  const record = args as Record<string, unknown>
  const fields = Object.keys(record).sort()
  if (fields.some(field => !['string', 'number', 'boolean'].includes(typeof record[field]))) return undefined
  const key = JSON.stringify([name, fields.map(field => [field, record[field]])])
  return key.length <= 4096 ? key : undefined
}

function statReadTarget(cwd: string, args: unknown): { mtimeMs: number; size: number } | undefined {
  if (!args || typeof args !== 'object' || Array.isArray(args)) return undefined
  const rawPath = (args as Record<string, unknown>).file_path ?? (args as Record<string, unknown>).path
  if (typeof rawPath !== 'string' || rawPath.trim() === '') return undefined
  try {
    const target = realpathSync(resolve(cwd, rawPath))
    const info = statSync(target)
    if (!info.isFile()) return undefined
    return { mtimeMs: info.mtimeMs, size: info.size }
  } catch {
    return undefined
  }
}

function extractPreview(value: unknown, field: string): string | undefined {
  if (!value || typeof value !== 'object') return undefined
  const items = (value as Record<string, unknown>)[field]
  if (!Array.isArray(items) || items.length === 0) return undefined
  const text = items
    .slice(0, 12)
    .map(item => (typeof item === 'string' ? item : JSON.stringify(item)))
    .join(' ')
    .replace(/\s+/gu, ' ')
    .trim()
  return text ? text.slice(0, MAX_PREVIEW_CHARS) : undefined
}

const SKILL_MARKDOWN = `# 工具与上下文额度纪律（Claude Loop · 1.12.0）

由 \`@deepseek-ai/dsh-long-task\` 的 **Claude Loop** 模块统一提供，可在 **设置 → 长任务模式 → Claude Loop** 中实时切换档位与各项阈值：

- **四档运行模式**：
  - \`关闭 (off)\`：停用全局纪律规则、只读复用、统计与预算护栏。
  - \`仅观测 (observe)\`：仅统计本轮耗时、首步延迟、调用次数、往返轮数与上下文消耗，不注入约束或拦截工具。
  - \`软引导 (advisory)\`：注入精简组批规则、同轮只读复用、高上下文预警与轮次自检提示，不硬拦截调用。
  - \`硬护栏 (guard，默认)\`：启用单轮工具调用上限、单轮累计输入 Token 预算、会话路径复盘与上限护栏；预算拒绝后若在后续模型步连续无视拒绝，自动终止本轮请求以避免重复重发大上下文。
- **本轮即时贴（执行游标 · 1.12.0）**：在长任务自主执行中自动启用（普通会话也可在消息中附带 \`#即时贴\` 按需开启）。模型通过原生 \`sticky_note\` 工具维护短期「当前 / 下一步 / 阻塞」游标，整张覆盖、按需读取、超时或交付自动清理；压缩/裁剪上下文后自动重锚，并实时显示在右侧长任务驾驶舱中，支持用户随时编辑置顶或一键清除。
- **同轮只读结果记忆**：同一回合、同一工作目录下对 \`read\`、\`grep\`、\`glob\` 以相同参数重复调用且文件未变化时，直接引用本轮已有结果并附摘要；需要重新核实时原样重试一次即放行。任何写入或命令执行会自动清空记忆（更新 \`sticky_note\` 不会误清只读记忆）。
- **长任务协同**：当会话处于活跃的长任务验收流程时，硬拦截自动让位给长任务自身的任务级预算（\`JobBudget\`），仅保留组批纪律、高上下文提醒、即时贴游标与运行统计。
`

export interface DisciplineController {
  /** Refresh context measurement and enforce repeated-denial turn termination before a model step. */
  beforeStep(agent: Agent, turn: number, signal: AbortSignal): Promise<PreStepDecision | undefined>
}

export function registerDiscipline(ctx: Context, config: DisciplineConfigSlice): DisciplineController {
  const sessions = new Map<string, SessionDisciplineState>()
  const pendingReads = new WeakMap<ToolExecution, {
    state: SessionDisciplineState
    entries: Map<string, ReadMemoryEntry>
    key: string
    tool: unknown
    cwd: string
    field: string
    fileStat?: { mtimeMs: number; size: number }
  }>()

  const ensureState = (session: Session): SessionDisciplineState => {
    const id = String(session.id)
    let state = sessions.get(id)
    if (state === undefined) {
      if (sessions.size >= MAX_TRACKED_SESSIONS) {
        let oldestKey: string | undefined
        let oldestTime = Infinity
        for (const [k, v] of sessions) {
          if (v.updatedAt < oldestTime) {
            oldestTime = v.updatedAt
            oldestKey = k
          }
        }
        if (oldestKey !== undefined) sessions.delete(oldestKey)
      }
      state = {
        sessionCalls: 0,
        reviewed: false,
        turn: -1,
        turnStartedAt: 0,
        firstStepAt: 0,
        turnCalls: 0,
        reusedCalls: 0,
        toolSteps: new Set<number>(),
        currentStep: 0,
        initialContextTokens: 0,
        liveContextTokens: 0,
        lastProviderInputTokens: 0,
        contextWindow: 0,
        spentInputTokens: 0,
        meteredSteps: new Set<number>(),
        stuckSteps: 0,
        terminateTurn: false,
        countedCalls: new Set<string>(),
        seenCalls: new Map<string, string | undefined>(),
        readEntries: new Map<string, ReadMemoryEntry>(),
        activeEffects: 0,
        updatedAt: Date.now(),
      }
      sessions.set(id, state)
    }
    state.updatedAt = Date.now()
    return state
  }

  const resetTurn = (state: SessionDisciplineState, turn: number, now: number): void => {
    state.turn = turn
    state.turnStartedAt = now
    state.firstStepAt = 0
    state.turnCalls = 0
    state.reusedCalls = 0
    state.toolSteps = new Set<number>()
    state.currentStep = 0
    state.checkpoint3Step = undefined
    state.advisoryRoundStep = undefined
    state.advisoryReviewStep = undefined
    state.initialContextTokens = state.liveContextTokens
    state.spentInputTokens = 0
    state.meteredSteps = new Set<number>()
    state.stuckSteps = 0
    state.lastDeniedStep = undefined
    state.terminateTurn = false
    state.countedCalls.clear()
    state.seenCalls.clear()
    state.readEntries = new Map<string, ReadMemoryEntry>()
    state.activeEffects = 0
  }

  const isLongTaskSession = (agent: Agent): boolean => {
    if (ctx.longTasks.state(agent.session).mode === 'long') return true
    const preset = ctx.get('agentPresets')?.composedPreset(agent.ctx) ?? agent.session.header.agentPreset
    return preset === LONG_TASK_PRESET
  }

  /** Effective discipline mode for one agent; active long-task jobs downgrade hard guard to advisory so JobBudget stays authoritative. */
  const effectiveMode = (agent: Agent | undefined): DisciplineMode => {
    if (!isPrimaryAgent(agent)) return 'off'
    const mode = config.disciplineMode.get()
    if (mode === 'off') return 'off'
    const inLong = isLongTaskSession(agent)
    if (inLong && config.disciplineScope.get() === 'ordinary') return 'off'
    if (inLong && mode === 'guard' && ctx.longTasks.active(agent)) return 'advisory'
    return mode
  }

  const measureContext = async (agent: Agent, signal?: AbortSignal): Promise<void> => {
    const state = ensureState(agent.session)
    const meter: TokenMeter | undefined = ctx.get('tokenMeter')
    if (meter !== undefined) {
      try {
        const measured = meter.measure(agent.session)
        if (typeof measured.totalTokens === 'number' && measured.totalTokens >= 0) {
          const effective = Math.max(measured.totalTokens, state.lastProviderInputTokens)
          state.liveContextTokens = effective
          if (state.initialContextTokens === 0) state.initialContextTokens = effective
        }
      } catch {
        // best-effort metering
      }
    } else if (state.lastProviderInputTokens > 0) {
      state.liveContextTokens = state.lastProviderInputTokens
      if (state.initialContextTokens === 0) state.initialContextTokens = state.lastProviderInputTokens
    }
    if (state.contextWindow === 0) {
      const header = agent.session.requestHeader()
      const llm: LlmRuntime | undefined = ctx.get('llm')
      if (header !== undefined && llm !== undefined && header.config.provider && header.config.model) {
        try {
          const info = await llm.resolveModelInfo(header.config.provider, header.config.model, signal ?? new AbortController().signal)
          if (typeof info.context?.contextWindow === 'number' && info.context.contextWindow > 0) {
            state.contextWindow = info.context.contextWindow
          }
        } catch {
          // ignore unresolvable fixture models
        }
      }
    }
  }

  const formatStatsLine = (state: SessionDisciplineState): string => {
    const now = Date.now()
    const elapsed = state.turnStartedAt > 0 ? `总耗时 ${formatDurationCompact(now - state.turnStartedAt)}` : '总耗时 <1s'
    const ttft = state.turnStartedAt > 0 && state.firstStepAt > 0
      ? `首步约 ${formatDurationCompact(state.firstStepAt - state.turnStartedAt)}`
      : '首步 <1s'
    const reuse = state.reusedCalls > 0 ? `，复用 ${state.reusedCalls} 次` : ''
    let line = `⏱ ${elapsed} ｜ ${ttft} ｜ 工具调用 ${state.turnCalls} 次（会话累计 ${state.sessionCalls}${reuse}）｜ 往返 ${state.toolSteps.size} 轮`
    if (state.liveContextTokens > 0 || state.spentInputTokens > 0) {
      const budget = config.disciplineTurnTokens.get()
      const budgetLabel = budget > 0 ? formatTokensZh(budget) : '不限'
      const ctxTokens = state.liveContextTokens || state.spentInputTokens
      line += ` ｜ 上下文 ${formatTokensZh(ctxTokens)} ｜ 本轮 ${formatTokensZh(state.spentInputTokens)}/${budgetLabel}`
    }
    return line
  }

  // 1. Session event accounting (exact turns, steps, tool calls, PTC dispatches, and real input token usage)
  ctx.on('session/event', (session, event: SessionEvent) => {
    if (!isPrimarySession(session)) return
    const state = ensureState(session)
    if (event.type === 'turn/start') {
      resetTurn(state, event.data.turn, Date.now())
      const meter: TokenMeter | undefined = ctx.get('tokenMeter')
      if (meter !== undefined) {
        try {
          const total = meter.measure(session).totalTokens
          if (typeof total === 'number' && total >= 0) {
            const effective = Math.max(total, state.lastProviderInputTokens)
            state.initialContextTokens = effective
            state.liveContextTokens = effective
          }
        } catch {
          // ignore
        }
      }
      return
    }
    if (event.type === 'working-directory/change' && event.data.cwd !== state.cwd) {
      state.cwd = event.data.cwd
      state.readEntries = new Map<string, ReadMemoryEntry>()
      return
    }
    if (event.type === 'compaction/end' || event.type === 'compaction/prune') {
      // Preserve sessionCalls & reviewed across compaction (1.11.0 contract), clear read cache & stale provider token baseline
      state.readEntries = new Map<string, ReadMemoryEntry>()
      state.lastProviderInputTokens = 0
      state.liveContextTokens = 0
      return
    }
    if (event.type === 'user/message' && event.data.source.kind === 'user') {
      state.readEntries = new Map<string, ReadMemoryEntry>()
      return
    }
    if (event.type === 'step/start') {
      if (state.turn !== event.data.turn) resetTurn(state, event.data.turn, Date.now())
      state.currentStep = event.data.step
      if (state.toolSteps.size === 3 && state.checkpoint3Step === undefined) {
        state.checkpoint3Step = event.data.step
      }
      const callLimit = config.disciplineCallLimit.get()
      const approxRoundAdvisory = callLimit > 0 ? Math.max(6, Math.min(25, Math.round(callLimit / 2))) : 25
      if (state.toolSteps.size >= approxRoundAdvisory) {
        state.advisoryRoundStep = event.data.step
      }
      const reviewAt = config.disciplineReviewAt.get()
      if (reviewAt > 0 && state.sessionCalls >= reviewAt && !state.reviewed) {
        state.advisoryReviewStep = event.data.step
      }
      return
    }
    if (event.type === 'tool/call') {
      if (state.turn !== event.data.turn) resetTurn(state, event.data.turn, Date.now())
      if (state.firstStepAt === 0) state.firstStepAt = Date.now()
      const callId = String(event.data.callId ?? '')
      const isNewToolStep = !state.toolSteps.has(event.data.step)
      state.toolSteps.add(event.data.step)
      if (callId === '' || !state.countedCalls.has(callId)) {
        if (callId !== '') state.countedCalls.add(callId)
        state.turnCalls += 1
        state.sessionCalls += 1
      }
      // Fallback token estimate per tool-bearing round before assistant/message usage arrives
      if (isNewToolStep && !state.meteredSteps.has(event.data.step) && state.liveContextTokens > 0) {
        state.spentInputTokens += state.liveContextTokens
        state.meteredSteps.add(event.data.step)
      }
      return
    }
    if (event.type === 'tool/ptc-dispatch') {
      if (state.firstStepAt === 0) state.firstStepAt = Date.now()
      state.turnCalls += 1
      state.sessionCalls += 1
      return
    }
    if (event.type === 'tool/result') {
      const meta = (event.data as { meta?: { toolDisciplineReadReuse?: unknown } }).meta
      if (typeof meta?.toolDisciplineReadReuse === 'string') {
        state.reusedCalls += 1
      }
      return
    }
    if (event.type === 'assistant/message' && event.data.turn === state.turn) {
      const inputTokens = event.data.usage?.inputTokens
      if (typeof inputTokens === 'number' && inputTokens > 0) {
        // Replace fallback step estimate with exact provider-reported input tokens when available
        const step = state.currentStep
        if (state.meteredSteps.has(step) && state.liveContextTokens > 0) {
          state.spentInputTokens = Math.max(0, state.spentInputTokens - state.liveContextTokens) + inputTokens
        } else {
          state.spentInputTokens += inputTokens
          state.meteredSteps.add(step)
        }
        state.lastProviderInputTokens = inputTokens
        state.liveContextTokens = inputTokens
      }
    }
  })

  // 2. System prompt section: concise 1.11.0 rules & optional reply-stats instruction
  ctx.systemPrompt.section({
    name: 'claude-loop:discipline-rules',
    order: 950,
    interpolate: false,
    text: ({ agent }) => {
      const mode = effectiveMode(agent)
      if (mode === 'off' || mode === 'observe') return ''
      const callLimit = config.disciplineCallLimit.get()
      const turnTokens = config.disciplineTurnTokens.get()
      const reviewAt = config.disciplineReviewAt.get()
      const sessionStop = config.disciplineSessionStop.get()
      const readMem = config.disciplineReadMemory.get()
      const replyStats = config.disciplineReplyStats.get()
      const ctxWarn = config.disciplineContextWarn.get()

      const lines: string[] = [
        '【全局工具与额度纪律 · Claude Loop】',
        '1. 先判后调：简单任务直接回答或执行；多步任务先给不超过 3 条的短计划再推进。调用前确认缺失的关键证据，能直接回答就不调用。',
        '2. 一次取够：把互不依赖的只读文件、检索与命令放在同一轮并行发出；有依赖或写后验证的操作按顺序执行。',
      ]
      if (readMem) {
        lines.push('   已读过且未变更的内容直接复用；收到同轮只读复用提示时沿用已有结果，确需刷新时原样重试一次。')
      }
      if (mode === 'guard') {
        const parts: string[] = []
        if (callLimit > 0) parts.push(`单轮最多 ${callLimit} 次工具调用`)
        if (turnTokens > 0) parts.push(`单轮累计输入预算 ${formatTokensZh(turnTokens)} token`)
        const capText = parts.length > 0 ? parts.join('，') + '（由系统护栏强制执行）。' : '按需精简往返轮数。'
        lines.push(`3. 额度护栏：${capText}每次往返都会重发完整上下文；收到预算拒绝后请立即停止调用工具并汇报已确认结论、剩余缺口与下一步，连续无视拒绝将直接终止本轮。`)
        if (reviewAt > 0 || sessionStop > 0) {
          const checkpoints = [
            reviewAt > 0 ? `累计 ${reviewAt} 次触发【路径复盘】` : '',
            sessionStop > 0 ? `${sessionStop} 次达到会话上限并给出交接摘要` : '',
          ].filter(Boolean).join('，')
          lines.push(`   会话检查点：${checkpoints}。`)
        }
      } else {
        const capHint = callLimit > 0 ? `单批建议不超过 ${callLimit} 次调用` : '合并同批独立只读调用'
        lines.push(`3. 节奏自检：${capHint}（软引导，不硬拦截）。同一问题连续两批无新证据时及时收敛汇报。`)
      }
      lines.push('4. 输出规范：先给结论后给依据（引用关键输出或 文件:行号）；未实际执行的检查明确写“未验证”。')
      if (replyStats) {
        lines.push(
          '5. 回复末尾运行统计：每条任务型回复末尾换行附上 `---` 与当前上下文提供的 `⏱ ...` 统计行（若有 `[工作纪律运行统计]` 则原样采用，可补 `｜ 思考约 Xs`；本轮未调用工具时简写 `⏱ 工具调用 0 次`；不为统计额外调用工具）。'
          + (ctxWarn > 0 ? `当统计行显示上下文达到 ${formatTokensZh(ctxWarn)} 及以上时，在统计行上方附一句提醒建议压缩上下文或新开会话。` : ''),
        )
      }
      return lines.join('\n')
    },
  })

  // 3. Per-step runtime context: high-context warning, session-exhausted notice, and live stats line
  ctx.systemPrompt.context({
    name: 'claude-loop:discipline-turn',
    order: 220,
    interpolate: false,
    text: ({ agent }) => {
      const mode = effectiveMode(agent)
      if (mode === 'off' || !isPrimaryAgent(agent)) return ''
      const state = sessions.get(String(agent.session.id))
      if (state === undefined) return ''

      const lines: string[] = []
      const ctxWarn = config.disciplineContextWarn.get()
      const sessionStop = config.disciplineSessionStop.get()
      const turnTokens = config.disciplineTurnTokens.get()
      const callLimit = config.disciplineCallLimit.get()
      const replyStats = config.disciplineReplyStats.get()

      // Opening step reminders (1.11.0 UserPromptSubmit additionalContext equivalent)
      if (mode !== 'observe' && state.toolSteps.size === 0) {
        if (mode === 'guard' && sessionStop > 0 && state.sessionCalls >= sessionStop) {
          lines.push(
            `【工作纪律】本会话工具调用已累计 ${state.sessionCalls} 次，达到上限 ${sessionStop}：本轮请勿调用工具（会被拒绝），直接用文字回答并给出交接摘要（目标、已完成、未完成、关键文件），后续请新开会话。`,
          )
        } else if (ctxWarn > 0 && state.liveContextTokens >= ctxWarn) {
          const winText = state.contextWindow > 0 ? `（窗口上限 ${formatTokensZh(state.contextWindow)}）` : ''
          let note = `【工作纪律】当前上下文约 ${formatTokensZh(state.liveContextTokens)} token${winText}，每次模型往返都会重发历史，成本主要集中在此。`
          if (mode === 'guard' && turnTokens > 0 && state.liveContextTokens > 0) {
            const estRounds = Math.max(1, Math.floor(turnTokens / state.liveContextTokens))
            note += `本轮预算约可支撑 ${estRounds} 轮往返${callLimit > 0 ? `、${callLimit} 次调用` : ''}。`
          }
          note += '请将互不依赖的只读调用在同一轮并行发出、避免重复读取；若任务较大，建议提醒用户先压缩上下文或新开会话。'
          lines.push(note)
        }
      }

      // Live stats & round checkpoints after at least one tool step
      if (state.toolSteps.size > 0) {
        if (replyStats || mode === 'observe') {
          lines.push(`[工作纪律运行统计]\n${formatStatsLine(state)}`)
        } else {
          const reuse = state.reusedCalls > 0 ? `（复用 ${state.reusedCalls} 次）` : ''
          lines.push(`[工作纪律本轮计数] ⏱ 工具 ${state.turnCalls} 次 / ${state.toolSteps.size} 轮${reuse}`)
        }
        if (mode !== 'observe' && state.checkpoint3Step !== undefined && state.checkpoint3Step === state.currentStep) {
          lines.push('已完成 3 轮工具调用：请先综合已有证据，仅补齐影响结论的关键缺口，并将剩余独立读取同批发出。')
        }
        if (mode === 'advisory' && state.advisoryRoundStep !== undefined && state.advisoryRoundStep === state.currentStep) {
          lines.push(`本轮已进行 ${state.toolSteps.size} 轮工具调用：继续前请自检当前步骤是否仍直接服务用户目标；若只是重复读取旧证据、无新增信息，请停止调用并汇报。`)
        }
        if (mode === 'advisory' && state.advisoryReviewStep !== undefined && state.advisoryReviewStep === state.currentStep) {
          state.reviewed = true
          lines.push(`本会话已累计 ${state.sessionCalls} 次工具调用：请在回复中简要附上【路径复盘 · 累计 ${state.sessionCalls} 次】，确认目标产物与更低成本路径。`)
        }
      }
      return lines.join('\n')
    },
  })

  // 4. Hard budget & session checkpoint guard (1.11.0 PreToolUse enforcement)
  ctx.tools.guard(exec => {
    const agent = exec.agent
    if (!isPrimaryAgent(agent) || exec.parent) return undefined
    if (effectiveMode(agent) !== 'guard') return undefined

    const state = ensureState(agent.session)
    const callId = String(exec.callId ?? '')
    if (callId !== '' && state.seenCalls.has(callId)) {
      const prior = state.seenCalls.get(callId)
      return prior === undefined ? undefined : guardDenial(prior)
    }

    if (state.terminateTurn) {
      const msg = '本轮因连续无视预算拒绝已终止，请勿继续调用工具，直接输出当前结论与下一步建议。'
      if (callId !== '') state.seenCalls.set(callId, msg)
      return guardDenial(msg)
    }

    const sessionStop = config.disciplineSessionStop.get()
    const callLimit = config.disciplineCallLimit.get()
    const turnTokens = config.disciplineTurnTokens.get()
    const minRounds = Math.max(1, config.disciplineMinRounds.get())
    const reviewAt = config.disciplineReviewAt.get()
    const stopAfter = config.disciplineStopAfter.get()

    if (state.firstStepAt === 0) state.firstStepAt = Date.now()
    const isNewToolStep = !state.toolSteps.has(state.currentStep)
    state.toolSteps.add(state.currentStep)
    if (callId === '' || !state.countedCalls.has(callId)) {
      if (callId !== '') state.countedCalls.add(callId)
      state.turnCalls += 1
      state.sessionCalls += 1
    }
    if (isNewToolStep && !state.meteredSteps.has(state.currentStep) && state.liveContextTokens > 0) {
      state.spentInputTokens += state.liveContextTokens
      state.meteredSteps.add(state.currentStep)
    }

    const nextSessionCalls = state.sessionCalls
    const nextTurnCalls = state.turnCalls
    const currentRound = state.toolSteps.size
    const projectedSpent = state.spentInputTokens

    let reason: string | undefined
    let isBudgetDenial = false

    if (sessionStop > 0 && nextSessionCalls > sessionStop) {
      isBudgetDenial = true
      reason = `本会话累计工具调用已达 ${nextSessionCalls} 次（上限 ${sessionStop} 次）。请停止调用工具，直接输出交接摘要（已完成、未完成、阻塞点与关键文件），后续任务请新开会话。`
    } else if (callLimit > 0 && nextTurnCalls > callLimit) {
      isBudgetDenial = true
      reason = `本轮工具调用已达 ${callLimit} 次上限。请停止调用并汇报：已确认的事实、仍缺失的信息与下一批执行清单。`
    } else if (turnTokens > 0 && state.liveContextTokens > 0 && currentRound >= minRounds && projectedSpent > turnTokens) {
      isBudgetDenial = true
      reason = `本轮累计输入已达约 ${formatTokensZh(projectedSpent)} token（当前上下文约 ${formatTokensZh(state.liveContextTokens)} × ${currentRound} 轮往返），超过单轮预算 ${formatTokensZh(turnTokens)}。请停止调用并汇报进展；上下文较大时建议先压缩上下文或新开会话再继续。`
    } else if (reviewAt > 0 && nextSessionCalls >= reviewAt && !state.reviewed) {
      state.reviewed = true
      reason = `本会话已累计 ${nextSessionCalls} 次工具调用，触发路径复盘。请暂停调用并输出【路径复盘 · 累计 ${nextSessionCalls} 次】：说明目标产物、当前路径是否仍服务该目标、剩余工作能否在 ${callLimit || 50} 次内完成及更低成本方案。`
    }

    if (reason !== undefined && isBudgetDenial) {
      // Parallel sibling calls inside the same model step do NOT count as ignoring a prior denial.
      if (state.lastDeniedStep !== state.currentStep) {
        state.stuckSteps += 1
        state.lastDeniedStep = state.currentStep
      }
      if (stopAfter > 0 && state.stuckSteps > stopAfter) {
        state.terminateTurn = true
        reason = `${reason} 已连续无视预算拒绝，本轮将由工作纪律直接终止。`
      }
    }

    if (callId !== '') {
      if (state.seenCalls.size >= 120) {
        const oldest = state.seenCalls.keys().next().value
        if (oldest !== undefined) state.seenCalls.delete(oldest)
      }
      state.seenCalls.set(callId, reason)
    }
    return reason === undefined ? undefined : guardDenial(reason)
  })

  // 5. Same-turn read/grep/glob memory with mtime+size freshness & error-digest marker compatibility
  ctx.on('tools/execute', async (exec, next) => {
    const agent = exec.agent
    if (exec.parent || !isPrimaryAgent(agent)) return next()
    const mode = effectiveMode(agent)
    if ((mode !== 'advisory' && mode !== 'guard') || !config.disciplineReadMemory.get()) return next()

    const state = ensureState(agent.session)
    if (exec.name === 'sticky_note') return next()
    const field = READ_RESULT_FIELDS.get(exec.name)
    const tool = exec.toolSet && field ? ctx.tools.executable(exec.name, agent, exec.toolSet) : undefined
    const propSchema = (tool?.output?.schema as { properties?: Record<string, { type?: string }> } | undefined)?.properties
    if (!tool || !field || propSchema?.[field]?.type !== 'array') {
      // Side-effecting or unknown tools invalidate cached read references immediately.
      state.readEntries = new Map<string, ReadMemoryEntry>()
      state.activeEffects += 1
      try {
        return await next()
      } finally {
        state.activeEffects = Math.max(0, state.activeEffects - 1)
      }
    }
    if (state.activeEffects > 0 || exec.signal.aborted) return next()

    const cwd = currentWorkingDir(agent)
    const key = buildCallKey(exec.name, exec.arguments)
    if (typeof cwd !== 'string' || key === undefined) return next()
    if (state.cwd !== undefined && state.cwd !== cwd) {
      state.readEntries = new Map<string, ReadMemoryEntry>()
    }
    state.cwd = cwd

    const fileStat = exec.name === 'read' ? statReadTarget(cwd, exec.arguments) : undefined
    if (exec.name === 'read' && fileStat === undefined) return next()

    const entries = state.readEntries
    const prior = entries.get(key)
    if (prior !== undefined) {
      const expired = prior.tool !== tool || prior.cwd !== cwd || performance.now() - prior.time >= READ_TTL_MS
      const fileChanged = exec.name === 'read' && fileStat !== undefined
        && (prior.size !== fileStat.size || Math.abs((prior.mtimeMs ?? 0) - fileStat.mtimeMs) >= 1)
      if (expired || fileChanged) {
        entries.delete(key)
      } else if (prior.reused) {
        return next()
      } else {
        prior.reused = true
        const excerpt = prior.preview ? `\n上次结果摘要：${prior.preview}` : ''
        const message = `本轮相同参数已有未变更的成功结果（${prior.callId}），这不是失败：请直接沿用该历史结果；确需重新读取时原样重试一次即放行。${excerpt}`
        return {
          isError: true,
          error: { message },
          content: [{ type: 'text', text: message }],
          meta: { toolDisciplineReadReuse: prior.callId },
        }
      }
    }

    pendingReads.set(exec, { state, entries, key, tool, cwd, field, ...(fileStat ? { fileStat } : {}) })
    return next()
  })

  ctx.on('tools/result', (exec, result) => {
    const record = pendingReads.get(exec)
    pendingReads.delete(exec)
    if (!record || result.isError || exec.signal.aborted) return
    const items = (result.value as Record<string, unknown> | undefined)?.[record.field]
    if (!Array.isArray(items)) return
    const { state, entries, key, tool, cwd, field, fileStat } = record
    if (state.readEntries !== entries || state.activeEffects > 0 || currentWorkingDir(exec.agent!) !== cwd || entries.has(key)) {
      return
    }
    if (entries.size >= MAX_READ_ENTRIES) {
      const first = entries.keys().next().value
      if (first !== undefined) entries.delete(first)
    }
    const preview = extractPreview(result.value, field)
    entries.set(key, {
      tool,
      cwd,
      callId: String(exec.callId).slice(0, 120),
      time: performance.now(),
      reused: false,
      ...(fileStat ? { mtimeMs: fileStat.mtimeMs, size: fileStat.size } : {}),
      ...(preview ? { preview } : {}),
    })
  })

  // 6. Register runtime skill when skills service is available and unoccupied
  ctx.inject(['skills'], child => {
    const skillsSvc = (child as unknown as {
      skills?: {
        register(entry: { name: string; description: string; source: 'runtime'; content: string }): unknown
      }
    }).skills
    if (!skillsSvc) return
    try {
      skillsSvc.register({
        name: 'tool-discipline',
        description: '全局工具调用、上下文额度纪律与本轮即时贴（1.12.0）：成批取证、只读复用、单轮 Token 预算、无视拒绝终止、执行游标与运行统计。',
        source: 'runtime',
        content: SKILL_MARKDOWN,
      })
    } catch {
      // Ignore if legacy standalone dsh-tool-discipline is still loaded in the same test/process
    }
  })

  return {
    async beforeStep(agent: Agent, turn: number, signal: AbortSignal): Promise<PreStepDecision | undefined> {
      const mode = effectiveMode(agent)
      if (mode === 'off') return undefined
      await measureContext(agent, signal)
      if (mode === 'guard') {
        const state = sessions.get(String(agent.session.id))
        if (state !== undefined && state.turn === turn && state.terminateTurn) {
          ctx.logger.info(`[claude-loop-alignment] discipline: terminating turn ${turn} after repeated budget denials`)
          return { kind: 'reject' }
        }
      }
      return undefined
    },
  }
}
