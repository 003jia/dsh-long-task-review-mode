import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import { dshSource } from '../scripts/dsh-source.mjs'
import { presets } from '../src/client/presets.ts'

const require = createRequire(resolve(dshSource, 'packages/client/web/package.json'))

function makeJob(overrides = {}) {
  return {
    route: 'coding',
    planConfirmed: true,
    planAwaitingConfirmation: false,
    routingReason: 'code',
    reviewEnabled: true,
    nonCodingMode: 'direct',
    reviewerArbitration: false,
    reviewerArbitrationMargin: 5,
    autoDelegate: false,
    maxDelegates: 3,
    inputTurn: 1,
    implementation: null,
    reviewer: {
      backend: 'laya',
      endpoint: 'https://fixture.invalid/review',
      model: 'jev-latest',
      timeoutMs: 5000,
      codeEvidence: false,
      credentialRef: 'KEY',
      revision: 'rev-1',
      subagentProvider: '',
      subagentModelProvider: '',
      subagentModel: '',
    },
    resolvedReviewerModel: 'multilingual',
    resumeRequested: false,
    mode: 'long',
    jobId: 'job-cockpit-1',
    cwd: '/tmp/work',
    phase: 'active',
    reason: '',
    startedAt: 1000,
    elapsedMs: 125000,
    activeSince: 0,
    threshold: 70,
    inputTokens: 12400,
    outputTokens: 3600,
    usageUnknown: false,
    toolCalls: 18,
    assessments: 3,
    noProgress: 0,
    lastProgress: '',
    acceptances: [
      { jobId: 'job-cockpit-1', taskId: 'T1', at: 2000, fingerprint: 'fp1', result: 'done T1', evidenceIds: ['10'], score: 0.85, paths: ['src/a.ts'], files: [] },
      { jobId: 'job-cockpit-1', taskId: 'T2', at: 3000, fingerprint: 'fp2', result: 'done T2', evidenceIds: ['12'], score: 0.80, paths: ['src/b.ts'], files: [] },
    ],
    changes: [],
    revalidating: [],
    pendingCalls: [],
    history: [],
    budget: {
      limits: { toolCalls: 100, minutes: 30, modelTokens: 100000, cost: 0, assessments: 20, noProgress: 3 },
      extra: {},
      warned80: false,
    },
    ...overrides,
  }
}

function makeFlow(overrides = {}) {
  return {
    jobId: 'job-cockpit-1',
    turn: 2,
    phase: 'done',
    reason: 'completed',
    startedAt: 1000,
    endedAt: 5000,
    totalSteps: 4,
    totalCalls: 6,
    failedCalls: 0,
    omittedSteps: 0,
    omittedReviews: 0,
    reviews: [],
    tasks: [
      { id: 'T1', title: 'Setup schema', requirement: 'Define schema', status: 'completed', result: 'Schema ready', evidenceIds: ['10'] },
      { id: 'T2', title: 'Build API', requirement: 'Expose endpoint', status: 'completed', result: 'Endpoint ready', evidenceIds: ['12'] },
      { id: 'T3', title: 'Write UI', requirement: 'Render cockpit view', status: 'in_progress', result: '', evidenceIds: [] },
      { id: 'T4', title: 'Run checks', requirement: 'Pass regression suite', status: 'pending', result: '', evidenceIds: [] },
    ],
    taskSeq: 15,
    taskKind: 'coding',
    reviewMode: 'laya',
    plan: {
      path: '/tmp/work/plan.md',
      hash: 'h1',
      revision: 1,
      goal: 'Upgrade Long-Task UI',
      scope: 'Client components only',
      exceptions: { recoverable: 'retry', revisePlan: 'bump rev', blocked: 'pause' },
    },
    planError: null,
    exception: null,
    steps: [
      {
        number: 1,
        startedAt: 1000,
        endedAt: 4200,
        finishReason: 'tool-calls',
        tools: [{ id: 'c1', name: 'read', status: 'success', startedAt: 1100, endedAt: 1500 }],
      },
    ],
    ...overrides,
  }
}

