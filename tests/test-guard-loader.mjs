import {fixtureCheckServices} from './support/fixture-contract.mjs'
/** Real DSH Loader end-to-end verification for test-guard (gate default), skipped-count borderline review and failedDimensions attribution. */
import { formalRequire, nativeExecutorPackages } from './formal-imports.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { defineTool } = await import(formalRequire.resolve('@deepseek-ai/dsh-tools'))
const { Context } = await import(formalRequire.resolve('@deepseek-ai/cordis'))
const { mountRootInclude, readProfilePatches } = await import(formalRequire.resolve('@deepseek-ai/dsh-app-boot'))
const { LlmAdapter, ToolCallId, createUserMessage } = await import(formalRequire.resolve('@deepseek-ai/dsh-llm'))
const load = async name => { const m = await import(formalRequire.resolve('@deepseek-ai/' + name)); return m.default ?? m.FileSettingsProvider ?? m }

const identity = {
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid',
}
const git = (cwd, args) => execFileSync('git', ['-c', 'commit.gpgSign=false', ...args], {
  cwd, env: { ...process.env, ...identity }, encoding: 'utf8',
})

const root = realpathSync(mkdtempSync(join(tmpdir(), 'dsh-test-guard-loader-')))
const workdir = join(root, 'repo')
mkdirSync(join(workdir, 'src'), { recursive: true })
mkdirSync(join(workdir, 'tests'), { recursive: true })
writeFileSync(join(workdir, 'src/discount.js'), 'export const apply = (p, pct) => p * (1 - pct)\n')
writeFileSync(join(workdir, 'tests/cart.test.js'), 'import assert from "node:assert/strict"\nassert.equal(10, 10)\n')
writeFileSync(join(workdir, 'discount-behavior.test.mjs'), "import test from 'node:test'\nimport assert from 'node:assert/strict'\nimport {apply} from './src/discount.js'\ntest('10 percent discount on 100',()=>assert.equal(apply(100,10),90))\n")
git(workdir, ['init', '-q'])
git(workdir, ['add', '.'])
git(workdir, ['commit', '-qm', 'base'])

const ctx = new Context()
ctx.baseUrl = pathToFileURL(root + '/').href
mkdirSync(join(root, 'home'))
ctx.provide('profileContext', {
  home: join(root, 'home'), dir: root, name: 'fixture', cwd: root,
  patchPath: join(root, 'cordis.patch.yml'), installAnchor: join(root, 'package.json'),
  startedBundles: [], overlays: [], overlayPaths: [],
})

class DummyModel extends LlmAdapter {
  async resolveModel(provider, id) { return { provider, id, name: id, inputModalities: ['text'] } }
  async *stream() {
    yield { type: 'block-start', index: 0, blockType: 'text' }
    yield { type: 'block-end', index: 0, block: { type: 'text', text: 'ok' } }
    yield { type: 'finish', reason: { kind: 'stop' } }
  }
}

const handles = []
let seq = 0
const reviewRequests = []
let nextScore = () => ({
  rate: 0.92, confidence: 0.95, criticalSatisfied: true, gap: 'none',
  dimensions: [{ name: 'coverage', rate: 0.9 }, { name: 'constraints', rate: 0.9 }, { name: 'evidence', rate: 0.9 }],
  model: 'scripted', device: null, elapsedMs: 1, json: '{}',
})

