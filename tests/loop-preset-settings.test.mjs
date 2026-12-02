import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import {dshSource} from '../scripts/dsh-source.mjs'
import {presets} from '../src/client/presets.ts'

const require = createRequire(resolve(dshSource, 'packages/client/web/package.json'))

async function fixture(t) {
  const {JSDOM} = require('jsdom')
  const dom = new JSDOM('<main></main>', {url:'http://localhost'})
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  const React = require('react')
  const {render, fireEvent, waitFor, cleanup, act} = require('@testing-library/react')
  t.after(() => { cleanup(); dom.window.close(); delete globalThis.window; delete globalThis.document })
  let client, Settings, inject, dictionary, stepDefinition, StepRow, stepCopy
  dom.window.__ModuleLoader__ = {load(value) {client = value.factory(require)}}
  vm.runInNewContext(readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8'), {
    window:dom.window, document:dom.window.document, navigator:dom.window.navigator,
    HTMLElement:dom.window.HTMLElement, HTMLButtonElement:dom.window.HTMLButtonElement,
    HTMLInputElement:dom.window.HTMLInputElement, Element:dom.window.Element, Node:dom.window.Node,
    MutationObserver:dom.window.MutationObserver, getComputedStyle:dom.window.getComputedStyle.bind(dom.window),
    requestAnimationFrame:cb=>setTimeout(cb,0), cancelAnimationFrame:clearTimeout,
    queueMicrotask,setTimeout,clearTimeout,setInterval,clearInterval,
  })
  const f = {
    loop:{...presets[1].values,scope:'all',confirmPlan:false,deferMcpTools:true,layaReviewMaxRepairs:0,layaReviewTimeoutMs:5000,layaReviewStallRounds:0},
    settings:{independentReview:true,nonCodingMode:'direct',reviewerArbitration:false,reviewerArbitrationMargin:5,
      autoDelegate:true,maxDelegates:3,threshold:70,noProgressLimit:3,maxToolCalls:100,maxAssessments:20,maxMinutes:30,maxModelTokens:10000,maxCost:0,inputPerMillion:0,outputPerMillion:0},
    reviewer:{settings:{backend:'laya',endpoint:'https://fixture.invalid/review',model:'test',timeoutMs:5000,codeEvidence:false,
      subagentProvider:'',subagentModelProvider:'',subagentModel:''},credentialConfigured:true,phase:'ready'},
    laya:{settings:{enabled:false,launcher:'/tmp/fixture',device:'auto',models:['multi'],preload:false,offline:true,timeoutMs:5000},phase:'disabled',tools:[]},
    writes:[], beforeWrite:undefined,
  }
  const snapshot = () => structuredClone({settings:f.settings,loop:f.loop,reviewer:f.reviewer})
  const success = value => ({ok:true,value})
  const ctx = {
    effect:fn => fn(), inject:(_services, fn) => fn(ctx),
    locale:{register(ns, value) {if (ns === 'longTask') dictionary = value.zh; if (ns === 'longTaskStep') stepCopy = value}, bind:() => key => dictionary[key]},
    uiConversation:{events:{register(definition) {stepDefinition = definition}}},
    sidebarRightTabs:{register() {}},
    slots:{inject:(_name, fn) => fn(), register(slot, component) {
      if (slot.name === 'settings.section') {Settings = component; inject = slot.inject}
      if (slot.key === 'long-task-step-action') StepRow = component
    }},
    remote:{$mount(){},longTasks:{async request(request) {
      if (request.op === 'settings') return success(snapshot())
      const r = structuredClone(request)
      f.writes.push(r)
      if (f.beforeWrite) await f.beforeWrite(r)
      if (r.op === 'saveLoop') Object.assign(f.loop,r.loop)
      else if (r.op === 'saveReviewPolicy') {
        const {op,enabled,...fields} = r
        Object.assign(f.settings,fields)
        if (enabled !== undefined) f.settings.independentReview = enabled
      } else if (r.op === 'save') {
        const {op,...patch} = r, next = {...f.settings,...patch}
        if (next.maxCost > 0 && (!next.inputPerMillion || !next.outputPerMillion)) throw Error('unit prices required')
        Object.assign(f.settings,patch)
      } else if (r.op === 'patchReviewer') {
        if (r.reviewer.endpoint && r.reviewer.endpoint !== f.reviewer.settings.endpoint && !r.apiKey) throw Error('new endpoint requires a key')
        Object.assign(f.reviewer.settings,r.reviewer)
      } else throw Error('Unexpected action ' + r.op)
      return success(snapshot())
    }},laya:{async status() {return success(structuredClone(f.laya))},async save(patch) {
      f.writes.push({op:'laya',...structuredClone(patch)})
      Object.assign(f.laya.settings,patch)
      return success(structuredClone(f.laya))
    }}},
  }
  await client.apply(ctx)
  let view
  const open = async () => {
    view = render(React.createElement(Settings, {...inject(),t:key=>dictionary[key]}))
    await view.findByRole('button', {name:/长任务不打断/})
  }
  const label = key => view.getByLabelText(dictionary[key])
  const edit = (key,value) => fireEvent.change(label(key),{target:{value:String(value)}})
  const blur = key => fireEvent.blur(label(key))
  const button = name => view.getByRole('button',{name:new RegExp(name)})
  const groupOf = key => label(key).closest('label').parentElement
  await open()
  const renderStep = (node, language) => render(React.createElement(StepRow, {node,t:key=>stepCopy[language][key]}))
  return {f,open,label,edit,blur,button,groupOf,waitFor,fireEvent,act,view:()=>view,stepDefinition,renderStep}
}