async function setupUiEnv(t) {
  const { JSDOM } = require('jsdom')
  const dom = new JSDOM('<!doctype html><html><body><main></main></body></html>', { url: 'http://localhost' })
  const globals = ['window', 'document', 'HTMLElement', 'Element', 'Node', 'SVGElement', 'Event', 'KeyboardEvent', 'MouseEvent', 'MutationObserver', 'getComputedStyle']
  const saved = new Map()
  for (const key of globals) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    Object.defineProperty(globalThis, key, { value: dom.window[key], configurable: true, writable: true })
  }
  globalThis.requestAnimationFrame = cb => setTimeout(() => cb(Date.now()), 0)
  globalThis.cancelAnimationFrame = id => clearTimeout(id)

  const React = require('react')
  const { render, fireEvent, waitFor, cleanup, within } = require('@testing-library/react')
  t.after(() => {
    cleanup()
    dom.window.close()
    for (const [key, desc] of saved.entries()) {
      if (desc) Object.defineProperty(globalThis, key, desc)
      else delete globalThis[key]
    }
  })

  let client
  const downloads=[]
  dom.window.document.addEventListener('click',event=>{if(event.target?.download)event.preventDefault()})
  const raf = cb => setTimeout(() => cb(Date.now()), 0)
  const caf = id => clearTimeout(id)
  dom.window.__ModuleLoader__ = { load(value) { client = value.factory(require) } }
  dom.window.requestAnimationFrame = raf
  dom.window.cancelAnimationFrame = caf
  vm.runInNewContext(readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), {
    Blob, URL:{createObjectURL(blob){downloads.push(blob);return 'blob:fixture'},revokeObjectURL(){}},
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    HTMLButtonElement: dom.window.HTMLButtonElement,
    HTMLInputElement: dom.window.HTMLInputElement,
    Element: dom.window.Element,
    Node: dom.window.Node,
    SVGElement: dom.window.SVGElement,
    MutationObserver: dom.window.MutationObserver,
    getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
    requestAnimationFrame: raf,
    cancelAnimationFrame: caf,
    queueMicrotask,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  })

  const headerSlots = []
  let PanelComponent, panelInject, SettingsComponent, settingsInject
  const dictionaries = {}
  const requests = []
  const openedTabs = []

  const state = {
    loop: { ...presets[0].values, scope: 'long', confirmPlan: false, deferMcpTools: true, layaReviewMaxRepairs: 0, layaReviewTimeoutMs: 5000, layaReviewStallRounds: 3 },
    settings: {
      independentReview: true, nonCodingMode: 'direct', reviewerArbitration: false, reviewerArbitrationMargin: 5,
      autoDelegate: false, maxDelegates: 3, threshold: 70, noProgressLimit: 3, maxToolCalls: 100, maxAssessments: 20,
      maxMinutes: 30, maxModelTokens: 100000, maxCost: 0, inputPerMillion: 0, outputPerMillion: 0,
    },
    reviewer: {
      settings: {
        backend: 'laya', endpoint: 'https://fixture.invalid/review', model: 'test', timeoutMs: 5000,
        codeEvidence: false, subagentProvider: '', subagentModelProvider: '', subagentModel: '',
      },
      credentialConfigured: true, phase: 'ready', error: null, test: null,
    },
    laya: {
      settings: { enabled: false, launcher: '/tmp/laya', device: 'auto', models: ['multilingual'], preload: false, offline: true, timeoutMs: 5000 },
      phase: 'disabled', error: null, actualDevice: null, loadedModels: [], version: null, statusJson: null, tools: [], completionReviews: [],
    },
    reconnectResult: null,
  }

  const snapshot = () => structuredClone({ settings: state.settings, loop: state.loop, reviewer: state.reviewer })

  const ctx = {
    effect: fn => fn(),
    inject: (_deps, fn) => fn(ctx),
    locale: {
      register(ns, val) { dictionaries[ns] = val },
      bind: ns => key => dictionaries[ns]?.zh?.[key] ?? key,
    },
    uiConversation: { events: { register() {} } },
    sidebarRightTabs: { register() {} },
    sidebarRight: { openTabIn(sessionId, kind) { openedTabs.push({ sessionId, kind }) } },
    slots: {
      inject: (_name, fn) => fn(),
      register(slot, component) {
        if (slot.name === 'conversation.session.header.utilities') headerSlots.push({ slot, component })
        if (slot.name === 'sidebar.right.pane.tab') { PanelComponent = component; panelInject = slot.inject }
        if (slot.name === 'settings.section') { SettingsComponent = component; settingsInject = slot.inject }
      },
    },
    remote: {
      $mount() {},
      longTasks: {
        async request(req) {
          requests.push(structuredClone(req))
          if (req.op === 'saveLoop') Object.assign(state.loop, req.loop)
          return { ok: true, value: snapshot() }
        },
      },
      laya: {
        async status() { return { ok: true, value: structuredClone(state.laya) } },
        async save(patch) {
          requests.push({ op: 'laya.save', ...structuredClone(patch) })
          Object.assign(state.laya.settings, patch)
          if (patch.enabled) state.laya.phase = 'ready'
          return { ok: true, value: structuredClone(state.laya) }
        },
        async reconnect() {
          requests.push({ op: 'laya.reconnect' })
          if (state.reconnectResult) state.laya = structuredClone(state.reconnectResult)
          return { ok: true, value: structuredClone(state.laya) }
        },
      },
    },
  }

  await client.apply(ctx)
  return { downloads, React, render, fireEvent, waitFor, within, dom, headerSlots, PanelComponent, panelInject, SettingsComponent, settingsInject, dictionaries, requests, openedTabs, state }
}

