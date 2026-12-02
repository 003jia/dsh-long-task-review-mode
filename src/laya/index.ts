/** One local Laya MCP connection shared by model tools and task evaluation. */
import { collectSignals } from './signal-call.ts'
import { Service, type Context, type Volatile } from '@deepseek-ai/cordis'
import schema from '@deepseek-ai/schemastery'
import { homedir } from 'node:os'
import { join, isAbsolute } from 'node:path'
import { access } from 'node:fs/promises'
import { constants } from 'node:fs'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import { createMcpToolDefinition } from '@deepseek-ai/dsh-mcp-client'
import { scrubbedParentEnv } from '@deepseek-ai/dsh-subprocess'
import { z } from 'zod'
import type {} from '@deepseek-ai/dsh-settings'
import type {} from '@deepseek-ai/dsh-typert-registry'
import type {} from '@deepseek-ai/dsh-tools'
import type { LayaRequest, LayaRequestId, LayaSettings, LayaView, LayaResult, LayaTool, LayaCompletionRequest, LayaCompletionScore } from './types.ts'
export type { LayaCompletionRequest,
  LayaTaskItem, LayaTaskAssessment, LayaGap,
  LayaCompletionScore,
  LayaCompletionReview,
  LayaCompletionEvaluator,
  LayaCompletionHistory } from './types.ts'
import {layaCompletionQuestions} from '../reviewer-rubric.ts'
import {COMPLETION_HEAD_TOKENS, readCriterionResults} from './criterion-results.ts'
import {packCompletionState} from './budget.ts'
import { PACKAGE, remoteContribution, requestSchema, settingsSchema } from './wire.ts'

/** The profile stores this object atomically; saves explicitly reconcile the connection. */
export interface Config {
  /** Executable, device, preload, cache and call-budget controls. */
  preferences: Volatile<LayaSettings>
  /** Initialization deadline, including discovery and the first status request. */
  startupTimeoutMs: number
  /** Complete original JSON response budget for the settings page. */
  maxResponseCharacters: number
  /** UTF-8 state budget stays below the checkpoint's token ceiling; larger inputs are refused. */
  completionEvidenceFloorBytes: number
  signalTimeoutMs: number
  completionInputBytes: number
  /** Answering budget for the locally installed 8192-position ModernBERT checkpoints. */
  completionMaxTokens: number
}
/** Loader identity; settings writes target the bundle's ui-laya row. */
export const name = 'client-ui-laya'
/** Host registry is available before mounting the controller. */
export const inject = ['typert']
/** Local model defaults do not require a wrapper or a model download. */
export const Config = schema.object({
  preferences: schema.object({
    enabled: schema.boolean().default(false), launcher: schema.string().default(join(homedir(), 'laya-mcp/.venv/bin/laya-mcp-server')),
    device: schema.union(['auto', 'cpu', 'mps', 'cuda']).default('auto'),
    models: schema.array(String).default(['english', 'multilingual']), preload: schema.boolean().default(true),
    offline: schema.boolean().default(true), timeoutMs: schema.number().step(1).min(1000).max(3600000).default(600000),
  }).volatile(),
  startupTimeoutMs: schema.number().step(1).min(1000).max(3600000).default(120000),
  maxResponseCharacters: schema.number().step(1).min(1024).max(1048576).default(262144),
  completionEvidenceFloorBytes: schema.number().min(0).max(1000).step(1).default(0),
  signalTimeoutMs: schema.number().min(1000).max(600000).step(1).default(30000),
  completionInputBytes: schema.number().step(1).min(512).max(7000).default(6000),
  completionMaxTokens: schema.number().step(1).min(2048).max(8192).default(8192),
})

interface Connection {
  client: Client
  lifetime: AbortController
  unregister: (() => void)[]
  tools: LayaTool[]
}
const statusFields = z.looseObject({
  device: z.string().optional(), loaded: z.array(z.string()).nullish(),
  device_is_preference: z.boolean().optional(),
  package_versions: z.looseObject({ laya: z.string().nullable().optional() }).optional(),
})
const responseFields = z.looseObject({
  device: z.string().optional(), routing: z.looseObject({ model: z.string().optional() }).optional(),
  model: z.string().optional(), answers: z.record(z.string(), z.looseObject({
    choice: z.string().optional(), confidence: z.number().min(0).max(1).optional(),
    low_confidence: z.boolean().optional(),
  })).optional(),
})