test('review signal modes persist and an empty percentage removes its gate', async t => {
  const {view, f, fireEvent, waitFor, edit, blur} = await fixture(t)
  fireEvent.click(view().getByRole('tab',{name:'仅观察'}))
  await waitFor(() => assert.equal(f.writes.at(-1)?.reviewerSignals,'observe'))
  assert.equal(f.writes.at(-1).op,'saveReviewPolicy')
  assert.ok(view().getByText('记录并显示，不影响通过'))
  fireEvent.click(view().getByRole('tab',{name:'参与验收'}))
  edit('signal_consistency',50); blur('signal_consistency')
  await waitFor(() => assert.equal(f.settings.reviewerSignalGates.consistency,0.5))
  edit('signal_consistency',''); blur('signal_consistency')
  await waitFor(() => assert.deepEqual(f.settings.reviewerSignalGates,{}))
})

test('a silent tool batch replays as one localized chat row before the tools', async t => {
  const {stepDefinition:d,renderStep} = await fixture(t)
  const data = {sourceSeq:18,actions:[{kind:'readFile',detail:'first.txt'},{kind:'command',detail:'核对文件数'}],remaining:0}
  const event = {seq:21,type:'plugin:long-task/step-action',ignorable:true,data}
  assert.equal(d.match({...event,ignorable:false}),null)
  assert.equal(d.match({...event,data:{...data,sourceSeq:22}}),null)
  assert.equal(d.match({...event,data:{...data,actions:[{kind:'unknown',detail:'x'}]}}),null)
  const start = {event,location:{kind:'step'},...d.match(event)}
  const state = d.start({},start)
  const node = d.buildViewNode({id:start.id,key:'step:'+start.id,state,start})
  assert.equal(node.anchorSeq,18)
  assert.equal(node.groupTree,'turn')
  assert.equal(node.visibility,'visible')
  const first = renderStep(node,'zh')
  assert.equal(first.container.querySelector('[data-long-task-step-action]').textContent,'本步计划 读取文件 first.txt · 核对文件数')
  first.unmount()
  const again = renderStep(node,'en')
  assert.equal(again.container.querySelectorAll('[data-long-task-step-action]').length,1)
  assert.match(again.container.textContent,/Next action Read first.txt/)
})