test('running sibling calls do not show the unresolved-action warning', async t => {
 const env=await setupUiEnv(t),job=makeJob({phase:'active',pendingCalls:['live']})
 const flow=makeFlow({phase:'tools',endedAt:null,steps:[{number:1,startedAt:1000,endedAt:null,finishReason:'tool-calls',tools:[{id:'live',name:'subagent',status:'running',startedAt:1000,endedAt:null}]}]})
 const props={sessionId:'pending-ui',useProjection:key=>key==='long-task-job'?job:key==='claude-loop-flow'?flow:undefined,useSession:select=>select({openState:'ready'}),useSessionStatus:select=>select(new Map()),useTabInfo:()=>({tab:{actions:{close(){}}}}),...env.panelInject(),t:key=>env.dictionaries.loopFlow.zh[key]}
 const view=env.render(env.React.createElement(env.PanelComponent,props))
 assert.ok(!view.queryByRole('alert'),'live calls are not uncertain history')
 assert.ok(!view.queryByRole('button',{name:'我已核查不确定动作'}))
 job.pendingCalls.push('prior')
 view.rerender(env.React.createElement(env.PanelComponent,props))
 assert.ok(view.getByRole('alert'))
 assert.ok(view.getByRole('button',{name:'我已核查不确定动作'}))
 job.pendingCalls=['live'];job.phase='paused'
 view.rerender(env.React.createElement(env.PanelComponent,props))
 assert.ok(view.getByRole('alert'),'a stale live-looking projection after reload does not hide a paused unresolved action')
})

test('Markdown exports preserve accepted signals, current failed signals and future names', async t => {
  const env=await setupUiEnv(t)
  const acceptedSignal={name:'consistency',source:'laya',rate:.8,confidence:.7}
  const unknown={name:'future-signal',source:'laya',rate:.2,confidence:null}
  const job=makeJob({phase:'done',acceptances:[{taskId:'T1',result:'Done',evidenceIds:['1'],score:.9,paths:['a.ts'],signals:[acceptedSignal]}]})
  const flow=makeFlow({jobId:job.jobId,tasks:[{id:'T1',title:'First',result:'Done',evidenceIds:['1']},{id:'T2',title:'Second',result:'Needs repair',evidenceIds:['2']}],
    reviews:[{stage:'tasks',items:[{id:'T2',title:'Second',result:'Needs repair',evidenceIds:['2'],score:{rate:.3,signals:[unknown]}}]}]})
  const view=env.render(env.React.createElement(env.PanelComponent,{
    sessionId:'export', useProjection:key=>key==='long-task-job'?job:key==='claude-loop-flow'?flow:undefined,
    useSession:select=>select({openState:'ready'}),useSessionStatus:select=>select(new Map()),
    useTabInfo:()=>({tab:{actions:{close(){}}}}),...env.panelInject(),t:key=>env.dictionaries.loopFlow.zh[key],
  }))
  env.fireEvent.click(view.getByRole('button',{name:'查看明细'}))
  env.fireEvent.click(env.within(view.getByRole('dialog')).getByRole('button',{name:'导出报告'}))
  assert.equal(env.downloads.length,1)
  const report=await env.downloads[0].text()
  assert.match(report,/T1[\s\S]*言证一致: 80%/)
  assert.match(report,/T2[\s\S]*future-signal: 20%/)
})