/** Owns the only child process, registered tools, configuration writes, and manual requests. */
class LayaController extends TypertRemoteService {
  static inject = ['settings', 'tools']
  private connection: Connection | undefined
  private phase: LayaView['phase'] = 'disabled'
  private error: string | null = null
  private statusJson: string | null = null
  private actualDevice: string | null = null
  private loadedModels: string[] = []
  private version: string | null = null
  private writes: Promise<unknown> = Promise.resolve()
  private stopped = false
  private manual = new Map<LayaRequestId, AbortController>()
  constructor(ctx: Context, private config: Config) { super(ctx, 'layaController', { namespace: 'laya' }) }

  async* [Service.init](): AsyncGenerator<() => Promise<void>, void, void> {
    yield async () => {
      this.stopped = true
      for (const request of this.manual.values()) request.abort()
      this.connection?.lifetime.abort()
      await this.close()
      await this.writes
    }
    await this.reconcile()
  }

  /** @returns current preferences, actual status and tools from this controller's connection. */
  @Remote
  status(): LayaView {
    return { settings: settingsSchema.parse(this.config.preferences.get()), phase: this.phase, error: this.error,
      actualDevice: this.actualDevice, loadedModels: [...this.loadedModels], version: this.version,
      statusJson: this.statusJson, tools: this.connection?.tools ?? [],
      completionReviews: this.ctx.get('claudeCompletionReviews')?.list() ?? [] }
  }

  /**
   * Estimate task completion through the shared MCP connection.
   * @param request - requirement, completion candidate and selected execution receipts.
   * @param signal - turn cancellation.
   * @returns completion scores, distinct from reported confidence.
   */
  async evaluateCompletion(request: LayaCompletionRequest, signal: AbortSignal): Promise<LayaCompletionScore> {
    const current = this.requireConnection()
    // The requirement is the contract and is never truncated. The candidate may be shortened
    // with an explicit marker; evidence keeps its priority order and later entries are dropped
    // rather than redistributed evenly. Field order is load-bearing and lives in budget.ts.
    const budget = Math.min(this.config.completionInputBytes, this.config.completionMaxTokens - 1024)
    const packed = packCompletionState(request, budget, this.config.completionEvidenceFloorBytes)
    // Opinion items are judged on content quality: execution receipts are neither expected nor
    // scored, so the evidence anchors describe argument substantiation instead of receipts.
    const { questions, diagnostics } = layaCompletionQuestions(request, this.config.maxResponseCharacters)
    const started = Date.now()
    const json = await this.call(current, 'laya_predict', { state: packed.state, questions,
      max_len: this.config.completionMaxTokens, head_max_len: COMPLETION_HEAD_TOKENS,
    }, AbortSignal.any([signal, current.lifetime.signal]), this.config.preferences.get().timeoutMs)
    signal.throwIfAborted()
    if (this.connection !== current) throw new Error('Laya connection changed during completion review.')
    const answer = z.object({ type: z.literal('score'), score: z.number().min(0).max(4), confidence: z.number().min(0).max(1).optional() })
    const result = z.looseObject({ answers: z.looseObject({ completion: answer, coverage: answer, constraints: answer, evidence: answer,
      critical: z.object({ type: z.literal('choice'), choice: z.enum(['unsupported', 'satisfied']) }),
      gap: z.object({ type: z.literal('choice'), choice: z.enum(['missing', 'partial', 'evidence', 'constraints', 'defect', 'none']) }) }),
      routing: z.looseObject({ model: z.string().optional() }).optional(), device: z.string().optional(),
    }).parse(JSON.parse(json))
    const elapsedMs = Date.now() - started
    let signals: LayaCompletionScore['signals']
    let signalElapsedMs: number | undefined
    if (request.signals) {
      const began = Date.now()
      const deadline = AbortSignal.any([signal, current.lifetime.signal, AbortSignal.timeout(this.config.signalTimeoutMs)])
      signals = await collectSignals(request.signals, request.taskType ?? 'execution', async questions => {
        const reply = await this.call(current, 'laya_predict', {state: packed.state, questions,
          max_len: this.config.completionMaxTokens, head_max_len: 512}, deadline, this.config.signalTimeoutMs)
        return JSON.parse(reply).answers
      }, message => this.ctx.logger.warn(message), request.excludedSignals)
      signal.throwIfAborted()
      if (request.signals==='gate' && this.connection !== current) throw new Error('Laya connection changed during signal collection.')
      signalElapsedMs = Date.now() - began
    }
    const levels = 4
    return { rate: result.answers.completion.score / levels,
      ...(diagnostics.entries.length ? { criterionResults: readCriterionResults(diagnostics, result.answers, packed, request.evidence, request.criterionEvidence) } : {}),
      dimensions: (['coverage', 'constraints', 'evidence'] as const).map(name => ({ name, rate: result.answers[name].score / levels })),
      confidence: result.answers.completion.confidence ?? null, model: result.routing?.model ?? null,
      device: result.device ?? null, elapsedMs, ...(signalElapsedMs === undefined ? {} : {signals, signalElapsedMs}), json, gap: result.answers.gap.choice,
      criticalSatisfied: result.answers.critical.choice === 'satisfied',
      inputBytes: packed.inputBytes, evidenceTotal: packed.evidenceTotal, evidenceIncluded: packed.evidenceIncluded,
      evidenceDropped: packed.evidenceDropped, evidenceExcerpted: packed.evidenceExcerpted }
  }