test('all setting sections persist through ordinary controls and reopening; keys commit only when complete', async t => {
  const {f,open,label,edit,blur,button,groupOf,waitFor,fireEvent,act,view} = await fixture(t)
  assert.equal(view().queryByText('保存全部设置'),null)
  const change = async (key,value,expected) => {
    edit(key,value); blur(key)
    await waitFor(() => assert.match(groupOf(key).textContent,/已保存/))
    assert.deepEqual(f.writes.at(-1),expected)
  }
  assert.equal(view().queryByLabelText(/主模型边界仲裁/),null)
  await change('reviewerRole','gate',{op:'saveReviewPolicy',reviewerRole:'gate'})
  await change('nonCodingMode','selfCheck',{op:'saveReviewPolicy',nonCodingMode:'selfCheck'})
  assert.equal(f.settings.independentReview,true)
  await change('maxDelegates',2,{op:'saveReviewPolicy',maxDelegates:2})
  await change('threshold',66,{op:'save',threshold:66})
  await change('device','cpu',{op:'laya',device:'cpu'})
  fireEvent.click(label('confirmPlan'))
  await waitFor(() => assert.equal(f.loop.confirmPlan,true))
  assert.deepEqual(f.writes.at(-1),{op:'saveLoop',loop:{confirmPlan:true}})
  await change('loopScope','long',{op:'saveLoop',loop:{scope:'long'}})
  await change('reviewerBackend','subagent',{op:'patchReviewer',reviewer:{backend:'subagent'}})
  edit('subagentModel','fir'); edit('subagentModel','first')
  await waitFor(() => assert.equal(f.reviewer.settings.subagentModel,'first'),{timeout:1800})
  assert.equal(f.writes.filter(r => r.reviewer?.subagentModel).length,1)
  await change('reviewerBackend','jev',{op:'patchReviewer',reviewer:{backend:'jev'}})
  const nextEndpoint = 'https://second.invalid/review'
  edit('endpoint',nextEndpoint); blur('endpoint')
  await waitFor(() => assert.match(groupOf('endpoint').textContent,/未保存/))
  const beforeKey = f.writes.length
  edit('apiKey','fixture')
  await act(() => new Promise(r => setTimeout(r,700)))
  assert.equal(f.writes.length,beforeKey)
  edit('apiKey','fixture-complete'); fireEvent.keyDown(label('apiKey'),{key:'Enter'})
  await waitFor(() => assert.equal(f.reviewer.settings.endpoint,nextEndpoint))
  assert.deepEqual(f.writes.at(-1),{op:'patchReviewer',reviewer:{endpoint:nextEndpoint},apiKey:'fixture-complete'})
  assert.equal(label('apiKey').value,'')
  edit('maxToolTurns',17)
  view().unmount()
  await open()
  await waitFor(() => assert.equal(label('maxToolTurns').value,'17'))
  assert.equal(label('loopScope').value,'long')
  assert.equal(label('maxDelegates').value,'2')
  assert.equal(label('threshold').value,'66')
  assert.match(view().getByText('当前生效',{exact:false}).textContent,/自定义/)
  assert.ok(!f.writes.some(r => r.op.includes('test') || r.op === 'reconnect'))
  assert.ok(button('省钱模式'))
})

test('rapid preset selections serialize, the checkmark follows acknowledged writes and errors are retryable in place', async t => {
  const {f,edit,label,button,groupOf,waitFor,fireEvent,view} = await fixture(t)
  const pressed = name => button(name).getAttribute('aria-pressed')
  let rejectWrite
  f.beforeWrite = () => new Promise((_resolve,reject) => {rejectWrite = reject})
  fireEvent.click(button('省钱模式'))
  assert.equal(pressed('长任务不打断'),'true')
  assert.ok(view().getByText('正在保存…'))
  f.beforeWrite = undefined
  rejectWrite(Error('disk offline'))
  await waitFor(() => assert.match(view().getByRole('alert').textContent,/disk offline/))
  assert.equal(pressed('长任务不打断'),'true')
  fireEvent.click(button('重试'))
  await waitFor(() => assert.equal(pressed('省钱模式'),'true'))
  let finish
  f.beforeWrite = () => new Promise(r => {finish = r})
  fireEvent.click(button('稳妥复核')); fireEvent.click(button('长任务不打断'))
  assert.equal(pressed('省钱模式'),'true')
  assert.deepEqual(f.writes.at(-1).loop,{...presets[3].values})
  f.beforeWrite = undefined; finish()
  await waitFor(() => assert.equal(pressed('长任务不打断'),'true'))
  assert.deepEqual(f.writes.at(-1).loop,{...presets[1].values})
  const count = f.writes.length
  edit('maxToolTurns','')
  assert.match(groupOf('maxToolTurns').textContent,/未保存/)
  assert.equal(f.writes.length,count)
  fireEvent.click(button('省心默认'))
  await waitFor(() => assert.equal(pressed('省心默认'),'true'))
  assert.equal(label('maxToolTurns').value,'30')
  assert.ok(!groupOf('maxToolTurns').textContent.includes('未保存'))
})

test('a rejected cost budget is retained until both prices are valid, while another section can save', async t => {
  const {f,edit,blur,label,groupOf,waitFor} = await fixture(t)
  edit('cost',9); blur('cost')
  await waitFor(() => assert.match(groupOf('cost').textContent,/unit prices required/))
  assert.equal(f.settings.maxCost,0)
  edit('minutes',43); blur('minutes')
  await waitFor(() => assert.equal(f.settings.maxMinutes,43))
  assert.equal(label('cost').value,'9')
  edit('inputPrice',1); blur('inputPrice')
  await waitFor(() => assert.match(groupOf('inputPrice').textContent,/未保存/))
  edit('outputPrice',2); blur('outputPrice')
  await waitFor(() => assert.match(groupOf('outputPrice').textContent,/已保存/))
  assert.deepEqual(f.writes.at(-1),{op:'save',maxCost:9,inputPerMillion:1,outputPerMillion:2})
  assert.equal(f.settings.maxCost,9)
})