test('session header registers a single split capsule and routes forms/confirmations through Modal dialogs', async t => {
  const env = await setupUiEnv(t)
  assert.equal(env.headerSlots.length, 1, 'duplicate header LoopToggle must not be registered')

  const { slot, component: Mode } = env.headerSlots[0]
  const job = makeJob({ phase: 'paused', reason: '用户暂停任务。' })
  const flow = makeFlow()
  const view = env.render(env.React.createElement(Mode, {
    sessionId: 'sess-1',
    useProjection: key => (key === 'long-task-job' ? job : key === 'claude-loop-flow' ? flow : undefined),
    useSessionStatus: selector => selector(new Map()),
    ...slot.inject('sess-1'),
    t: key => env.dictionaries.longTask.zh[key],
  }))

  const mainBtn = view.container.querySelector('[data-loop-toggle]')
  assert.ok(mainBtn, 'left half keeps data-loop-toggle for compatibility')
  assert.match(mainBtn.textContent, /Auto-Loop · 已暂停/)
  assert.match(mainBtn.textContent, /2\/4/)
  env.fireEvent.click(mainBtn)
  assert.deepEqual(env.openedTabs, [{ sessionId: 'sess-1', kind: 'claude-loop-flow' }])

  // Open menu via right chevron
  env.fireEvent.click(view.getByRole('button', { name: 'Auto-Loop 操作' }))
  env.fireEvent.click(await env.within(env.dom.window.document.body).findByText('追加预算'))

  const extendDialog = await env.within(env.dom.window.document.body).findByRole('dialog', { name: '追加预算' })
  assert.equal(view.container.querySelector('input'), null, 'no inline inputs stretched inside the header container')
  const toolsInput = env.within(extendDialog).getByLabelText('追加工具调用次数')
  env.fireEvent.change(toolsInput, { target: { value: '50' } })
  env.fireEvent.click(env.within(extendDialog).getByRole('button', { name: '确认追加' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'extend', sessionId: 'sess-1', toolCalls: 50 }))

  // Destructive End task requires modal confirmation before sending RPC
  const countBeforeEnd = env.requests.length
  env.fireEvent.click(view.getByRole('button', { name: 'Auto-Loop 操作' }))
  env.fireEvent.click(await env.within(env.dom.window.document.body).findByText('结束任务'))
  const confirmDialog = await env.within(env.dom.window.document.body).findByRole('dialog', { name: '确认结束当前 Auto-Loop 任务？' })
  assert.equal(env.requests.length, countBeforeEnd, 'no end RPC before confirming')
  env.fireEvent.click(env.within(confirmDialog).getByRole('button', { name: '结束任务' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'end', sessionId: 'sess-1' }))
})

test('LoopPanel reflects durable job state over stale flow.done and provides in-place Continue action', async t => {
  const env = await setupUiEnv(t)
  const job = makeJob({
    phase: 'paused',
    planConfirmed: false,
    planAwaitingConfirmation: true,
    reason: '计划已导入，等待确认后执行。',
  })
  const flow = makeFlow({ phase: 'done' })

  let closed = 0
  const view = env.render(env.React.createElement(env.PanelComponent, {
    sessionId: 'sess-2',
    useProjection: key => (key === 'long-task-job' ? job : key === 'claude-loop-flow' ? flow : { turn: 2, current: { total: 1, success: 1, error: 0, running: 0, interrupted: 0, tools: [{ name: 'read', total: 1, success: 1, error: 0, running: 0, interrupted: 0 }] }, session: { total: 1, success: 1, error: 0, running: 0, interrupted: 0, tools: [] } }),
    useSession: selector => selector({ openState: 'ready' }),
    useSessionStatus: selector => selector(new Map()),
    useTabInfo: () => ({ tab: { actions: { close() { closed++ } } } }),
    ...env.panelInject(),
    t: key => env.dictionaries.loopFlow.zh[key],
  }))

  assert.match(view.getByRole('status').textContent, /计划待确认/)
  assert.ok(!view.getByRole('status').textContent.includes('已完成'), 'must not falsely display Completed while paused')
  assert.ok(view.getByText('计划已导入，等待确认后执行。'))

  const continueBtn = view.getByRole('button', { name: '确认计划并继续' })
  env.fireEvent.click(continueBtn)
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'resumeTurn', sessionId: 'sess-2', jobId: 'job-cockpit-1' }))

  env.fireEvent.click(view.getByRole('button', { name: '关闭进度栏' }))
  assert.equal(closed, 1)
})

