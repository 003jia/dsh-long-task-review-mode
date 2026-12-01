import assert from 'node:assert/strict'
import test from 'node:test'
import {parsePlan, planTemplate, revisedTasks} from '../src/loop/plan-file.ts'

const spec=id=>({id,title:id,taskType:'execution',requirement:'Deliver '+id,deliverables:[id],evidence:['receipt'],affectedPaths:[id],dependsOn:[],critical:true,checks:[]})
const original={format:'claude-loop-plan/v1',revision:1,goal:'Text export',scope:'Text protocol',tasks:[spec('A'),spec('B'),spec('C')],
  changes:[],exceptions:{recoverable:'retry',revisePlan:'revise',blocked:'pause'}}
const next=(tasks,ids)=>({...original,revision:2,goal:'JSON export',scope:'JSON protocol',tasks,
  changes:[{revision:2,reason:'Human changed the protocol',affectedTaskIds:ids}]})
const render=plan=>'```json\n'+JSON.stringify(plan)+'\n```\n'

test('malformed change entries include a readable field path and revision example', () => {
  assert.throws(() => parsePlan(render({...original, revision: 2, changes: ['tighten A']}), 20),
    error => /changes\[0\]/.test(error.message) && /affectedTaskIds/.test(error.message) && !/"code"/.test(error.message))
  assert.match(planTemplate, /affectedTaskIds/)
  assert.throws(() => parsePlan(render({...original, tasks: [{...spec('A'), affectedPaths: 0}]}), 20),
    /tasks\[0\]\.affectedPaths/)
})

test('only a human feedback revision can replace an existing goal and remove named unfinished work',()=>{
  const proposal=next([spec('A'),{...spec('B'),requirement:'Write JSON'}],['B','C'])
  assert.throws(()=>revisedTasks(original,proposal),/Preserve the accepted goal/)
  const updated=parsePlan(render(proposal),20,original)
  assert.deepEqual(revisedTasks(original,updated,new Set(['A'])),['B'])
  assert.deepEqual(parsePlan(render(proposal),20,updated),updated)
})

test('a revision protects approved history and rejects undeclared changes or a stale revision',()=>{
  assert.throws(()=>revisedTasks(original,next([spec('B'),spec('C')],['A']),new Set(['A'])),/approved item A/)
  assert.throws(()=>revisedTasks(original,next([spec('A'),{...spec('B'),requirement:'JSON'},spec('C')],['C']),new Set()),/changed task B/)
  assert.throws(()=>revisedTasks(original,original,new Set(['A'])),/next plan revision/)
})

test('a corrected approved item is re-evaluated individually and a new ID must be declared',()=>{
  const proposal=next([{...spec('A'),requirement:'Verify UTF-8'},spec('B'),spec('C')],['A'])
  assert.deepEqual(revisedTasks(original,proposal,new Set(['A','B'])),['A'])
  assert.throws(()=>revisedTasks(original,next([...original.tasks,spec('D')],['C']),new Set()),/added task D/)
})