  /** @param request - validated non-secret settings. @returns persisted preferences and actual connection outcome. */
  @Remote
  async save(request: Partial<LayaSettings>): Promise<LayaView> {
    return this.enqueue(async () => {
      const settings = settingsSchema.parse({ ...this.config.preferences.get(), ...request })
      if (!isAbsolute(settings.launcher)) throw new Error('The Laya executable must use an absolute path.')
      if (settings.enabled) await access(settings.launcher, constants.X_OK)
      await this.ctx.settings.update('long-task', { laya: { preferences: settings } })
      await this.reconcile()
      return this.status()
    })
  }

  /** @returns the result of replacing the current connection using saved preferences. */
  @Remote
  reconnect(): Promise<LayaView> {
    return this.enqueue(async () => { await this.reconcile(); return this.status() })
  }

  /** @returns current model status read from the connected server. */
  @Remote
  async refresh(): Promise<LayaView> {
    const current = this.requireConnection()
    await this.readStatus(current, this.config.preferences.get().timeoutMs)
    return this.status()
  }

  /** @param request - a bounded classification or routing request. @returns the original JSON and a display summary. */
  @Remote
  async run(request: LayaRequest): Promise<LayaResult> {
    const value = requestSchema.parse(request)
    if (this.manual.size !== 0) throw new Error('A manual Laya request is already running.')
    const current = this.requireConnection()
    const abort = new AbortController()
    this.manual.set(value.id, abort)
    const tool = value.mode === 'model-route' ? 'laya_route' : 'laya_predict'
    const question = value.mode === 'task-route' ? 'route' : 'category'
    const started = Date.now()
    try {
      const json = await this.call(current, tool, {
        state: { message: value.text }, questions: { [question]: { type: 'choice', instructions: value.instructions,
          criteria: Object.fromEntries(value.candidates.map(item => [item.name, item.description])) } },
        ...(value.lang === 'auto' ? {} : { lang: value.lang }),
      }, AbortSignal.any([abort.signal, current.lifetime.signal]), this.config.preferences.get().timeoutMs)
      if (abort.signal.aborted || this.connection !== current) throw new Error('Laya request was cancelled.')
      const parsed = responseFields.parse(JSON.parse(json))
      const answer = parsed.answers?.[question]
      return { id: value.id, tool, elapsedMs: Date.now() - started, selected: answer?.choice ?? null,
        confidence: answer?.confidence ?? null, lowConfidence: answer?.low_confidence ?? false,
        model: parsed.routing?.model ?? parsed.model ?? null, device: parsed.device ?? null, json }
    } finally { this.manual.delete(value.id) }
  }