test('LoopPanel collapses long approved checklists, renders rubric dimensions and uses non-intrusive completion banner', async t => {
  const env = await setupUiEnv(t)
  const tenTasks = Array.from({ length: 10 }, (_, idx) => {
    const id = `T${idx + 1}`
    return { id, title: `Task ${id}`, requirement: `Req ${id}`, status: idx < 5 ? 'completed' : idx === 5 ? 'in_progress' : 'pending', result: idx < 5 ? `Done ${id}` : '', evidenceIds: idx < 5 ? ['10'] : [] }
  })
  const fiveAcceptances = Array.from({ length: 5 }, (_, idx) => ({
    jobId: 'job-cockpit-1', taskId: `T${idx + 1}`, at: 2000, fingerprint: `fp${idx}`, result: 'ok', evidenceIds: ['10'], score: 0.88, paths: ['a.ts'], files: [],
  }))
  const job = makeJob({ acceptances: fiveAcceptances, signalGates: {consistency: 0.5} })
  const flow = makeFlow({
    tasks: tenTasks,
    reviews: [{
      seq: 20, turn: 2, step: 1, attempt: 0, at: 3000, threshold: 70, maxRepairs: 3, outcome: 'repair', error: 'Coverage below floor',
      stage: 'overall', reviewer: 'laya',
      score: { rate: 0.68, confidence: 0.9, elapsedMs: 120, signals: [{name:'consistency',source:'laya',rate:0.2,confidence:0.8},{name:'future-signal',source:'laya',rate:0.9,confidence:null}], dimensions: [{ name: 'coverage', rate: 0.45 }, { name: 'constraints', rate: 0.8 }, { name: 'evidence', rate: 0.75 }] },
    }],
  })

  const view = env.render(env.React.createElement(env.PanelComponent, {
    sessionId: 'sess-3',
    useProjection: key => (key === 'long-task-job' ? job : key === 'claude-loop-flow' ? flow : undefined),
    useSession: selector => selector({ openState: 'ready' }),
    useSessionStatus: selector => selector(new Map()),
    useTabInfo: () => ({ tab: { actions: { close() {} } } }),
    ...env.panelInject(),
    t: key => env.dictionaries.loopFlow.zh[key],
  }))

  assert.ok(view.getByText(/已通过任务 \(5\)/), 'approved tasks auto-collapse when total > 8')
  const currentLi = view.container.querySelector('[data-current-task="true"]')
  assert.ok(currentLi, 'current unapproved task is highlighted')
  assert.match(currentLi.textContent, /T6 · Task T6/)
  assert.match(currentLi.textContent, /进行中/)
  assert.ok(view.getByText('Coverage below floor'), 'specific review error is visible')
  assert.ok(view.getByText('45.0%'), 'dimension score is rendered')
  const row = view.getByText('言证一致').closest('[data-gated]')
  assert.ok(row?.hasAttribute('data-low'))
  assert.match(row.textContent, /20%/)
  assert.ok(view.getByText('future-signal'))

  view.unmount()

  // Done job shows inline completion banner without auto-opening a focus-stealing modal
  const doneJob = makeJob({ phase: 'done' })
  const doneFlow = makeFlow({
    phase: 'done',
    reviews: [{
      seq: 30, turn: 2, step: 2, attempt: 0, at: 4000, threshold: 70, maxRepairs: 3, outcome: 'passed', error: null,
      stage: 'overall', reviewer: 'laya',
      score: { rate: 0.91, confidence: 0.95, elapsedMs: 100, dimensions: [] },
    }],
  })
  const doneView = env.render(env.React.createElement(env.PanelComponent, {
    sessionId: 'sess-3',
    useProjection: key => (key === 'long-task-job' ? doneJob : key === 'claude-loop-flow' ? doneFlow : undefined),
    useSession: selector => selector({ openState: 'ready' }),
    useSessionStatus: selector => selector(new Map()),
    useTabInfo: () => ({ tab: { actions: { close() {} } } }),
    ...env.panelInject(),
    t: key => env.dictionaries.loopFlow.zh[key],
  }))

  assert.ok(doneView.container.querySelector('[data-completion-banner]'))
  assert.equal(env.dom.window.document.body.querySelector('[role="dialog"]'), null, 'no modal steals focus automatically')
  env.fireEvent.click(doneView.getByRole('button', { name: '查看明细' }))
  assert.ok(await env.within(env.dom.window.document.body).findByRole('dialog', { name: '全部需求已通过验收' }))
})

test('Settings shows only active backend, enables Laya in one click and reports failed reconnects accurately', async t => {
  const env = await setupUiEnv(t)
  const view = env.render(env.React.createElement(env.SettingsComponent, {
    ...env.settingsInject(),
    t: key => env.dictionaries.longTask.zh[key],
  }))

  await view.findByText('代码任务启用独立验收')
  assert.equal(view.queryByLabelText('完整 API 接口地址'), null, 'inactive JEV fields stay hidden while Laya is selected')
  assert.ok(view.container.querySelector('[data-laya-disabled-warning]'))

  // One-click enable Laya
  env.fireEvent.click(view.getByRole('button', { name: '启用并连接本地 Laya' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'laya.save', enabled: true }))

  // Failed reconnect reports actual error instead of claiming "Local service reconnected"
  env.state.reconnectResult = {
    ...env.state.laya,
    phase: 'failed',
    error: 'Laya executable missing at /tmp/laya',
  }
  env.fireEvent.click(view.getByRole('button', { name: '重新连接' }))
  await env.waitFor(() => assert.match(view.getByRole('alert').textContent, /Laya executable missing/))
  assert.equal(view.queryByText('本地服务已重新连接'), null)
})

