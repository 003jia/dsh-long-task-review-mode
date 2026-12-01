import {fileContentCheck} from './support/fixture-contract.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {feedbackCall} from './feedback-call.mjs'

const markdown=doc=>'# Plan\n\n```json\n'+JSON.stringify(doc)+'\n```\n'

export async function verifyFeedbackRevision({ctx,root,create,run,call,doc,stateOf}) {
  const agent=await create('feedback-revision'), view=()=>ctx.claudeCompletionReviews.reviewOf(agent.session)
  const one={...doc.tasks[0],id:'A',behaviorChecks:fileContentCheck(root,'base artifact','base.txt','base'),affectedPaths:['base.txt'],deliverables:['base.txt']}
  const two={...one,id:'B',behaviorChecks:fileContentCheck(root,'text export','export.txt','plain'),title:'Plain export',affectedPaths:['export.txt'],deliverables:['export.txt'],dependsOn:['A']}
  const original={...doc,goal:'Export the report as plain text',scope:'Base and text export',tasks:[one,two]}
  const revised={...original,revision:2,goal:'Export the report as JSON',scope:'Base and JSON export',
    tasks:[one,{...two,behaviorChecks:fileContentCheck(root,'换成 JSON','export.json','{"ok":true}\n'),title:'JSON export',requirement:'Produce valid JSON',affectedPaths:['export.json'],deliverables:['export.json']}],
    changes:[{revision:2,reason:'The human changed the requested export format.',affectedTaskIds:['B']}]}
  const submit=(id,result)=>request=>{
    const receipt=stateOf(request).receipts.filter(r=>r.text.includes('write: OK')).at(-1)
    assert.ok(receipt)
    return {name:'loop_tasks',args:{taskUpdate:{id,status:'completed',result,evidenceIds:[receipt.id]}}}
  }
  const old=await run(agent,'Build the report exporter with a base artifact and a text export.',[
    call('loop_tasks',{kind:'coding',reason:'Implement report export.'}),
    call('write',{file_path:'plan.md',content:markdown(original)}),call('loop_tasks',{planPath:'plan.md'}),
    call('write',{file_path:'base.txt',content:'base'}),call('loop_tasks',{view:'full'}),submit('A','Base ready.'),
    ()=>{agent.cancel ? agent.cancel({kind:'user'}) : agent.abort();return {text:'Paused after the base artifact.'}},
  ],'aborted')
  assert.equal(old.phase,'paused');assert.equal(old.acceptances.length,1)
  const initialApproval=old.acceptances[0]

  await run(agent,'先说说做到哪里了，等我看完再动。',[
    req=>feedbackCall(req,'discuss','The human asks only for status and withholds permission to proceed.'),
    call('fixture_lookup'),()=>({text:'基础文件已经验收，导出还没做。'}),
  ],'completed',[/GUARD_DENIED/])
  assert.equal(ctx.longTasks.state(agent.session).phase,'paused')
  assert.equal(view().plan.document.revision,1)

  const feedback='基础那一份就这样。导出给机器读，文件换成 JSON，文本版可以去掉了。'
  const result=await run(agent,feedback,[
    call('loop_tasks',{feedback:{id:'outdated',action:'new',kind:'coding',reason:'obsolete decision'}}),
    req=>{
      const decision=feedbackCall(req,'revise','The same report exporter now needs JSON for its unfinished second item.')
      return {...decision,args:{...decision.args,view:'full',kind:'non_coding',taskUpdate:{id:'B',status:'completed',result:'stale',evidenceIds:[]}}}
    },
    ()=>{assert.equal(ctx.longTasks.state(agent.session).jobId,old.jobId);assert.equal(view().tasks[1].status,'pending')
      assert.ok(view().requirement.endsWith(feedback));assert.equal(view().revisionPending,true);return {name:'fixture_lookup',args:{}}},
    call('loop_tasks',{planPath:'plan.md'}),
    call('write',{file_path:'plan.md',content:markdown(revised)}),call('loop_tasks',{planPath:'plan.md'}),
    ()=>{assert.equal(view().plan.document.revision,2);assert.equal(view().revisionPending,false);assert.equal(view().assessments.A.passed,true)
      return {name:'write',args:{file_path:'export.json',content:'{"ok":true}\n'}}},
    call('loop_tasks',{view:'full'}),submit('B','JSON export verified.'),()=>({text:'The base and JSON export are ready.'}),
  ],'completed',[/stale/i,/GUARD_DENIED.*existing plan/,/next plan revision/])
  assert.equal(result.phase,'done');assert.equal(result.jobId,old.jobId)
  assert.deepEqual(result.acceptances.map(a=>a.taskId),['A','B']);assert.deepEqual(result.acceptances[0],initialApproval)
  assert.equal(view().requirement.split(feedback).length,2);assert.equal(JSON.parse(readFileSync(join(root,'export.json'),'utf8')).ok,true)

  await ctx.longTasks.request({op:'saveReviewPolicy',enabled:false})
  const self=await create('self-feedback'), selfView=()=>ctx.claudeCompletionReviews.reviewOf(self.session)
  const ordinary=spec=>({id:spec.id,title:spec.title,requirement:spec.requirement,dependsOn:spec.dependsOn,affectedPaths:spec.affectedPaths,
    critical:true,status:'pending',result:'',evidenceIds:[]})
  const approve=id=>call('loop_tasks',{selfReview:{stage:'tasks',taskId:id,rate:95,reason:'Verified the fixture.',criticalSatisfied:true}})
  const stop=agent=>()=>{agent.cancel ? agent.cancel({kind:'user'}) : agent.abort();return {text:'Fixture checkpoint.'}}
  const selfInitial=await run(self,'Produce a base and a plain-text report.',[
    call('loop_tasks',{kind:'coding',reason:'Implement the reports.'}),call('loop_tasks',{tasks:[ordinary(one),ordinary(two)]}),
    call('loop_tasks',{taskUpdate:{id:'A',status:'completed',result:'Verified base.',evidenceIds:[]}}),approve('A'),stop(self)
  ],'aborted')
  const selfApproval=selfView().assessments.A
  const selfResult=await run(self,'第二份换成 JSON。',[
    req=>feedbackCall(req,'revise','Change only the second output.'),
    call('loop_tasks',{tasks:[ordinary(one),ordinary(revised.tasks[1])]}),
    ()=>{assert.deepEqual(selfView().assessments.A,selfApproval);assert.equal(selfView().tasks[0].result,'Verified base.')
      assert.equal(selfView().tasks[1].title,'JSON export');assert.equal(selfView().revisionPending,false)
      return {name:'loop_tasks',args:{taskUpdate:{id:'B',status:'completed',result:'Verified JSON.',evidenceIds:[]}}}},
    approve('B'),call('loop_tasks',{selfReview:{stage:'overall',rate:95,reason:'Both requested outputs verified.',criticalSatisfied:true,candidate:'Base and JSON ready.'}}),
    ()=>({text:'Base and JSON ready.'})
  ])
  assert.equal(selfResult.jobId,selfInitial.jobId);assert.equal(selfResult.phase,'done')

  await ctx.longTasks.request({op:'saveReviewPolicy',enabled:true,confirmPlan:true})
  const confirm=await create('feedback-before-plan-confirmation'), confirmState=()=>ctx.longTasks.state(confirm.session)
  await run(confirm,'Build the report exporter with a base artifact and a text export, and wait for plan approval.',[
    call('loop_tasks',{kind:'coding',reason:'Write the exporter.'}),
    call('write',{file_path:'plan.md',content:markdown(original)}),call('loop_tasks',{planPath:'plan.md'}),stop(confirm)
  ],'aborted')
  assert.equal(confirmState().planAwaitingConfirmation,true)
  await run(confirm,'先改计划里的第二项，换成 JSON。改完我再确认。',[
    req=>feedbackCall(req,'revise','The plan should change before the user approves it.'),
    call('write',{file_path:'plan.md',content:markdown(revised)}),call('loop_tasks',{planPath:'plan.md'}),
    ()=>{assert.equal(confirmState().planConfirmed,false);assert.equal(confirmState().planAwaitingConfirmation,true);return {name:'fixture_lookup',args:{}}},
    stop(confirm)
  ],'aborted')
  await run(confirm,'这版可以了，动手吧。',[
    req=>feedbackCall(req,'continue','Explicit approval to execute the revised plan.'),
    ()=>{assert.equal(confirmState().planConfirmed,true);assert.equal(confirmState().planAwaitingConfirmation,false);return {name:'fixture_lookup',args:{}}},
    stop(confirm)
  ],'aborted')
  await ctx.longTasks.request({op:'saveReviewPolicy',confirmPlan:false})
}
