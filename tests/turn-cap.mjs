/** Drive two real Loader/Agent turns with a deterministic model and a file on the local filesystem. */
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {formalRequire, nativeExecutorPackages} from './formal-imports.mjs'

const sdk = name => import(formalRequire.resolve('@deepseek-ai/' + name))
const {Context} = await sdk('cordis')
const {LlmAdapter, ToolCallId, createUserMessage} = await sdk('dsh-llm')
const {mountRootInclude, readProfilePatches} = await sdk('dsh-app-boot')
const root = realpathSync(mkdtempSync(join(tmpdir(), 'dsh-turn-cap-')))
const ctx = new Context()
const handles = []
const task = {id: 'T1', title: 'Inspect inputs', requirement: 'Read the fixture file.', status: 'pending', result: '', evidenceIds: []}

class ScriptedModel extends LlmAdapter {
  frames = []
  nextFrame = 0

  async resolveModel(provider, id) { return {provider, id, name: id, inputModalities: ['text']} }
  async *stream() {
    const index = this.nextFrame++
    const frame = this.frames[index]
    assert.ok(frame, 'Another model step was admitted after the expected stop')
    const [name, args] = frame
    const id = ToolCallId('cap-' + index)
    const block = {type: 'tool-call', id, name, arguments: JSON.stringify(args)}
    yield {type: 'block-start', index: 0, blockType: 'tool-call'}
    yield {type: 'tool-call-delta', index: 0, id, name, argumentsDelta: block.arguments}
    yield {type: 'block-end', index: 0, block}
    yield {type: 'finish', reason: {kind: 'tool-calls'}}
  }
}

async function mount() {
  ctx.baseUrl = pathToFileURL(root + '/').href
  mkdirSync(join(root, 'home'))
  const patchPath = join(root, 'cordis.patch.yml'), installAnchor = join(root, 'package.json')
  ctx.provide('profileContext', {home: join(root,'home'), dir: root, name: 'fixture', cwd: root, patchPath, installAnchor, startedBundles: [], overlays: [], overlayPaths: []})
  await ctx.plugin((await sdk('cordis-plugin-loader')).default).await()
  ctx.loader.builtins.group = (await sdk('cordis-plugin-group')).default
  ctx.loader.builtins.include = (await sdk('cordis-plugin-include')).default
  const core = ['dsh-llm', 'dsh-session', 'dsh-session-projection', 'dsh-system-prompt', 'dsh-tools',
    ...nativeExecutorPackages, 'dsh-agent', 'dsh-agent-loop', 'dsh-typert-registry', 'dsh-api-remote-access',
    'dsh-api-gateway', 'dsh-config-editor', 'dsh-settings', 'dsh-agent-preset-registry']
  const rows = core.map(id => ({id, name: '@deepseek-ai/'+id,
    ...(id === 'dsh-agent-loop' ? {config:{agents:[]}} : id === 'dsh-agent-preset-registry' ? {config:{default:'standard'}} : {})}))
  rows.push(
    {id:'persist', name:'@deepseek-ai/dsh-session-persistence-jsonl', config:{root:join(root,'sessions'),compression:'none'}},
    {id:'fs', name:'@deepseek-ai/dsh-fs-local', config:{cwd:root}},
    {id:'cwd', name:'@deepseek-ai/dsh-working-directory', config:{defaultDirectory:root}},
    {id:'files', name:'@deepseek-ai/dsh-tool-fs'},
    {id:'standard', name:'@deepseek-ai/dsh-agent-preset', config:{id:'standard',plugins:[]}},
    {id:'long-task', name:process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname,'../lib/index.js'),
      config:{independentReview:false,loop:{maxToolTurns:3,scope:'all',disciplineMode:'off'}}},
  )
  const bundle = join(root, 'node_modules/@fixture/runtime')
  mkdirSync(bundle, {recursive:true})
  writeFileSync(join(bundle, 'package.json'), JSON.stringify({name:'@fixture/runtime', version:'1.0.0', dsh:{bundle:{patch:'./cordis.patch.yml'}}}))
  writeFileSync(join(bundle, 'cordis.patch.yml'), JSON.stringify([{insert:rows}]))
  writeFileSync(installAnchor, JSON.stringify({private:true, dependencies:{'@fixture/runtime':'1.0.0'}, dsh:{profile:{bundles:['@fixture/runtime']}}}))
  writeFileSync(patchPath, '[]')
  writeFileSync(join(root, 'cordis.yml'), '[]')
  await mountRootInclude(ctx, join(root,'cordis.yml'), readProfilePatches('dsh', ctx.profileContext))
  await ctx.loader.await()
}