test('Settings exposes Claude Loop global DSH discipline modes, toggles and budget fields with progressive disclosure', async t => {
  const env = await setupUiEnv(t)
  const view = env.render(env.React.createElement(env.SettingsComponent, {
    ...env.settingsInject(),
    t: key => env.dictionaries.longTask.zh[key],
  }))

  await view.findByText('全局工具与额度纪律（DSH 整体调控）')
  const guardTab = view.getByRole('tab', { name: '硬护栏' })
  assert.equal(guardTab.getAttribute('aria-selected'), 'true', 'defaults to 1.11.0 hard guard mode')

  const statsSwitch = view.getByLabelText(/在任务回复末尾附上运行统计行/)
  assert.equal(statsSwitch.getAttribute('aria-checked') ?? String(statsSwitch.checked), 'true', 'reply stats enabled by default')

  const tokenInput = view.getByLabelText('单轮累计输入 Token 预算（0 为关闭）')
  assert.equal(tokenInput.value, '5000000')
  env.fireEvent.change(tokenInput, { target: { value: '3000000' } })
  env.fireEvent.blur(tokenInput)
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'saveLoop', loop: { disciplineTurnTokens: 3000000 } }))

  // Switch to observe: stats toggle stays visible, read-memory & call-limit fields hide
  env.fireEvent.click(view.getByRole('tab', { name: '仅观测' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'saveLoop', loop: { disciplineMode: 'observe' } }))
  assert.ok(view.getByLabelText(/在任务回复末尾附上运行统计行/))
  assert.equal(view.queryByLabelText('单轮工具调用上限（0 为不限）'), null)

  // Switch to off: all sub-controls collapse cleanly
  const offTabs = view.getAllByRole('tab', { name: '关闭' })
  env.fireEvent.click(offTabs.at(-1))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'saveLoop', loop: { disciplineMode: 'off' } }))
  assert.equal(view.queryByLabelText(/在任务回复末尾附上运行统计行/), null)

  // Sticky note toggle remains available under Claude Loop and persists via saveLoop
  const stickySwitch = view.getByLabelText(/启用本轮即时贴/)
  assert.equal(stickySwitch.getAttribute('aria-checked') ?? String(stickySwitch.checked), 'true')
  env.fireEvent.click(stickySwitch)
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'saveLoop', loop: { disciplineStickyEnabled: false } }))
})

test('LoopPanel renders live StickyNoteCard with TTL, supports inline user edit and one-click clear', async t => {
  const env = await setupUiEnv(t)
  const activeJob = makeJob({ phase: 'active', activeSince: Date.now() - 5000 })
  const stickyProjection = {
    note: {
      current: '修复支付回调幂等校验',
      next: '补齐集成测试',
      blocked: '缺少沙箱凭证',
      updatedAt: Date.now() - 120_000,
      ttlMs: 1_800_000,
      source: 'model',
      jobId: activeJob.jobId,
    },
  }

  const view = env.render(env.React.createElement(env.PanelComponent, {
    sessionId: 'sess-sticky',
    useProjection: key => (key === 'long-task-job' ? activeJob : key === 'claude-loop-flow' ? makeFlow() : key === 'claude-loop-sticky' ? stickyProjection : undefined),
    useSession: sel => sel({ openState: 'open' }),
    useSessionStatus: sel => sel(new Map()),
    useTabInfo: () => ({ tab: { actions: { close() {} } } }),
    ...env.panelInject(),
    t: key => env.dictionaries.loopFlow.zh[key],
  }))

  const card = view.container.querySelector('[data-sticky-card="active"]')
  assert.ok(card, 'renders active sticky card')
  assert.match(card.textContent, /本轮即时贴/)
  assert.match(card.textContent, /AI 游标/)
  assert.match(card.textContent, /修复支付回调幂等校验/)
  assert.match(card.textContent, /补齐集成测试/)
  assert.match(card.textContent, /缺少沙箱凭证/)

  // Inline edit -> save calls setSticky
  env.fireEvent.click(view.getByRole('button', { name: '编辑' }))
  const currentInput = view.getByPlaceholderText('当前正在推进的具体子步骤…')
  env.fireEvent.change(currentInput, { target: { value: '改为优先修单测' } })
  env.fireEvent.click(view.getByRole('button', { name: '保存' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), {
    op: 'setSticky',
    sessionId: 'sess-sticky',
    current: '改为优先修单测',
    next: '补齐集成测试',
    blocked: '缺少沙箱凭证',
  }))

  // One-click clear calls clearSticky
  env.fireEvent.click(view.getByRole('button', { name: '清除' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), {
    op: 'clearSticky',
    sessionId: 'sess-sticky',
  }))
})

