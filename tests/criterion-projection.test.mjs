import assert from 'node:assert/strict'
import test from 'node:test'
import {createRequire, registerHooks} from 'node:module'
import {join} from 'node:path'
import {dshSource} from '../scripts/dsh-source.mjs'

const sdk = createRequire(join(dshSource, 'packages/core/agent/package.json'))
const session = sdk.resolve('@deepseek-ai/dsh-session')
const hooks = registerHooks({resolve(name, context, next) {
  return next(name === '@deepseek-ai/dsh-session' ? session : name, context)
}})
const {emptyLoopFlow, foldLoopFlow, loopFlowSchema} = await import('../src/panel/projection.ts')
hooks.deregister()

const task = {id:'T1',title:'Points',requirement:'Zero returns zero',result:'tested',status:'completed',evidenceIds:[]}
const host = {requirement:task.requirement,status:'unmet',source:'host',detail:'actual 3, expected 0'}
const uncited = {...host, status:'insufficient',reason:'unbound_evidence'}
delete uncited.detail
const notice = (seq, source) => ({seq,type:'user/message',surfaceOp:'append',time:seq,data:{source}})
const update = (seq, fields) => notice(seq,{kind:'laya-task-list',turn:1,tasks:[task],...fields})
const review = (seq, fields) => notice(seq,{kind:'laya-completion-review',review:{
  turn:1,attempt:1,at:seq,threshold:70,maxRepairs:4,outcome:'repair',reviewer:'laya',stage:'overall',
  error:'frozen check failed',hostCriterionResults:[host],score:null,...fields}})
const apply = (state, event) => loopFlowSchema.parse(foldLoopFlow(state,event,5))

test('legacy loop summaries publish lossless JSON and retain an existing reopen sequence', () => {
  const legacyState = emptyLoopFlow()
  delete legacyState.reopenedByReviewSeq
  const start = { type: 'turn/start', seq: 1, time: 1, data: { turn: 1 } }

  const restored = apply(legacyState, start)
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), restored)
  assert.equal(restored.reopenedByReviewSeq, null)
  assert.equal(apply({ ...legacyState, reopenedByReviewSeq: 0 }, start).reopenedByReviewSeq, 0)
})

test('projection carries clause receipts through the specific overall reopen and expires them on later task updates', () => {
  let flow = apply(emptyLoopFlow(),{type:'turn/start',seq:1,time:1,data:{turn:1}})
  flow = apply(flow,review(2,{}))
  assert.deepEqual(flow.reviews[0].hostCriterionResults,[host])
  flow = apply(flow,update(3,{repairAnalysis:'frozen check failed',reopenedByOverallCheck:true}))
  assert.equal(flow.reopenedByReviewSeq,2)
  flow = apply(flow,update(4,{}))
  assert.equal(flow.reopenedByReviewSeq,null)
  flow = apply(flow,review(5,{stage:'tasks',hostCriterionResults:undefined,items:[
    {...task,passed:false,reused:false,reason:'gap',score:{rate:.4,criterionResults:[uncited]}}
  ]}))
  assert.deepEqual(flow.reviews.at(-1).items[0].score.criterionResults,[uncited])
  flow = apply(flow,update(6,{repairAnalysis:'frozen check failed',reopenedByOverallCheck:true}))
  assert.equal(flow.reopenedByReviewSeq,null)
})