const model = new ScriptedModel()
const reads = Array.from({length:5}, () => ['read', {file_path:'fixture.txt'}])

async function run(sessionId, isLong) {
  const h = await ctx.agents.create({sessionId,meta:{cwd:root,agentPreset:'standard'},agentOptions:{provider:'fixture',model:'fixture'},
    setup:async child => {await ctx.agentPresets.mount(child,'standard')}})
  handles.push(h)
  const agent = h.agent
  if (isLong) await ctx.agentPresets.select(agent, 'long-task')
  const notices = [], results = [], ended = []
  let atFifth
  model.nextFrame = 0
  model.frames = isLong ? [['loop_tasks',{kind:'coding', reason:'Verify a code fixture', tasks:[task]}], ...reads.slice(0,4)] : reads
  let finish
  const done = new Promise(yes => {finish = yes})
  const off = ctx.on('session/event', (session, event) => {
    if (session.id !== sessionId) return
    if (event.type === 'user/message' && event.data.source.kind === 'claude-loop-alignment') {
      notices.push(event.data.content.filter(block => block.type === 'text').map(block => block.text).join('\n'))
    }
    if (event.type === 'tool/result') {
      results.push(event.data.message)
      if (isLong && results.length === 5) {
        atFifth = {phase:ctx.longTasks.state(session).phase, ended:ended.length, turn:event.data.turn}
        agent.cancel({kind:'user'})
      }
    }
    if (event.type === 'turn/end') {ended.push(event.data.reason.kind); finish()}
  })
  let timer
  try {
    agent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'Inspect the input fixture for this coding task.'}]}))
    await Promise.race([done, new Promise((_, reject) => {timer = setTimeout(() => reject(new Error('Timed out waiting for turn/end')), 10_000)})])
    await agent.whenIdle()
  } finally { clearTimeout(timer); off() }
  return {notices, results, ended, atFifth, modelRequests:model.nextFrame}
}

try {
  writeFileSync(join(root,'fixture.txt'), 'fixture contents\n')
  await mount()
  ctx.llm.registerAdapter(['fixture'], model)
  const ordinary = await run('cap-ordinary', false)
  assert.match(ordinary.notices.join('\n'), /Give the final answer now/)
  assert.equal(ordinary.modelRequests, 4, 'ordinary sessions admit the stop message once and reject the next model step')
  assert.equal(ordinary.results.length, 4)
  assert.ok(ordinary.results.every(result => !result.isError))
  const active = await run('cap-long', true)
  assert.match(active.notices.join('\n'), /\[turn budget\].*loop_tasks\.taskUpdate/)
  assert.doesNotMatch(active.notices.join('\n'), /Give the final answer now/)
  assert.equal(active.results.length, 5, 'all five calls must have a durable result in the same turn')
  assert.ok(active.results.every(result => !result.isError), JSON.stringify(active.results))
  assert.deepEqual(active.atFifth, {phase:'active', ended:0, turn:1})
  console.log('Long tasks checkpoint after three tool steps and still complete five calls in one turn. Ordinary sessions keep the stop cap.')
} finally {
  for (const handle of handles.reverse()) await handle.dispose()
  await ctx.fiber.dispose()
  rmSync(root, {recursive:true, force:true})
}