test('0.7.0 Settings testGuard gate default, BudgetMeter cost cell, failedDimensions pills and testGuard report export', async t => {
  const env = await setupUiEnv(t)
  env.state.settings.testGuard = 'gate'
  const settingsView = env.render(env.React.createElement(env.SettingsComponent, {
    ...env.settingsInject(),
    t: key => env.dictionaries.longTask.zh[key],
  }))
  const gateTab = await settingsView.findByRole('tab', { name: '直接拦截' })
  assert.equal(gateTab.getAttribute('aria-selected'), 'true')
  env.fireEvent.click(settingsView.getByRole('tab', { name: '仅记录' }))
  await env.waitFor(() => assert.deepEqual(env.requests.at(-1), { op: 'saveReviewPolicy', testGuard: 'observe' }))
  settingsView.unmount()

  const pricedJob = makeJob({
    phase: 'active',
    testGuard: 'gate',
    acceptances: [],
    inputPerMillion: 2,
    outputPerMillion: 8,
    inputTokens: 100_000,
    outputTokens: 50_000,
    budget: {
      limits: { toolCalls: 100, minutes: 30, modelTokens: 1_000_000, cost: 2, assessments: 20, noProgress: 3 },
      extra: {},
      warned80: false,
    },
  })
  const flow = makeFlow({
    tasks: [{ id: 'T1', title: 'Fix discount', requirement: 'Use percent/100', status: 'completed', result: 'Fixed', evidenceIds: ['10'] }],
    reviews: [{
      seq: 20, turn: 2, step: 1, attempt: 0, at: 3000, threshold: 70, maxRepairs: 3, outcome: 'repair', error: null,
      stage: 'tasks', reviewer: 'laya',
      items: [{
        id: 'T1', title: 'Fix discount', requirement: 'Use percent/100', status: 'completed', result: 'Fixed', evidenceIds: ['10'],
        passed: false, reason: 'Weak rubric dimension(s): evidence (35.0% < 50%, short by 15.0 pts).', reused: false,
        failedDimensions: [{ dim: 'evidence', score: 0.35, floor: 0.5 }],
        testGuard: {
          mode: 'gate', addedTests: [], declaredEdits: [],
          undeclaredEdits: [{ path: 'tests/cart.test.js', category: 'test', status: 'M' }],
          weakening: [], skipDeltas: [], decision: 'blocked', reason: 'Modified undeclared test',
        },
        score: { rate: 0.78 },
      }],
      score: null,
    }],
  })
  const panelView = env.render(env.React.createElement(env.PanelComponent, {
    sessionId: 'sess-070',
    useProjection: key => (key === 'long-task-job' ? pricedJob : key === 'claude-loop-flow' ? flow : undefined),
    useSession: sel => sel({ openState: 'ready' }),
    useSessionStatus: sel => sel(new Map()),
    useTabInfo: () => ({ tab: { actions: { close() {} } } }),
    ...env.panelInject(),
    t: key => env.dictionaries.loopFlow.zh[key],
  }))
  assert.ok(panelView.getByText('预估费用'), 'BudgetMeter renders Est. cost cell when unit prices/cost budget exist')
  assert.ok(panelView.getByText('0.600 / 2.000'))
  assert.ok(panelView.container.querySelector('[data-failed-dimensions]'), 'renders failedDimensions pills')
  assert.match(panelView.container.querySelector('[data-failed-dimensions]').textContent, /执行证据 35% < 50%/)
  assert.ok(panelView.container.querySelector('[data-test-guard="blocked"]'), 'renders testGuard blocked badge')
})

