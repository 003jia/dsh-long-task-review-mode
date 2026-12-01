/**
 * Real DSH Loader integration test for Claude Loop global tool & context discipline (1.11.0 port):
 * - Default hard guard rules, reply-stats prompt & runtime `tool-discipline` skill registration
 * - Same-turn read/grep/glob memory with mtime+size validation and `toolDisciplineReadReuse` metadata
 * - Per-turn call ceiling, parallel-sibling exemption, and repeated-denial turn termination (`kind: 'reject'`)
 * - High-context warning injection, real input-token budget checkpoint, and live runtime stats formatting
 * - Active long-task session auto-softening (defers hard guard to durable JobBudget) and live mode switching
 */
import { formalRequire, nativeExecutorPackages } from './formal-imports.mjs'
import assert from 'node:assert/strict'
import { mkdtempSync, realpathSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { defineTool } = await import(formalRequire.resolve('@deepseek-ai/dsh-tools'))
const { Context } = await import(formalRequire.resolve('@deepseek-ai/cordis'))
const { mountRootInclude, readProfilePatches } = await import(formalRequire.resolve('@deepseek-ai/dsh-app-boot'))
const { LlmAdapter, ToolCallId, createUserMessage } = await import(formalRequire.resolve('@deepseek-ai/dsh-llm'))
const load = async name => {
  const m = await import(formalRequire.resolve('@deepseek-ai/' + name))
  return m.default ?? m.FileSettingsProvider ?? m
}

const root = realpathSync(mkdtempSync(join(tmpdir(), 'dsh-loop-discipline-')))
const ctx = new Context()
ctx.baseUrl = pathToFileURL(root + '/').href
mkdirSync(join(root, 'home'))
ctx.provide('profileContext', {
  home: join(root, 'home'),
  dir: root,
  name: 'fixture',
  patchPath: join(root, 'cordis.patch.yml'),
  installAnchor: join(root, 'package.json'),
  cwd: root,
  startedBundles: [],
  overlays: [],
  overlayPaths: [],
})

const handles = []
const checks = []
const admitted = []
let script = []
let requests = []
let mockUsage = undefined

const call = (id, name, args) => ({ type: 'tool-call', id: ToolCallId('call-' + id), name, arguments: JSON.stringify(args) })
const text = value => ({ type: 'text', text: value })

class ScriptedAdapter extends LlmAdapter {
  async resolveModel(provider, id) {
    return { provider, id, name: id, inputModalities: ['text'], context: { contextWindow: 256000 } }
  }
  async *stream(request) {
    const frame = script[requests.length]
    requests.push(request)
    assert.ok(frame, `Unexpected extra model request #${requests.length}`)
    for (const [index, block] of frame.entries()) {
      yield { type: 'block-start', index, blockType: block.type }
      if (block.type === 'tool-call') {
        yield { type: 'tool-call-delta', index, id: block.id, name: block.name, argumentsDelta: block.arguments }
      } else {
        yield { type: 'text-delta', index, text: block.text }
      }
      yield { type: 'block-end', index, block }
    }
    if (mockUsage) {
      yield { type: 'usage', usage: mockUsage }
    }
    yield {
      type: 'finish',
      reason: { kind: frame.some(b => b.type === 'tool-call') ? 'tool-calls' : 'stop' },
    }
  }
}

async function runTurn(agent, promptText, frames) {
  script = frames
  requests = []
  const ended = new Promise((yes, no) => {
    const timer = setTimeout(() => { off(); no(Error('Turn timed out')) }, 8000)
    const off = ctx.on('session/event', (session, event) => {
      if (session.id !== agent.id || event.type !== 'turn/end') return
      clearTimeout(timer); off(); yes(event.data.reason)
    })
  })
  agent.followup(createUserMessage({ source: { kind: 'user' }, content: [text(promptText)] }))
  const reason = await ended
  await agent.whenIdle()
  return reason
}

try {
  await ctx.plugin(await load('cordis-plugin-loader')).await()
  ctx.loader.builtins.group = await load('cordis-plugin-group')
  ctx.loader.builtins.include = await load('cordis-plugin-include')

  const rows = [
    'dsh-llm', 'dsh-session', 'dsh-session-projection', 'dsh-system-prompt',
    'dsh-tools', ...nativeExecutorPackages, 'dsh-agent', 'dsh-agent-loop',
    'dsh-skill', 'dsh-typert-registry', 'dsh-api-remote-access', 'dsh-api-gateway',
  ].map((name, i) => ({
    id: 'core-' + i,
    name: '@deepseek-ai/' + name,
    ...(name === 'dsh-agent-loop' ? { config: { agents: [] } } : {}),
  }))

  rows.push(
    { id: 'credentials', name: '@deepseek-ai/dsh-credentials-local', config: { dshHome: join(root, 'home'), watch: false } },
    { id: 'editor', name: '@deepseek-ai/dsh-config-editor' },
    { id: 'settings', name: '@deepseek-ai/dsh-settings' },
    { id: 'persistence', name: '@deepseek-ai/dsh-session-persistence-jsonl', config: { root: join(root, 'sessions'), compression: 'none' } },
    { id: 'fs', name: '@deepseek-ai/dsh-fs-local', config: { cwd: root } },
    { id: 'working-directory', name: '@deepseek-ai/dsh-working-directory', config: { defaultDirectory: root } },
    { id: 'tool-fs', name: '@deepseek-ai/dsh-tool-fs' },
    { id: 'subprocess', name: '@deepseek-ai/dsh-subprocess-local' },
    { id: 'tool-fs-search', name: '@deepseek-ai/dsh-tool-fs-search', config: { sampleOverCapGlobResults: false } },
    { id: 'meter', name: '@deepseek-ai/dsh-token-meter' },
    {
      id: 'long-task',
      name: process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname, '../lib/index.js'),
      config: { loop: { maxToolTurns: 0 } },
    },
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

  await new Promise((done, fail) => {
    const timer = setTimeout(() => fail(Error('Long task services not ready')), 5000)
    ctx.inject(['longTasks', 'claudeCompletionReviews'], () => { clearTimeout(timer); done() })
  })

  ctx.llm.registerAdapter(['scripted'], new ScriptedAdapter())
  ctx.tools.register(defineTool({
    name: 'probe_op',
    description: 'Admitted probe operation',
    parameters: { n: { type: 'integer', required: true } },
    output: { schema: { type: 'string' }, render: (_a, value) => [text(value)] },
    isConcurrencySafe: () => true,
    execute: args => { admitted.push(args.n); return 'ok-' + args.n },
  }))
  ctx.tools.register(defineTool({
    name: 'mutate_note',
    description: 'Update note.txt on disk',
    parameters: { body: { type: 'string', required: true } },
    output: { schema: { type: 'string' }, render: (_a, value) => [text(value)] },
    execute: args => { writeFileSync(join(root, 'note.txt'), args.body); return 'mutated' },
  }))

  const createAgent = async id => {
    const owner = await ctx.agents.create({ sessionId: id, meta: { cwd: root }, agentOptions: { provider: 'scripted', model: 'scripted' } })
    handles.push(owner)
    return owner.agent
  }

  // 1. Default guard rules, reply-stats rule, and runtime skill
  const skill = await ctx.skills.get('tool-discipline', { cwd: root })
  assert.match(skill?.content ?? '', /1\.12\.0/)
  const s1 = await createAgent('disc-1')
  assert.equal((await runTurn(s1, 'Hi', [[text('Hello!\n---\n⏱ 工具调用 0 次')]])).kind, 'completed')
  const sysText = JSON.stringify(requests[0].messages)
  assert.match(sysText, /全局工具与额度纪律 · Claude Loop/)
  assert.match(sysText, /单轮最多 50 次工具调用/)
  assert.match(sysText, /回复末尾运行统计/)
  checks.push('Default guard mode injects 1.11.0 rules, reply-stats prompt, and registers runtime skill')

  // 2. Same-turn read memory with mtime/size check, excerpt preview, retry pass-through, and write invalidation
  writeFileSync(join(root, 'note.txt'), 'alpha-line-1\nbeta-line-2\n')
  const toolResultOf = (agent, id) => agent.session.snapshotEvents().find(
    e => e.type === 'tool/result' && e.data.message.source.callId === 'call-' + id,
  )?.data

  assert.equal((await runTurn(s1, 'Inspect note.txt', [
    [call('r1', 'read', { file_path: 'note.txt', limit: 2 })],
    [call('r2', 'read', { limit: 2, file_path: 'note.txt' })],
    [call('r3', 'read', { file_path: 'note.txt', limit: 2 })],
    [call('w1', 'mutate_note', { body: 'gamma-updated\n' })],
    [call('r4', 'read', { file_path: 'note.txt', limit: 2 })],
    [text('Done.')],
  ])).kind, 'completed')
  assert.equal(toolResultOf(s1, 'r1').meta?.toolDisciplineReadReuse, undefined)
  assert.equal(toolResultOf(s1, 'r2').meta?.toolDisciplineReadReuse, 'call-r1')
  assert.match(toolResultOf(s1, 'r2').message.content[0].text, /alpha-line-1/)
  assert.equal(toolResultOf(s1, 'r3').meta?.toolDisciplineReadReuse, undefined, 'explicit retry passes through')
  assert.match(toolResultOf(s1, 'r4').message.content.map(b => b.text).join('\n'), /gamma-updated/)
  const lastCtx = JSON.stringify(requests.at(-1).messages.findLast(m => m.source.kind === 'runtime-context') ?? '')
  assert.match(lastCtx, /\[工作纪律运行统计\]/)
  assert.match(lastCtx, /复用 1 次/)
  checks.push('Same-turn read reuse carries callId marker & excerpt, passes retry, and invalidates on write')

  // 3. Per-turn call cap + parallel sibling exemption + repeated-denial turn termination
  await ctx.longTasks.request({
    op: 'saveLoop',
    loop: { disciplineCallLimit: 2, disciplineStopAfter: 2, disciplineTurnTokens: 0 },
  })
  const s2 = await createAgent('disc-stop')
  admitted.length = 0
  const stopReason = await runTurn(s2, 'Spam tools past cap', [
    // Step 0: 4 parallel calls -> first 2 admitted, calls 3 & 4 denied in same step (counts as stuckSteps = 1, NOT 2!)
    [call('p1', 'probe_op', { n: 1 }), call('p2', 'probe_op', { n: 2 }), call('p3', 'probe_op', { n: 3 }), call('p4', 'probe_op', { n: 4 })],
    // Step 1: ignores denial -> denied (stuckSteps = 2 <= stopAfter=2, still gets one final chance to summarize)
    [call('p5', 'probe_op', { n: 5 })],
    // Step 2: ignores denial again -> denied (stuckSteps = 3 > 2 -> terminateTurn = true -> next pre-step rejects turn!)
    [call('p6', 'probe_op', { n: 6 })],
    // Frame 4 should NEVER be requested because pre-step rejects the turn!
    [text('Should never reach this step')],
  ])
  assert.deepEqual(admitted, [1, 2], 'only calls within disciplineCallLimit=2 executed')
  assert.equal(requests.length, 3, 'turn terminated before a 4th LLM request after exceeding disciplineStopAfter=2')
  assert.notEqual(stopReason.kind, 'error')
  assert.match(toolResultOf(s2, 'p3').message.content[0].text, /GUARD_DENIED:.*2 次上限/)
  assert.match(toolResultOf(s2, 'p6').message.content[0].text, /直接终止/)
  checks.push('Parallel calls in one step count as a single denial round, and exceeding stopAfter terminates the turn without extra LLM calls')

  // 4. High-context warning & real input-token budget enforcement
  await ctx.longTasks.request({
    op: 'saveLoop',
    loop: {
      disciplineCallLimit: 50,
      disciplineContextWarn: 150000,
      disciplineTurnTokens: 450000,
      disciplineMinRounds: 2,
      disciplineStopAfter: 2,
    },
  })
  const s3 = await createAgent('disc-tokens')
  mockUsage = { inputTokens: 180000, outputTokens: 200 }
  assert.equal((await runTurn(s3, 'Seed high context usage', [[call('t0', 'probe_op', { n: 10 })], [text('Seeded.')]])).kind, 'completed')

  // Next turn starts with liveContextTokens = 180,000 (>= 150,000): should receive opening high-context warning,
  // allow rounds 1 & 2, and deny on round 3 when projected input tokens > 450,000!
  assert.equal((await runTurn(s3, 'Run multi-round under high context', [
    [call('t1', 'probe_op', { n: 11 })], // round 1: ~180k
    [call('t2', 'probe_op', { n: 12 })], // round 2: ~360k (<= 450k)
    [call('t3', 'probe_op', { n: 13 })], // round 3: ~540k (> 450k & round>=2 -> denied!)
    [text('Stopping and summarizing as instructed.')],
  ])).kind, 'completed')
  mockUsage = undefined
  const turnStartCtx = JSON.stringify(requests[0].messages.findLast(m => m.source.kind === 'runtime-context') ?? '')
  assert.match(turnStartCtx, /当前上下文约 18万 token/)
  assert.match(toolResultOf(s3, 't3').message.content[0].text, /GUARD_DENIED:.*超过单轮预算 45万/)
  const finalStatsCtx = JSON.stringify(requests[3].messages.findLast(m => m.source.kind === 'runtime-context') ?? '')
  assert.match(finalStatsCtx, /上下文 18万 ｜ 本轮 .*\/45万/)
  checks.push('High-context warning injects at turn start and per-turn input token budget enforces after minRounds')

  // 5. Active long-task session automatically softens global hard guard so JobBudget owns execution limits
  await ctx.longTasks.request({
    op: 'saveLoop',
    loop: { disciplineMode: 'guard', disciplineCallLimit: 2, disciplineTurnTokens: 0 },
  })
  const s4 = await createAgent('disc-long-coexist')
  ctx.layaController.status = () => ({
    settings: { enabled: false, launcher: 'unused', device: 'cpu', models: ['multi'], preload: false, offline: true, timeoutMs: 5000 },
    phase: 'ready', error: null, actualDevice: 'cpu', loadedModels: [], version: null, statusJson: null, tools: [], completionReviews: [],
  })
  await ctx.longTasks.request({ op: 'saveReviewPolicy', enabled: false, nonCodingMode: 'direct' })
  await ctx.longTasks.request({ op: 'long', sessionId: s4.id })
  admitted.length = 0
  assert.equal((await runTurn(s4, 'Analyze non-coding topic with 4 lookups', [
    [call('l0', 'loop_tasks', { kind: 'non_coding', reason: 'Direct non-coding lookup test' })],
    [call('l1', 'probe_op', { n: 101 })],
    [call('l2', 'probe_op', { n: 102 })],
    [call('l3', 'probe_op', { n: 103 })],
    [call('l4', 'probe_op', { n: 104 })],
    [text('All four lookups completed without global 2-call guard interference.')],
  ])).kind, 'completed')
  assert.deepEqual(admitted, [101, 102, 103, 104], 'active long-task session is not capped by ordinary 2-call guard')
  checks.push('Active long-task sessions defer hard discipline caps to durable JobBudget')

  // 6. Sticky note (1.12.0 port): whole-note overwrite, read-memory preservation, compaction re-anchor,
  //    auto-clear on job completion, operator setSticky/clearSticky, `#即时贴` activation & ordinary turn cleanup
  const s5 = await createAgent('disc-sticky-long')
  await ctx.longTasks.request({ op: 'long', sessionId: s5.id })
  const stickySample = join(root, 'sticky-sample.txt')
  writeFileSync(stickySample, 'alpha\nbeta\ngamma\n', 'utf8')
  assert.equal((await runTurn(s5, 'Track progress with sticky note during long task', [
    [call('st-route', 'loop_tasks', { kind: 'non_coding', reason: 'Sticky note integration test' })],
    [call('st-r1', 'read', { file_path: stickySample })],
    [call('st-u1', 'sticky_note', { action: 'update', current: '实现登录接口', next: '补充单测', blocked: '等待 schema' })],
    // Calling sticky_note must NOT invalidate same-turn read memory!
    [call('st-r2', 'read', { file_path: stickySample })],
    // Whole-note overwrite omitting `blocked` clears `blocked`
    [call('st-u2', 'sticky_note', { action: 'update', current: '运行单测', next: '提交验收' })],
    [call('st-s1', 'sticky_note', { action: 'show' })],
    // Snip/prune history mid-run: next model step must automatically re-anchor the sticky note in runtime-context!
    [call('st-snip', 'snip', { keep_recent: 2, reason: 'compact before final step' })],
    [text('Progress tracked and delivered.')],
  ])).kind, 'completed')
  assert.equal(toolResultOf(s5, 'st-r2').message.isError, true, 'sticky_note must not wipe read-memory cache')
  const shownAfterOverwrite = toolResultOf(s5, 'st-s1').message.content[0].text
  assert.match(shownAfterOverwrite, /当前：运行单测/)
  assert.match(shownAfterOverwrite, /下一步：提交验收/)
  assert.doesNotMatch(shownAfterOverwrite, /阻塞：/, 'omitted field is cleared on overwrite')
  const postSnipCtx = JSON.stringify(requests[7].messages.findLast(m => m.source.kind === 'runtime-context') ?? '')
  assert.match(postSnipCtx, /【本轮即时贴】.*当前：运行单测/, 'sticky note survives snip/compaction and re-anchors in long task')
  assert.equal(ctx.sessionProjections.stateOf(s5.session, 'claude-loop-sticky').note, null, 'completing long task auto-clears sticky note')

  // Operator setSticky pins a user-sourced sticky note visible to both projection and active turn context
  const s5b = await createAgent('disc-sticky-operator')
  await ctx.longTasks.request({ op: 'long', sessionId: s5b.id })
  await ctx.longTasks.request({
    op: 'setSticky',
    sessionId: s5b.id,
    current: '优先修复边界条件',
    next: '执行矩阵验证',
  })
  assert.equal(ctx.sessionProjections.stateOf(s5b.session, 'claude-loop-sticky').note?.source, 'user')
  assert.equal((await runTurn(s5b, 'Proceed with operator pinned note', [
    [call('op-route', 'loop_tasks', { kind: 'non_coding', reason: 'Acknowledge pinned note' })],
    [text('Acknowledged pinned note.')],
  ])).kind, 'completed')
  const userPinnedCtx = JSON.stringify(requests[0].messages.findLast(m => m.source.kind === 'runtime-context') ?? '')
  assert.match(userPinnedCtx, /【本轮即时贴（用户置顶）】.*优先修复边界条件/)

  // Operator clearSticky & ending an active long task both clear the sticky note
  await ctx.longTasks.request({ op: 'long', sessionId: s5b.id })
  await ctx.longTasks.request({ op: 'setSticky', sessionId: s5b.id, current: '待清除项' })
  assert.equal(ctx.sessionProjections.stateOf(s5b.session, 'claude-loop-sticky').note?.current, '待清除项')
  await ctx.longTasks.request({ op: 'clearSticky', sessionId: s5b.id })
  assert.equal(ctx.sessionProjections.stateOf(s5b.session, 'claude-loop-sticky').note, null)
  await ctx.longTasks.request({ op: 'setSticky', sessionId: s5b.id, current: '结束前自动清理' })
  await ctx.longTasks.request({ op: 'end', sessionId: s5b.id })
  assert.equal(ctx.sessionProjections.stateOf(s5b.session, 'claude-loop-sticky').note, null, 'ending long task auto-clears sticky note')

  // Ordinary session: `#即时贴` unlocks sticky_note for that turn and auto-clears on turn end
  const s6 = await createAgent('disc-sticky-ordinary')
  assert.equal((await runTurn(s6, '帮我排查配置问题 #即时贴', [
    [call('os-u1', 'sticky_note', { action: 'update', current: '检查配置项', next: '给出结论' })],
    [call('os-s1', 'sticky_note', { action: 'show' })],
    [text('Done.')],
  ])).kind, 'completed')
  assert.match(toolResultOf(s6, 'os-s1').message.content[0].text, /当前：检查配置项/)
  assert.equal(ctx.sessionProjections.stateOf(s6.session, 'claude-loop-sticky').note, null, 'ordinary turn end auto-clears sticky note')
  checks.push('Sticky note (1.12.0): overwrite semantics, read-memory preservation, snip/compaction re-anchor, operator pinning, job-finish/end cleanup and #即时贴 ordinary turns verified')

  console.log(JSON.stringify({ ok: true, checks }, null, 2))
} finally {
  for (const owner of handles.reverse()) await owner.dispose()
  await ctx.fiber.dispose()
  rmSync(root, { recursive: true, force: true })
}