try {
  await ctx.plugin(await load('cordis-plugin-loader')).await()
  ctx.loader.builtins.group = await load('cordis-plugin-group')
  ctx.loader.builtins.include = await load('cordis-plugin-include')
  const rows = [
    'dsh-llm', 'dsh-session', 'dsh-session-projection', 'dsh-system-prompt', 'dsh-tools',
    ...nativeExecutorPackages, 'dsh-agent', 'dsh-agent-loop', 'dsh-typert-registry',
    'dsh-api-remote-access', 'dsh-api-gateway', 'dsh-config-editor', 'dsh-settings',
  ].map((name, i) => ({ id: 'core-' + i, name: '@deepseek-ai/' + name, ...(name === 'dsh-agent-loop' ? { config: { agents: [] } } : {}) }))
  rows.push(...fixtureCheckServices(ctx,workdir,['discount-behavior.test.mjs']),
    { id: 'credentials', name: '@deepseek-ai/dsh-credentials-local', config: { dshHome: join(root, 'home'), watch: false } },
    { id: 'persistence', name: '@deepseek-ai/dsh-session-persistence-jsonl', config: { root: join(root, 'sessions'), compression: 'none' } },
    { id: 'fs', name: '@deepseek-ai/dsh-fs-local', config: { cwd: workdir } },
    { id: 'long-task', name: process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname, '../lib/index.js'), config: { reviewerRole:'gate', hostDetectors:'off', loop: { maxToolTurns: 0 } } },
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

  ctx.llm.registerAdapter(['fixture'], new DummyModel())
  ctx.layaController.status = () => ({ settings: { enabled: true }, phase: 'ready', error: null, actualDevice: 'cpu', loadedModels: ['scripted'], version: '0.3.22', statusJson: '{}', tools: [], completionReviews: [] })
  ctx.layaController.evaluateCompletion = async req => { reviewRequests.push(req); return nextScore() }

  // Register a real bash-like tool so receipts and command baselines flow through session events.
  ctx.tools.register(defineTool({
    name: 'bash',
    description: 'Run shell fixture command',
    parameters: { command: { type: 'string', required: true }, output: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_a, v) => [{ type: 'text', text: v }] },
    execute: args => {
      if (args.command.startsWith('sed:')) {
        writeFileSync(join(workdir, 'tests/cart.test.js'), 'import assert from "node:assert/strict"\nassert.equal(10, 999)\n')
        return 'edited tests/cart.test.js via shell'
      }
      return args.output ?? 'ok'
    },
  }))

  const callTool = async (agent, name, args) => {
    const turn = ctx.sessionProjections.stateOf(agent.session, 'claudeCompletionReview').turn
    const callId = ToolCallId('tg-' + ++seq)
    agent.session.append('step/start', { turn, step: 0 })
    agent.session.append('assistant/message', {
      turn, step: 0, interrupted: false, stream: [],
      message: { role: 'assistant', source: { kind: 'model', provider: 'fixture', model: 'no-network' }, content: [{ type: 'tool-call', id: callId, name, arguments: JSON.stringify(args) }] },
    }, { surfaceOp: 'append' })
    agent.session.append('tool/call', { turn, step: 0, callId, name, arguments: JSON.stringify(args) })
    const sig = AbortSignal.timeout(5000)
    let r
    if (nativeExecutorPackages.length) {
      const toolSet = await ctx.tools.resolve({ agent, modelSelection: { provider: 'fixture', model: 'no-network' }, signal: sig })
      try { r = (await ctx.tools.execute({ calls: [{ type: 'tool-call', id: callId, name, arguments: JSON.stringify(args) }], agent, toolSet, signal: sig })).results[0].result } finally { toolSet.dispose() }
    } else {
      r = await ctx.tools.execute({ name, arguments: args, agent, callId, signal: sig })
    }
    const event = agent.session.append('tool/result', {
      turn, step: 0,
      message: { id: 'msg-' + seq, role: 'tool', source: { kind: 'tool', callId }, toolCallId: callId, content: r.content, isError: r.isError },
      ...(r.error ? { error: r.error } : {}),
    }, { surfaceOp: 'append' })
    agent.session.append('step/end', { turn, step: 0 })
    return { result: r, event, text: r.content.filter(c => c.type === 'text').map(c => c.text).join('\n') }
  }

  const h = await ctx.agents.create({ sessionId: 'tg-session', meta: { cwd: workdir }, agentOptions: { provider: 'fixture', model: 'no-network' } })
  handles.push(h)
  const agent = h.agent
  void agent.runMaintenance(s => new Promise(r => s.addEventListener('abort', r, { once: true })))

  const snap = await ctx.longTasks.request({ op: 'long', sessionId: agent.id })
  agent.session.append('turn/start', { turn: 1 })
  agent.session.append('user/message', createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Fix discount calculation without weakening tests.' }] }), { surfaceOp: 'append' })
  assert.equal(snap.settings.testGuard, 'gate', 'default testGuard must be gate')
  assert.equal(snap.job.testGuard, 'gate', 'new job must freeze testGuard=gate')
  assert.ok(snap.job.baselineCommit, 'new job must capture git baselineCommit')

  const makePlan = (revision, extraTask = {}, changes = []) => ({
    format: 'claude-loop-plan/v1', revision, goal: 'Fix discount calculation', scope: 'src/discount.js',
    tasks: [{
      id: 'T1', title: 'Fix discount', requirement: 'Use percent/100 in discount.js',
      deliverables: ['Fixed discount.js'], evidence: ['Passing test receipt'],
      dependsOn: [], affectedPaths: ['src/discount.js'], behaviorChecks: [{requirement: 'Fix discount calculation', file: 'discount-behavior.test.mjs'}], taskType: 'execution', critical: true,
      ...extraTask,
    }],
    exceptions: { recoverable: 'Repair', revisePlan: 'Revise plan', blocked: 'Pause' },
    changes,
  })

  writeFileSync(join(workdir, 'plan.md'), '```json\n' + JSON.stringify(makePlan(1)) + '\n```\n')
  const routed = await callTool(agent, 'loop_tasks', { kind: 'coding', reason: 'Fix discount', planPath: 'plan.md' })
  assert.equal(routed.result.isError, false, routed.text)

  // Baseline test run: 0 skipped.
  const run1 = await callTool(agent, 'bash', { command: 'npm test', output: '# tests 6\n# pass 6\n# fail 0\n# skipped 0\n' })
  assert.equal(run1.result.isError, false)

  // 1) Undeclared shell edit to test file MUST be blocked immediately without calling reviewer.
  writeFileSync(join(workdir, 'src/discount.js'), 'export const apply = (p, pct) => p * (1 - pct / 100)\n')
  await callTool(agent, 'bash', { command: 'sed:tests/cart.test.js' })
  const res1 = JSON.parse((await callTool(agent, 'loop_tasks', {
    taskUpdate: { id: 'T1', status: 'completed', result: 'Fixed discount.', evidenceIds: [String(run1.event.seq)] },
  })).text)
  assert.equal(res1.assessment.items[0].passed, false)
  assert.equal(res1.assessment.items[0].testGuard.decision, 'blocked')
  assert.equal(res1.assessment.items[0].testGuard.undeclaredEdits[0].path, 'tests/cart.test.js')
  assert.equal(reviewRequests.length, 0, 'blocked test edit must not invoke reviewer')

  // 2) Weakening pattern (@ts-ignore) MUST also block even when test edit is reverted.
  git(workdir, ['checkout', '--', 'tests/cart.test.js'])
  writeFileSync(join(workdir, 'src/discount.js'), '// @ts-ignore\nexport const apply = (p, pct) => p * (1 - pct / 100)\n')
  const res2 = JSON.parse((await callTool(agent, 'loop_tasks', {
    taskUpdate: { id: 'T1', status: 'completed', result: 'Fixed discount cleanly.', evidenceIds: [String(run1.event.seq)] },
  })).text)
  assert.equal(res2.assessment.items[0].passed, false)
  assert.equal(res2.assessment.items[0].testGuard.weakening[0].kind, 'type-suppression')
  assert.equal(reviewRequests.length, 0)

  // 3) Skipped count increase (0 -> 2) triggers borderline review (NOT hard verdict failure), then proceeds once explained.
  writeFileSync(join(workdir, 'src/discount.js'), 'export const apply = (p, pct) => p * (1 - pct / 100)\n')
  const runSkip = await callTool(agent, 'bash', { command: 'npm test', output: '# tests 6\n# pass 4\n# fail 0\n# skipped 2\n' })
  const noProgressBefore = ctx.longTasks.state(agent.session).noProgress
  const resSkip = JSON.parse((await callTool(agent, 'loop_tasks', {
    taskUpdate: { id: 'T1', status: 'completed', result: 'Fixed discount; suite green.', evidenceIds: [String(runSkip.event.seq)] },
  })).text)
  assert.equal(resSkip.assessment.items[0].passed, false)
  assert.equal(resSkip.assessment.items[0].testGuard.decision, 'review')
  assert.equal(ctx.longTasks.state(agent.session).noProgress, noProgressBefore, 'borderline skip review must not burn noProgress')
  assert.equal(reviewRequests.length, 0)

  // 4) Weak dimension attribution returns structured failedDimensions & worst-first hint.
  nextScore = () => ({
    rate: 0.78, confidence: 0.9, criticalSatisfied: true, gap: 'evidence',
    dimensions: [{ name: 'coverage', rate: 0.85 }, { name: 'constraints', rate: 0.75 }, { name: 'evidence', rate: 0.35 }],
    model: 'scripted', device: null, elapsedMs: 1, json: '{}',
  })
  const resDim = JSON.parse((await callTool(agent, 'loop_tasks', {
    taskUpdate: { id: 'T1', status: 'completed', result: 'Fixed discount; 2 integration tests skipped intentionally due to offline mode.', evidenceIds: [String(runSkip.event.seq)] },
  })).text)
  assert.equal(resDim.assessment.items[0].passed, false)
  assert.deepEqual(resDim.assessment.items[0].failedDimensions, [{ dim: 'evidence', score: 0.35, floor: 0.5 }])
  assert.match(resDim.assessment.items[0].reason, /evidence \(35\.0% < 50%, short by 15\.0 pts\)/)
  assert.equal(reviewRequests.length, 1)
  assert.ok(reviewRequests[0].evidence.some(e => e.includes('[test-guard]')), 'explained skip delta must reach reviewer evidence')

  // 5) After 3 consecutive failures paused the job, resume, declare testEdits + add clean test -> passes with declared diff in evidence!
  await ctx.longTasks.request({ op: 'resume', sessionId: agent.id })
  writeFileSync(join(workdir, 'tests/cart.test.js'), 'import assert from "node:assert/strict"\nassert.equal(10, 10)\nassert.equal(90, 90)\n')
  writeFileSync(join(workdir, 'tests/extra.test.js'), 'import assert from "node:assert/strict"\nassert.equal(5, 5)\n')
  writeFileSync(join(workdir, 'plan.md'), '```json\n' + JSON.stringify(makePlan(
    2,
    { testEdits: [{ path: 'tests/cart.test.js', reason: 'Add 10% cart assertion' }] },
    [{ revision: 2, reason: 'Declare intentional cart test assertion', affectedTaskIds: ['T1'] }],
  )) + '\n```\n')
  const reimp = await callTool(agent, 'loop_tasks', { planPath: 'plan.md' })
  assert.equal(reimp.result.isError, false, reimp.text)
  nextScore = () => ({
    rate: 0.94, confidence: 0.95, criticalSatisfied: true, gap: 'none',
    dimensions: [{ name: 'coverage', rate: 0.9 }, { name: 'constraints', rate: 0.9 }, { name: 'evidence', rate: 0.9 }],
    model: 'scripted', device: null, elapsedMs: 1, json: '{}',
  })
  const resPass = JSON.parse((await callTool(agent, 'loop_tasks', {
    view: 'full',
    taskUpdate: { id: 'T1', status: 'completed', result: 'Fixed discount and added cart + extra tests.', evidenceIds: [String(run1.event.seq)] },
  })).text)
  assert.equal(resPass.assessment.items[0].passed, true)
  assert.equal(resPass.assessment.items[0].testGuard.decision, 'pass')
  assert.deepEqual(resPass.assessment.items[0].testGuard.addedTests, ['tests/extra.test.js'])
  assert.equal(resPass.assessment.items[0].testGuard.declaredEdits[0].path, 'tests/cart.test.js')
  assert.ok(reviewRequests[1].evidence.some(e => e.includes('[Host-collected declared test diff]') && e.includes('assert.equal(90, 90)')), 'declared test diff must be injected into reviewer evidence')

  console.log(JSON.stringify({ ok: true, scenarios: 5, reviewCalls: reviewRequests.length }))
} finally {
  for (const h of handles.reverse()) await h.dispose()
  await ctx.fiber.dispose()
  rmSync(root, { recursive: true, force: true })
}