test('clause feedback keeps each quotation, status and source together and hides superseded rows', async t => {
  const env = await setupUiEnv(t)
  const job = makeJob({phase: 'paused', acceptances: []})
  const task = {id:'T1', title:'积分函数', requirement:'按积分规则返回结果', status:'completed', result:'已提交', evidenceIds:['10']}
  const modelRows = [
    {requirement:'正整数乘三', status:'satisfied', source:'laya', checks:[{file:'acceptance/points.test.mjs',tests:['points(1) = 3']}]},
    {requirement:'负整数乘三', status:'unmet', source:'laya'},
    {requirement:'零返回零', status:'insufficient', source:'host', reason:'unbound_evidence'},
  ]
  const item = {...task, passed:false, reused:false, reason:'', score:{rate:.5, criterionResults:modelRows}}
  const review = {seq:20, turn:2, step:1, attempt:1, at:2500, threshold:70, maxRepairs:3,
    outcome:'repair', error:null, reviewer:'laya', stage:'tasks', items:[item], score:null}
  const flow = makeFlow({tasks:[task], reviews:[review]})
  const props = {sessionId:'clause-panel', useProjection:key=>key==='long-task-job'?job:key==='claude-loop-flow'?flow:undefined,
    useSession:select=>select({openState:'ready'}), useSessionStatus:select=>select(new Map()),
    useTabInfo:()=>({tab:{actions:{close(){}}}}), ...env.panelInject(), t:key=>env.dictionaries.loopFlow.zh[key]}
  const element = () => env.React.createElement(env.PanelComponent, props)
  const view = env.render(element())
  const group = () => view.getByRole('region',{name:'逐条验收'})
  const rows = () => env.within(group()).getAllByRole('listitem').map(row=>row.textContent)
  assert.deepEqual(rows(), ['正整数乘三满足Laya 判断（参考）查看已执行的测试acceptance/points.test.mjspoints(1) = 3','负整数乘三不满足Laya 判断（参考）','零返回零证据不足宿主检查缺少与这条要求对应的独立验收回执。'])
  item.score = null
  item.hostCriterionResults = [{requirement:'负整数乘三',status:'unmet',source:'host',detail:'points(-3) 实际 -6，期望 -9'}]
  view.rerender(element())
  assert.deepEqual(rows(), ['负整数乘三不满足宿主检查points(-3) 实际 -6，期望 -9'])
  job.phase = 'done'
  view.rerender(element())
  env.fireEvent.click(view.getByRole('button',{name:'导出报告'}))
  job.phase = 'paused'
  assert.match(await env.downloads[0].text(), /逐条验收[\s\S]*不满足 · 宿主检查 — 负整数乘三[\s\S]*实际 -6，期望 -9/)
  flow.taskSeq = 21
  view.rerender(element())
  assert.equal(view.container.querySelector('[aria-label="逐条验收"]'),null)

  flow.reviews = [{...review, seq:22, stage:'overall', items:[], hostCriterionResults:item.hostCriterionResults}]
  view.rerender(element())
  assert.deepEqual(Array.from(view.container.querySelectorAll('[aria-label="逐条验收"] li'), row=>row.textContent), ['负整数乘三不满足宿主检查points(-3) 实际 -6，期望 -9'])
  job.revalidating = ['T1']
  view.rerender(element())
  assert.equal(view.container.querySelector('[aria-label="逐条验收"]'),null)
  flow.taskSeq = 23
  flow.reopenedByReviewSeq = 22
  view.rerender(element())
  assert.equal(view.container.querySelectorAll('[aria-label="逐条验收"] li').length,1)
  job.revalidating = []
  flow.reopenedByReviewSeq = null
  flow.reviews = [{...review, items:[{...item, hostCriterionResults:undefined}], seq:23}]
  view.rerender(element())
  assert.equal(view.container.querySelector('[aria-label="逐条验收"]'),null)
})

test('completion details and Markdown export show host decisions and separate Laya advice', async t => {
  const env=await setupUiEnv(t)
  const note='Laya 40.0%: evidence gap'
  const base=makeJob({phase:'done'})
  const job={...base,acceptances:base.acceptances.map((item,index)=>({...item,basis:'deterministic',concerns:index ? [] : [note]}))}
  const sample=makeFlow()
  const flow={...sample,tasks:sample.tasks.slice(0,2),
    reviews:[{stage:'overall',basis:'deterministic',outcome:'passed',concerns:['Laya timeout'],score:null}]}
  const view=env.render(env.React.createElement(env.PanelComponent,{
    sessionId:'decision',useProjection:key=>key==='long-task-job'?job:key==='claude-loop-flow'?flow:undefined,
    useSession:select=>select({openState:'ready'}),useSessionStatus:select=>select(new Map()),
    useTabInfo:()=>({tab:{actions:{close(){}}}}),...env.panelInject(),t:key=>env.dictionaries.loopFlow.zh[key],
  }))
  env.fireEvent.click(view.getByRole('button',{name:'查看明细'}))
  const dialog=view.getByRole('dialog')
  assert.match(dialog.textContent,/宿主执行的检查/)
  assert.match(dialog.textContent,/Laya 复核意见.*40\.0%.*Laya timeout/)
  env.fireEvent.click(env.within(dialog).getByRole('button',{name:'导出报告'}))
  assert.match(await env.downloads[0].text(),/宿主执行的检查[\s\S]*Laya 复核意见[\s\S]*40\.0%[\s\S]*Laya timeout/)
})