  /** @param request - identity of the request to cancel. @returns whether that request was still active. */
  @Remote
  cancel(request: { id: LayaRequestId }): { cancelled: boolean } {
    const active = this.manual.get(request.id)
    active?.abort()
    return { cancelled: active !== undefined }
  }

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const next = this.writes.then(async () => {
      if (this.stopped) throw new Error('Laya plugin is stopping.')
      return operation()
    })
    this.writes = next.then(() => undefined, () => undefined)
    return next
  }
  private requireConnection(): Connection {
    if (this.connection === undefined || this.phase !== 'ready') throw new Error('Laya is not connected. Enable it or reconnect first.')
    return this.connection
  }
  private async close(): Promise<void> {
    const previous = this.connection
    this.connection = undefined
    if (previous === undefined) return
    previous.lifetime.abort()
    for (const unregister of previous.unregister) unregister()
    await previous.client.close()
  }
  private async reconcile(): Promise<void> {
    await this.close()
    this.error = null; this.statusJson = null; this.actualDevice = null; this.loadedModels = []; this.version = null
    const settings = settingsSchema.parse(this.config.preferences.get())
    if (!settings.enabled || this.stopped) { this.phase = 'disabled'; return }
    this.phase = 'connecting'
    const client = new Client({ name: 'dsh-laya-plugin', version: '0.2.0-rc.2' }, {
      capabilities: {}, versionNegotiation: { mode: 'auto' },
    })
    const current: Connection = { client, lifetime: new AbortController(), unregister: [], tools: [] }
    this.connection = current
    client.onclose = () => {
      if (this.connection !== current || this.stopped) return
      current.lifetime.abort()
      for (const unregister of current.unregister.splice(0)) unregister()
      current.tools = []
      this.phase = 'failed'; this.error = 'The local Laya MCP server disconnected. Reconnect to retry.'
    }
    client.onerror = (error) => { this.ctx.logger.warn(`Laya MCP: ${error.message.slice(0, 1000)}`) }
    try {
      if (!isAbsolute(settings.launcher)) throw new Error('The Laya executable must use an absolute path.')
      await access(settings.launcher, constants.X_OK)
      const transport = new StdioClientTransport({ command: settings.launcher, args: [],
        env: { ...scrubbedParentEnv(), HF_HUB_OFFLINE: settings.offline ? '1' : '0',
          TRANSFORMERS_OFFLINE: settings.offline ? '1' : '0', LAYA_DEVICE: settings.device === 'auto' ? '' : settings.device,
          LAYA_MODELS: settings.models.join(','), LAYA_PRELOAD: settings.preload ? '1' : '0',
          TOKENIZERS_PARALLELISM: 'false', PYTHONDONTWRITEBYTECODE: '1' },
      })
      const signal = AbortSignal.any([current.lifetime.signal, AbortSignal.timeout(this.config.startupTimeoutMs)])
      await client.connect(transport, { signal, timeout: this.config.startupTimeoutMs })
      const listed = await client.listTools(undefined, { signal, timeout: this.config.startupTimeoutMs })
      if (!['laya_status', 'laya_predict', 'laya_route'].every(name => listed.tools.some(tool => tool.name === name))) {
        throw new Error('The executable did not provide the required Laya MCP tools.')
      }
      for (const tool of listed.tools) {
        if (!tool.name.startsWith('laya_')) continue
        const definition = createMcpToolDefinition(this.ctx, {
          name: `mcp__m-laya__${tool.name}`, rawName: tool.name, description: tool.description ?? '',
          inputSchema: tool.inputSchema, outputSchema: tool.outputSchema,
          taskRequired: tool.execution?.taskSupport === 'required',
          call: (args, exec) => client.callTool({ name: tool.name, arguments: args }, {
            signal: AbortSignal.any([exec.signal, current.lifetime.signal]), timeout: settings.timeoutMs, toolDefinition: tool,
          }),
        })
        // Advanced Remote debugging retains the tools without exposing grading tools to the model.
        void definition
        current.tools.push({ name: definition.name, description: tool.description ?? '', schema: JSON.stringify(tool.inputSchema, null, 2) })
      }
      await this.readStatus(current, settings.timeoutMs, signal)
      signal.throwIfAborted()
      if (current.lifetime.signal.aborted || this.connection !== current) throw new Error('Laya connection was cancelled.')
      this.phase = 'ready'
    } catch (error) {
      this.error = error instanceof Error ? error.message.slice(0, 2000) : 'Laya MCP connection failed.'
      this.phase = 'failed'
      await this.close()
    }
  }
  private async readStatus(current: Connection, timeout: number, signal = current.lifetime.signal): Promise<void> {
    const json = await this.call(current, 'laya_status', {}, signal, timeout)
    const fields = statusFields.parse(JSON.parse(json))
    if (this.connection !== current || signal.aborted) return
    this.statusJson = json; this.actualDevice = fields.device_is_preference === false ? fields.device ?? null : null
    this.loadedModels = fields.loaded ?? []; this.version = fields.package_versions?.laya ?? null
  }
  private async call(
    current: Connection, name: string, args: Record<string, unknown>, signal: AbortSignal, timeout: number,
  ): Promise<string> {
    const result = await current.client.callTool({ name, arguments: args }, { signal, timeout })
    const text = result.content.filter(block => block.type === 'text').map(block => block.text).join('\n')
    if (text.length > this.config.maxResponseCharacters) throw new Error('Laya response exceeds the configured preview limit.')
    if (result.isError === true) throw new Error(text || 'Laya returned an MCP tool error.')
    const json = JSON.stringify(JSON.parse(text), null, 2)
    if (json.length > this.config.maxResponseCharacters) throw new Error('Laya response exceeds the configured preview limit.')
    return json
  }
}

/** @param ctx - plugin scope owning the Remote registration and controller lifetime. @param config - validated deployment settings. */
export function apply(ctx: Context, config: Config): void {
  ctx.effect(() => ctx.typert.register({ package: PACKAGE, face: 'host', schemas: [],
    model: { services: [], events: [], objects: [] }, invocations: remoteContribution.descriptors }), 'Laya Remote')
  ctx.plugin(LayaController, config)
}
