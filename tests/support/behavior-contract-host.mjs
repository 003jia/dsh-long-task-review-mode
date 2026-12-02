/** Installed DSH Loader, session records and tool executor. The inference score is fixed. */
import { randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { formalRequire, nativeExecutorPackages } from '../formal-imports.mjs'

const plugin = async name => {
  const module = await import(formalRequire.resolve('@deepseek-ai/' + name))
  return module.default ?? module
}
const { Context } = await import(formalRequire.resolve('@deepseek-ai/cordis'))
const { mountRootInclude, readProfilePatches } = await import(formalRequire.resolve('@deepseek-ai/dsh-app-boot'))
const { LlmAdapter, ToolCallId, createUserMessage } = await import(formalRequire.resolve('@deepseek-ai/dsh-llm'))
const { appendPluginRecord } = await import(formalRequire.resolve('@deepseek-ai/dsh-session'))
const { defineTool } = await import(formalRequire.resolve('@deepseek-ai/dsh-tools'))

class OfflineModel extends LlmAdapter {
  async resolveModel(provider, id) { return { provider, id, name: id, inputModalities: ['text'] } }
  async *stream() { throw Error('This fixture drives native tool calls directly') }
}

export async function behaviorHost(allowedFiles = ['acceptance/points.test.mjs', 'acceptance/duration.test.mjs'], options = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'dsh-behavior-contract-')))
  const ctx = new Context()
  const handles = []
  const reviews = []
  const approvals = []
  const handlesBySession = new Map()
  const close = async () => {
    for (const handle of handles.reverse()) await handle.dispose()
    await ctx.fiber.dispose()
    rmSync(root, { recursive: true, force: true })
  }
  try {
    const home = join(root, 'home')
    mkdirSync(home)
    options.seed?.(join(root,'sessions'))
    ctx.baseUrl = pathToFileURL(root + '/').href
    ctx.provide('profileContext', { home, dir: root, name: 'fixture', cwd: root, patchPath: join(root, 'cordis.patch.yml'),
      installAnchor: join(root, 'package.json'), startedBundles: [], overlays: [], overlayPaths: [] })
    await ctx.plugin(await plugin('cordis-plugin-loader')).await()
    ctx.loader.builtins.group = await plugin('cordis-plugin-group')
    ctx.loader.builtins.include = await plugin('cordis-plugin-include')
    const rows = ['dsh-llm', 'dsh-session', 'dsh-session-projection', 'dsh-system-prompt', 'dsh-tools',
      ...nativeExecutorPackages, 'dsh-agent', 'dsh-agent-loop', 'dsh-typert-registry', 'dsh-api-remote-access',
      'dsh-api-gateway', 'dsh-config-editor', 'dsh-settings'].map((name, i) => ({
      id: 'core-' + i, name: '@deepseek-ai/' + name, ...(name === 'dsh-agent-loop' ? { config: { agents: [] } } : {}),
    }))
    rows.push(
      { id: 'subprocess', name: '@deepseek-ai/dsh-subprocess-local' },
      { id: 'shell', name: '@deepseek-ai/dsh-bash-local', config: { cwd: root } },
      { id: 'approval', name: '@deepseek-ai/dsh-user-approval', config: { policy: 'ask' } },
      { id: 'credentials', name: '@deepseek-ai/dsh-credentials-local', config: { dshHome: home, watch: false } },
      { id: 'persistence', name: '@deepseek-ai/dsh-session-persistence-jsonl', config: { root: join(root, 'sessions'), compression: 'none' } },
      { id: 'fs', name: '@deepseek-ai/dsh-fs-local', config: { cwd: root } },
      { id: 'long-task', name: process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname, '../../lib/index.js'), config: {
        reviewerRole: 'gate', hostDetectors: 'off', loop: { maxToolTurns: 0 },
        ...(options.real ? {laya:{preferences:{enabled:true,launcher:join(homedir(),'laya-mcp/.venv/bin/laya-mcp-server'),
          device:'mps',models:['multilingual','english'],preload:false,offline:true,timeoutMs:120000}}} : {}),
        ...options.config,
      } },
    )
    const bundle = join(root, 'node_modules/@fixture/runtime')
    mkdirSync(bundle, { recursive: true })
    writeFileSync(join(bundle, 'package.json'), JSON.stringify({ name: '@fixture/runtime', version: '1.0.0', dsh: { bundle: { patch: './cordis.patch.yml' } } }))
    writeFileSync(join(bundle, 'cordis.patch.yml'), JSON.stringify([{ insert: rows }]))
    writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies: { '@fixture/runtime': '1.0.0' }, dsh: { profile: { bundles: ['@fixture/runtime'] } } }))
    writeFileSync(join(root, 'cordis.patch.yml'), '[]')
    writeFileSync(join(root, 'cordis.yml'), '[]')
    await mountRootInclude(ctx, join(root, 'cordis.yml'), readProfilePatches('dsh', ctx.profileContext))
    await ctx.loader.await()
    if (!ctx.get('shell') || !ctx.get('approval')) throw Error('Installed DSH shell and approval plugins are required')
    const allowedReasons = new Set(allowedFiles.map(file =>
      "Long-task plan check: node --test --test-reporter=tap -- './" + file + "'"))
    ctx.on('approval/request', req => {
      const allowed = req.toolName === 'bash' && allowedReasons.has(req.reason)
      approvals.push({ reason: req.reason, allowed })
      return allowed ? 'allowed-once' : 'denied'
    })
    ctx.llm.registerAdapter(['fixture'], new OfflineModel())
    const realReviewer = options.real ? ctx.layaController.evaluateCompletion.bind(ctx.layaController) : null
    if (options.real) {
      for (let i=0; ctx.layaController.status().phase==='connecting' && i<300; i++) {
        await new Promise(done=>setTimeout(done,200))
      }
      if (ctx.layaController.status().phase!=='ready') throw Error('Local Laya is unavailable: '+ctx.layaController.status().error)
    } else {
      const readiness = ctx.layaController.status()
      ctx.layaController.status = () => ({ ...readiness, settings: { ...readiness.settings, enabled: true },
      phase: 'ready', loadedModels: ['scripted-99'], actualDevice: 'cpu' })
    }
    ctx.layaController.evaluateCompletion = async (req, signal) => {
      reviews.push(req)
      const rate = options.score?.(req)
      if (rate === undefined && realReviewer) return realReviewer(req,signal)
      return { rate: rate ?? 0.99, confidence: 0.99, criticalSatisfied: true, gap: 'none',
        dimensions: ['coverage', 'constraints', 'evidence'].map(name => ({ name, rate: 0.99 })),
        model: 'scripted', device: null, elapsedMs: 1, json: '{}' }
    }
    ctx.tools.register(defineTool({ name: 'run_public_suite', description: 'Run the original user-visible test suite.',
      parameters: {command:{type:'string'}}, output: { schema: { type: 'string' }, render: (_a, v) => [{ type: 'text', text: v }] },
      execute: (_args, context) => handlesBySession.get(context.agent.id)(),
    }))
    async function start(id, directory, userText, publicSuite) {
      const owner = await ctx.agents.create({ sessionId: id, meta: { cwd: directory }, agentOptions: { provider: 'fixture', model: 'offline' } })
      handles.push(owner)
      const agent = owner.agent
      handlesBySession.set(agent.id, publicSuite)
      void agent.runMaintenance(signal => new Promise(done => signal.addEventListener('abort', done, { once: true })))
      await ctx.longTasks.request({ op: 'long', sessionId: agent.id })
      agent.session.append('turn/start', { turn: 1 })
      agent.session.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: userText }] }), { surfaceOp: 'append' })
      return agent
    }
    async function tool(agent, name, args = {}) {
      const id = ToolCallId(randomUUID())
      const call = { type: 'tool-call', id, name, arguments: JSON.stringify(args) }
      const session = agent.session
      const step = { turn: 1, step: 0 }
      session.append('step/start', step)
      session.append('assistant/message', { ...step, interrupted: false, stream: [], message: { role: 'assistant',
        source: { kind: 'model', provider: 'fixture', model: 'offline' }, content: [call] } }, { surfaceOp: 'append' })
      session.append('tool/call', { ...step, callId: id, name, arguments: call.arguments })
      const signal = AbortSignal.timeout(15000)
      let result
      if (nativeExecutorPackages.length) {
        const toolSet = await ctx.tools.resolve({ agent, modelSelection: { provider: 'fixture', model: 'offline' }, signal })
        try { result = (await ctx.tools.execute({ agent, toolSet, signal, calls: [call] })).results[0].result } finally { toolSet.dispose() }
      } else {
        result = await ctx.tools.execute({ name, arguments: args, agent, callId: id, signal })
      }
      const entry = session.append('tool/result', { ...step, message: { id: randomUUID(), role: 'tool', source: { kind: 'tool', callId: id },
        toolCallId: id, content: result.content, isError: result.isError }, ...(result.error ? { error: result.error } : {}) }, { surfaceOp: 'append' })
      session.append('step/end', step)
      return { error: result.isError, seq: String(entry.seq), text: result.content.filter(part => part.type === 'text').map(part => part.text).join('\n') }
    }
    const state = agent => ctx.longTasks.state(agent.session)
    function loadLegacyRecord(agent) {
      const record = { ...state(agent), jobId: 'legacy-record-' + agent.id }
      for (const key of ['behaviorContractVersion','reviewerRole','hostDetectors','testGuardVersion','baselineTree','baselineUntracked','baselineComplete']) delete record[key]
      appendPluginRecord(agent.session, 'plugin:long-task/state', record)
    }
    async function finalize(agent, summary = 'The requested changes are implemented and the original tests pass.') {
      agent.session.append('assistant/message', { turn: 1, step: 0, interrupted: false, stream: [], message: { role: 'assistant',
        source: { kind: 'model', provider: 'fixture', model: 'offline' }, content: [{ type: 'text', text: summary }] } }, { surfaceOp: 'append' })
      return ctx.claudeCompletionReviews.assess(agent, 1, AbortSignal.timeout(15000))
    }
    return { root, ctx, start, tool, state, loadLegacyRecord, finalize, reviews, approvals, close }
  } catch (error) {
    await close()
    throw error
  }
}
