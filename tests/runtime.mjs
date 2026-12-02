import {fileContentCheck,fixtureCheckServices} from './support/fixture-contract.mjs'
/** Installed rc.3 Loader, sessions, projections, gateway, tools, filesystem and persistence. Only inference is scripted. */
import {formalRequire,nativeExecutorPackages} from './formal-imports.mjs'
import assert from 'node:assert/strict'
import {feedbackCall} from './feedback-call.mjs'
import {checkReviewers} from './reviewer-checks.mjs'
import {mkdtempSync,realpathSync,writeFileSync,readFileSync,rmSync,mkdirSync,symlinkSync,truncateSync,openSync,closeSync,writeSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reportPath} from './report-path.mjs'
const {defineTool}=await import(formalRequire.resolve('@deepseek-ai/dsh-tools'))
const {Context}=await import(formalRequire.resolve('@deepseek-ai/cordis'))
const {mountRootInclude,readProfilePatches}=await import(formalRequire.resolve('@deepseek-ai/dsh-app-boot'))
const {appendPluginRecord}=await import(formalRequire.resolve('@deepseek-ai/dsh-session'))
const {Peer}=await import(formalRequire.resolve('@deepseek-ai/dsh-client-connection'))
const {LlmAdapter,ToolCallId,createUserMessage}=await import(formalRequire.resolve('@deepseek-ai/dsh-llm'))
const load=async name=>{const m=await import(formalRequire.resolve('@deepseek-ai/'+name));return m.default??m.FileSettingsProvider??m}
const root=realpathSync(mkdtempSync(join(tmpdir(),'dsh-long-task-'))),ctx=new Context();ctx.baseUrl=pathToFileURL(root+'/').href
mkdirSync(join(root,'home'));ctx.provide('profileContext',{home:join(root,'home'),dir:root,name:'fixture',patchPath:join(root,'cordis.patch.yml'),installAnchor:join(root,'package.json'),cwd:root,startedBundles:[],overlays:[],overlayPaths:[]});
const checks=[],handles=[];let sequence=0,evaluations=0,rate=.95,active,afterEvaluation
const realAgentRequests=[],reviewRequests=[]
class Model extends LlmAdapter{async resolveModel(provider,id){return{provider,id,name:id,inputModalities:['text']}}async*stream(request){realAgentRequests.push(request);assert.ok(!request.tools?.some(t=>['loop_tasks','laya_tasks'].includes(t.name)));yield {type:'block-start',index:0,blockType:'text'};yield {type:'block-end',index:0,block:{type:'text',text:'Hello from normal mode.'}};yield {type:'finish',reason:{kind:'stop'}}}}
class Summary extends LlmAdapter{async resolveModel(provider,id){return{provider,id,name:id,inputModalities:['text']}}async*stream(){yield {type:'block-start',index:0,blockType:'text'};yield {type:'block-end',index:0,block:{type:'text',text:'Seven passed; continue T08 only.'}};yield {type:'finish',reason:{kind:'stop'}}}}
const score=()=>({rate,confidence:.99,criticalSatisfied:true,gap:rate>.7?'none':'partial',dimensions:[],model:'scripted',device:null,elapsedMs:1,json:'{}'})
const tools=async(name,args,agent=active)=>{
 const turn=ctx.sessionProjections.stateOf(agent.session,'claudeCompletionReview').turn,callId=ToolCallId('fixture-'+ ++sequence)
 agent.session.append('step/start',{turn,step:0})
 agent.session.append('assistant/message',{turn,step:0,interrupted:false,stream:[],message:{role:'assistant',source:{kind:'model',provider:'fixture',model:'no-network'},content:[{type:'tool-call',id:callId,name,arguments:JSON.stringify(args)}]}},{surfaceOp:'append'})
 agent.session.append('tool/call',{turn,step:0,callId,name,arguments:JSON.stringify(args)})
 const signal=AbortSignal.timeout(5000)
 let r
 if(nativeExecutorPackages.length){
  const toolSet=await ctx.tools.resolve({agent,modelSelection:{provider:'fixture',model:'no-network'},signal})
  try{r=(await ctx.tools.execute({calls:[{type:'tool-call',id:callId,name,arguments:JSON.stringify(args)}],agent,toolSet,signal})).results[0].result}finally{toolSet.dispose()}
 }else r=await ctx.tools.execute({name,arguments:args,agent,callId,signal})
 const event=agent.session.append('tool/result',{turn,step:0,message:{id:'msg-'+sequence,role:'tool',source:{kind:'tool',callId},toolCallId:callId,content:r.content,isError:r.isError},...r.error?{error:r.error}:{}},{surfaceOp:'append'})
 agent.session.append('step/end',{turn,step:0});return{result:r,event,text:r.content.filter(c=>c.type==='text').map(c=>c.text).join('\n')}
}
const run=async args=>{if(ctx.longTasks.state(active.session).route==='pending'&&args.kind===undefined){const routed=await tools('loop_tasks',{kind:'coding',reason:'Fixture code implementation or code analysis request'});assert.equal(routed.result.isError,false,routed.text)}const r=await tools('loop_tasks',{view:'full',...args});assert.equal(r.result.isError,false,r.text);return JSON.parse(r.text)}
const deny=async args=>{const r=await tools('loop_tasks',{view:'full',...args});assert.equal(r.result.isError,true,r.text);return r.text}
const owner=async id=>{const h=await ctx.agents.create({sessionId:id,meta:{cwd:root},agentOptions:{provider:'fixture',model:'no-network'}});handles.push(h);active=h.agent;void active.runMaintenance(s=>new Promise(r=>s.addEventListener('abort',r,{once:true})));return active}
const user=(agent,turn,text)=>{agent.session.append('turn/start',{turn});agent.session.append('user/message',createUserMessage({source:{kind:'user'},content:[{type:'text',text}]}),{surfaceOp:'append'})}
const plan=(count=8,requirement='Create one fixture')=>({format:'claude-loop-plan/v1',revision:1,goal:'Create and verify fixture artifacts',scope:'Only fixture files',tasks:Array.from({length:count},(_,i)=>({id:'T'+String(i+1).padStart(2,'0'),title:'Artifact '+(i+1),requirement:'Deliver the specified fixture file.',deliverables:['Verified file'],evidence:['Real execution receipt'],dependsOn:i?['T'+String(i).padStart(2,'0')]:[],affectedPaths:['artifact'+(i+1)+'.txt'],behaviorChecks:fileContentCheck(root,requirement,'artifact'+(i+1)+'.txt','verified-'+(i+1)),critical:true})),exceptions:{recoverable:'Repair current item',revisePlan:'Record reason and affected IDs',blocked:'Pause with cause'},changes:[]})
try{
 await ctx.plugin(await load('cordis-plugin-loader')).await();ctx.loader.builtins.group=await load('cordis-plugin-group');ctx.loader.builtins.include=await load('cordis-plugin-include')
 const rows=['dsh-llm','dsh-session','dsh-session-projection','dsh-system-prompt','dsh-tools',...nativeExecutorPackages,'dsh-agent','dsh-agent-loop','dsh-typert-registry','dsh-api-remote-access','dsh-api-gateway'].map((name,i)=>({id:'core-'+i,name:'@deepseek-ai/'+name,...name==='dsh-agent-loop'?{config:{agents:[]}}:{}}))
 rows.push(...fixtureCheckServices(ctx,root,Array.from({length:8},(_,i)=>'verify-artifact'+(i+1)+'.txt.test.mjs'),['grep -q verified-1 artifact1.txt','exit 1']),{id:'credentials',name:'@deepseek-ai/dsh-credentials-local',config:{dshHome:join(root,'home'),watch:false}},{id:'editor',name:'@deepseek-ai/dsh-config-editor'},{id:'settings',name:'@deepseek-ai/dsh-settings'},
 {id:'persistence',name:'@deepseek-ai/dsh-session-persistence-jsonl',config:{root:join(root,'sessions'),compression:'none'}},
 {id:'fs',name:'@deepseek-ai/dsh-fs-local',config:{cwd:root}}, {id:'meter',name:'@deepseek-ai/dsh-token-meter'},
 {id:'compaction',name:'@deepseek-ai/dsh-compaction-basic',config:{auto:false,summarizationProvider:'summary',summarizationModel:'no-network',maxTokens:512}},
 {id:'long-task',name:process.env.DSH_LONG_TASK_TEST_HOST??resolve(import.meta.dirname,'../lib/index.js'),config:{reviewerRole:'gate',hostDetectors:'off',loop:{maxToolTurns:0}}})
 const bundle=join(root,'node_modules/@fixture/runtime');mkdirSync(bundle,{recursive:true});writeFileSync(join(bundle,'package.json'),JSON.stringify({name:'@fixture/runtime',version:'1.0.0',dsh:{bundle:{patch:'./cordis.patch.yml'}}}));writeFileSync(join(bundle,'cordis.patch.yml'),JSON.stringify([{insert:rows}]))
 writeFileSync(join(root,'package.json'),JSON.stringify({private:true,dependencies:{'@fixture/runtime':'1.0.0'},dsh:{profile:{bundles:['@fixture/runtime']}}}));writeFileSync(join(root,'cordis.patch.yml'),'[]');writeFileSync(join(root,'cordis.yml'),'[]');await mountRootInclude(ctx,join(root,'cordis.yml'),readProfilePatches('dsh',ctx.profileContext));await ctx.loader.await()
 await new Promise((done,fail)=>{const timer=setTimeout(()=>fail(Error('Long task services not ready')),5000);ctx.inject(['longTasks','claudeCompletionReviews'],()=>{clearTimeout(timer);done()})})
 if(!ctx.get('longTasks')||!ctx.get('claudeCompletionReviews'))throw Error(JSON.stringify([...ctx.loader.entries()].map(e=>({id:e.options.id,state:e.fiber?.state,error:String(e.fiber?.error??'')}))))
 ctx.llm.registerAdapter(['fixture'],new Model());ctx.llm.registerAdapter(['summary'],new Summary())
 const internal=ctx.layaController
 const localPrefs=internal.status().settings
 assert.equal(localPrefs.enabled,false)
 const localPatch=await internal.save({timeoutMs:localPrefs.timeoutMs+1})
 assert.deepEqual(localPatch.settings,{...localPrefs,timeoutMs:localPrefs.timeoutMs+1})
 await internal.save({timeoutMs:localPrefs.timeoutMs})
 checks.push('Sparse local preferences persist through the real disabled Laya service')
 internal.status=()=>({settings:{enabled:false,launcher:'unused',device:'cpu',models:['multilingual'],preload:false,offline:true,timeoutMs:600000},phase:'ready',error:null,actualDevice:'cpu',loadedModels:[],version:null,statusJson:null,tools:[],completionReviews:[]})
 internal.evaluateCompletion=async(request)=>{evaluations++;reviewRequests.push(request);await afterEvaluation?.();afterEvaluation=undefined;return score()}
 const service=ctx.longTasks
 const saved=await service.request({op:'save',threshold:70,noProgressLimit:3,maxToolCalls:2200,maxAssessments:200,maxMinutes:240});assert.equal(saved.settings.maxToolCalls,2200);assert.ok(readFileSync(join(root,'cordis.patch.yml'),'utf8').includes('2200'));checks.push('Unified settings save through actual configEditor, persist and read back');
 const policyPatch=await service.request({op:'saveReviewPolicy',maxDelegates:2})
 assert.deepEqual(policyPatch.settings,{...saved.settings,maxDelegates:2})
 const budgetPatch=await service.request({op:'save',maxMinutes:41})
 assert.deepEqual(budgetPatch.settings,{...policyPatch.settings,maxMinutes:41})
 await assert.rejects(()=>service.request({op:'save',maxCost:10,inputPerMillion:0}),/单价/)
 assert.deepEqual((await service.request({op:'settings'})).settings,budgetPatch.settings)
 await service.request({op:'saveReviewPolicy',maxDelegates:saved.settings.maxDelegates})
 await service.request({op:'save',maxMinutes:saved.settings.maxMinutes})
 const baseReviewer=saved.reviewer.settings
 await service.request({op:'patchReviewer',reviewer:{subagentModel:'isolated-fixture',codeEvidence:true}})
 const changedReviewer=await service.request({op:'patchReviewer',reviewer:{timeoutMs:baseReviewer.timeoutMs+1}})
 assert.deepEqual(changedReviewer.reviewer.settings,{...baseReviewer,subagentModel:'isolated-fixture',codeEvidence:true,timeoutMs:baseReviewer.timeoutMs+1})
 await assert.rejects(()=>service.request({op:'patchReviewer',reviewer:{},apiKey:'fixture-only'}),/地址/)
 await service.request({op:'patchReviewer',reviewer:{subagentModel:baseReviewer.subagentModel,codeEvidence:baseReviewer.codeEvidence,timeoutMs:baseReviewer.timeoutMs}})
 checks.push('Partial policy, budget and reviewer saves persist only the edited controls, preserve reviewer defaults, and enforce coupled cost and credential rules')
 // On-demand MCP declarations: unselected tools stay out of the request and per-session activation is isolated.
 const mcpTool=(name,text)=>defineTool({name,description:'Fixture '+name,parameters:{},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},execute:()=>text})
 ctx.tools.register(mcpTool('mcp__fixture__probe','probe-ok'));ctx.tools.register(mcpTool('mcp__fixture__other','other-ok'))
 const a=await owner('durable-a');user(a,0,'Create eight fixture files')
 assert.equal(ctx.tools.schemas(a).some(tool=>tool.name==='mcp__fixture__probe'),false,'unselected MCP tool must not be declared')
 const blocked=await tools('mcp__fixture__probe',{})
 assert.equal(blocked.result.isError,true,'an unloaded MCP tool must not execute')
 const catalog=await tools('tool_catalog',{names:['mcp__fixture__probe']})
 assert.equal(catalog.result.isError,false,catalog.text)
 assert.equal(ctx.tools.schemas(a).some(tool=>tool.name==='mcp__fixture__probe'),true,'catalog activation reaches the next request')
 assert.equal(ctx.tools.schemas(a).some(tool=>tool.name==='mcp__fixture__other'),false,'activation is limited to the requested tool')
 ctx.tools.register(mcpTool('mcp__fixture__late','late-ok'))
 assert.equal(ctx.tools.schemas(a).some(tool=>tool.name==='mcp__fixture__late'),false,'a tool registered after gating is denied immediately')
 assert.equal(ctx.tools.schemas(a).some(tool=>tool.name==='mcp__fixture__probe'),true,'a late registration keeps the earlier selection')
 const isolated=await owner('durable-isolated')
 assert.equal(ctx.tools.schemas(isolated).some(tool=>tool.name==='mcp__fixture__probe'),false,'activation is isolated per session')
 active=a
 const loaded=await tools('mcp__fixture__probe',{})
 assert.equal(loaded.result.isError,false,loaded.text)
 checks.push('MCP tools load on demand through tool_catalog; unselected tools stay undeclared and per-session activation is isolated')
 assert.equal(ctx.claudeCompletionReviews.instructionFor(a,[]),null);await deny({planPath:'plan.md'});assert.equal(evaluations,0)
 const peer=new Peer(ctx,{principal:{kind:'owner'}})
 const remote=await ctx.typertGateway.invoke({peer,namespace:'longTasks',method:'request',args:{request:{op:'long',sessionId:a.id}}});assert.equal(remote.job.phase,'active')
 assert.equal(remote.job.evidenceFormat,2)
 assert.equal(remote.job.signalMode,'off')
 assert.deepEqual(remote.job.signalGates,{})
 assert.ok(!ctx.tools.schemas(a).some(tool=>tool.name==='laya_tasks'))
 await assert.rejects(()=>ctx.typertGateway.invoke({peer,namespace:'longTasks',method:'request',args:{request:{op:'long',sessionId:a.id,extra:true}}}))
 checks.push('Real Loader and strict Gateway mode dispatch; ordinary chat skips routing and grading')
 // User enabled mode after creating the session, before entering the long-task requirement.
 user(a,1,'Create eight fixture files')
 const doc=plan(8,'Create eight fixture files');writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(doc)+'\n```\n')
 await run({planPath:'plan.md'})
 // Plan repair guard: an accepted plan exists, but the current file is revision:2 without the
 // required change history. Direct write/edit of plan.md must stay admissible while other
 // writes and bash remain blocked by the invalid-plan error.
 {
  const g=await owner('plan-guard');await service.request({op:'long',sessionId:g.id});user(g,0,'Create eight fixture files')
  const valid='```json\n'+JSON.stringify(doc)+'\n```\n',invalid={...doc,revision:2,changes:[]}
  await tools('loop_tasks',{kind:'coding',reason:'Fixture code implementation request'},g)
  await tools('loop_tasks',{view:'full',planPath:'plan.md'},g)
  writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(invalid)+'\n```\n')
  const blocked=await tools('bash',{command:'touch should-not-run'},g)
  assert.equal(blocked.result.isError,true,'an invalid revision blocks ordinary execution')
  const review=ctx.sessionProjections.stateOf(g.session,'claudeCompletionReview')
  assert.notEqual(review.plan,null,'the previously accepted plan stays recorded')
  assert.match(review.planError??'',/revision/i,'the current file fails with the revision error')
  const written=[],ran=[]
  const disposers=[
   ctx.tools.register(defineTool({name:'write',description:'Fixture write',parameters:{file_path:{type:'string',required:true},content:{type:'string',required:true}},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},execute:args=>{written.push(args.file_path);return 'wrote '+args.file_path}})),
   ctx.tools.register(defineTool({name:'edit',description:'Fixture edit',parameters:{file_path:{type:'string',required:true},old_string:{type:'string',required:true},new_string:{type:'string',required:true}},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},execute:args=>{written.push(args.file_path);return 'edited '+args.file_path}})),
   ctx.tools.register(defineTool({name:'bash',description:'Fixture bash',parameters:{command:{type:'string',required:true}},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},execute:args=>{ran.push(args.command);return 'ran '+args.command}})),
  ]
  try{
   const writePlan=await tools('write',{file_path:'plan.md',content:'# repaired'},g)
   assert.equal(writePlan.result.isError,false,writePlan.text)
   const editPlan=await tools('edit',{file_path:'plan.md',old_string:'revision',new_string:'revision'},g)
   assert.equal(editPlan.result.isError,false,editPlan.text)
   const other=await tools('write',{file_path:'src/x.ts',content:'x'},g)
   assert.equal(other.result.isError,true,'writing another file stays blocked')
   const shell=await tools('bash',{command:'touch should-not-run'},g)
   assert.equal(shell.result.isError,true,'bash stays blocked')
   assert.deepEqual(written,['plan.md','plan.md']);assert.deepEqual(ran,[])
  }finally{for(const dispose of disposers)dispose();writeFileSync(join(root,'plan.md'),valid);active=a}
  checks.push('With revision:2 and changes:[], write/edit of plan.md via file_path are admitted while other writes and bash stay blocked')
 }
 ctx.tools.register(defineTool({name:'fixture_execute',description:'Create a fixture',parameters:{i:{type:'integer',required:true}},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},execute:args=>{writeFileSync(join(root,'artifact'+args.i+'.txt'),'verified-'+args.i);return 'Verified artifact '+args.i}}))
 for(let i=1;i<=7;i++){const receipt=await tools('fixture_execute',{i});const result=await run({taskUpdate:{id:'T'+String(i).padStart(2,'0'),status:'completed',result:'Delivered artifact '+i,evidenceIds:[String(receipt.event.seq)]}});assert.equal(service.state(a.session).acceptances.length,i,JSON.stringify(result.assessment?.items?.find(x=>x.id==='T'+String(i).padStart(2,'0'))))}
 let before=await run({}),job=service.state(a.session);assert.equal(job.acceptances.length,7);const jobId=job.jobId;const originals=JSON.stringify(before.tasks.slice(0,7))
 await deny({kind:'non_coding',reason:'Attempt to skip the remaining code task'});await service.request({op:'saveReviewPolicy',enabled:false});assert.equal(service.state(a.session).reviewEnabled,true);await deny({selfReview:{stage:'tasks',taskId:'T08',rate:100,reason:'Attempt self-review bypass',criticalSatisfied:true}});await service.request({op:'saveReviewPolicy',enabled:true})
 const corrupt=structuredClone(before.tasks);corrupt[0].result='see report';await deny({tasks:corrupt});assert.equal(JSON.stringify((await run({})).tasks.slice(0,7)),originals)
 await deny({revalidateTaskIds:['T01'],repairAnalysis:'Reopen unchanged work'})
 const changedType=structuredClone(before.tasks);changedType[0].taskType='opinion';await deny({tasks:changedType})
 assert.equal(JSON.stringify((await run({})).tasks.slice(0,7)),originals)
 checks.push('Seven accepted records are immutable; full-list rewrites, unchanged revalidation and grading-type changes are rejected atomically')
 const surface=a.session.surface;await ctx.compaction.compactRegion(surface.nodes[0],surface.nodes.at(-1),a,AbortSignal.timeout(5000))
 user(a,2,'继续');let resumed=await run({});assert.equal(resumed.currentTaskId,'T08');assert.equal(service.state(a.session).jobId,jobId);assert.equal(JSON.stringify(resumed.tasks.slice(0,7)),originals);assert.equal(evaluations,7)
 checks.push('Actual compaction plus new turn continue T08 with same jobId and no regrading of T01–T07')
 const reviewState=ctx.sessionProjections.stateOf(a.session,'claudeCompletionReview')
 const seventh=reviewState.reviews.findLast(review=>review.items?.some(item=>item.id==='T07'&&!item.reused&&item.score))
 assert.ok(seventh)
 assert.ok(seventh.items.find(item=>item.id==='T01').score.json==='')
 assert.ok(seventh.items.find(item=>item.id==='T07').score.json)
 const fs=ctx.fs, readBytes=fs.readBytes
 let byteReads=0
 fs.readBytes=async function(...args){byteReads++;return readBytes.apply(this,args)}
 try {
   await service.verifyChanges(a,AbortSignal.timeout(5000))
   const readsAfterFirst=byteReads
   await service.verifyChanges(a,AbortSignal.timeout(5000))
   assert.equal(byteReads,readsAfterFirst,'unchanged provider version reuses the manifest hash')
   const originalBytes=readFileSync(join(root,'artifact2.txt'))
   writeFileSync(join(root,'artifact2.txt'),'changed after previous version token')
   await service.verifyChanges(a,AbortSignal.timeout(5000))
   assert.ok(byteReads>readsAfterFirst,'changed version must reread file bytes')
   assert.deepEqual(service.state(a.session).changes.map(row=>row.taskId),['T02'])
   writeFileSync(join(root,'artifact2.txt'),originalBytes)
   await service.verifyChanges(a,AbortSignal.timeout(5000))
   assert.deepEqual(service.state(a.session).changes,[])
 }finally{fs.readBytes=readBytes}
 checks.push('Stable filesystem versions reuse hashes; changed bytes trigger a fresh read and targeted invalidation')
 const b=await owner('ordinary-b');user(b,0,'Hello');assert.equal(service.state(b.session).mode,'ordinary');assert.equal(ctx.claudeCompletionReviews.instructionFor(b,[]),null);active=a
 await service.request({op:'ordinary',sessionId:a.id});assert.equal(service.state(a.session).phase,'paused');assert.equal(ctx.claudeCompletionReviews.instructionFor(a,[]),null)
 await service.request({op:'resume',sessionId:a.id});assert.equal(service.state(a.session).jobId,jobId);assert.equal((await run({})).currentTaskId,'T08')
 checks.push('Per-session mode isolation and explicit pause/resume preserve the job')
 writeFileSync(join(root,'artifact2.txt'),'manually changed bytes')
 const receipt=await tools('fixture_execute',{i:8});await deny({taskUpdate:{id:'T08',status:'completed',result:'Delivered artifact 8',evidenceIds:[String(receipt.event.seq)]}})
 assert.equal(service.state(a.session).acceptances.length,7);assert.equal(service.state(a.session).changes[0].taskId,'T02');assert.equal(evaluations,7)
 assert.equal(ctx.sessionProjections.stateOf(a.session,'claudeCompletionReview').assessments.T02.passed,true)
 assert.equal(await ctx.claudeCompletionReviews.assess(a,2,AbortSignal.timeout(5000)),true)
 assert.equal(service.state(a.session).phase,'active');assert.equal(evaluations,7)
 assert.deepEqual(service.state(a.session).revalidating,[])
 writeFileSync(join(root,'artifact2.txt'),'verified-2')
 await deny({revalidateTaskIds:['T02'],repairAnalysis:'Verify the bytes currently on disk.'})
 writeFileSync(join(root,'artifact2.txt'),'manually changed bytes')
 await run({revalidateTaskIds:['T02'],repairAnalysis:'Shared artifact changed; verify exact final bytes for task 2.'})
 const r2=await tools('fixture_execute',{i:2});await run({taskUpdate:{id:'T02',status:'completed',result:'Reverified final artifact 2',evidenceIds:[String(r2.event.seq)]}})
 assert.equal(service.state(a.session).acceptances.length,8);assert.equal(service.state(a.session).changes.length,0);assert.equal(evaluations,8)
 await run({taskUpdate:{id:'T08',status:'completed',result:'Delivered artifact 8',evidenceIds:[String(receipt.event.seq)]}})
 assert.equal(evaluations,9)
 checks.push('Manual byte modification blocks a new acceptance, retains history and triggers only explicit T02 revalidation')
 a.session.append('assistant/message',{turn:2,step:0,interrupted:false,stream:[],message:{role:'assistant',source:{kind:'model',provider:'fixture',model:'no-network'},content:[{type:'text',text:'All eight artifacts were delivered and verified.'}]}},{surfaceOp:'append'})
 rate=.65;assert.equal(await ctx.claudeCompletionReviews.assess(a,2,AbortSignal.timeout(5000)),true)
 await deny({overallRepair:{affectedTaskIds:['T01','T02','T03','T04','T05','T06','T07','T08'],analysis:'Reword all passed work'}})
 assert.equal(Object.values(ctx.sessionProjections.stateOf(a.session,'claudeCompletionReview').assessments).filter(t=>t.passed).length,8)
 await run({overallRepair:{affectedTaskIds:[],analysis:'Improve the final delivery summary while preserving every accepted item.',summaryOnly:true}})
 rate=.95;a.session.append('assistant/message',{turn:2,step:0,interrupted:false,stream:[],message:{role:'assistant',source:{kind:'model',provider:'fixture',model:'no-network'},content:[{type:'text',text:'All eight final fixture artifacts are delivered and independently verified.'}]}},{surfaceOp:'append'})
 checks.push('An aggregate summary failure cannot reopen unchanged passed work without new defect evidence')
 assert.equal(await ctx.claudeCompletionReviews.assess(a,2,AbortSignal.timeout(5000)),false);assert.equal(service.state(a.session).phase,'done');assert.equal(evaluations,11)
 checks.push('Final acceptance uses current artifact bytes and completes the durable job')
 assert.ok(reviewRequests.at(-1).evidence[0].includes('T08'), 'overall reviewer sees the entire task list before long individual records')
 // Bounded repair: wording changes cannot refresh the execution progress key.
 const c=await owner('failed-c');await service.request({op:'long',sessionId:c.id});user(c,0,'Create one fixture');writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(plan(1))+'\n```\n');await run({planPath:'plan.md'});rate=.4
 const cReceipt=await tools('fixture_execute',{i:1});await run({taskUpdate:{id:'T01',status:'completed',result:'First failed result',evidenceIds:[String(cReceipt.event.seq)]}});const failedEvaluations=evaluations
 // The human-facing report can arrive after a failed grade and a fresh diagnostic, before a repaired submission.
 await tools('fixture_execute',{i:2})
 c.session.append('assistant/message',{turn:0,step:0,interrupted:false,stream:[],message:{role:'assistant',source:{kind:'model',provider:'fixture',model:'no-network'},content:[{type:'text',text:'The new rendering check reproduced the issue. The item still needs repair.'}]}},{surfaceOp:'append'})
 assert.equal(await ctx.claudeCompletionReviews.assess(c,0,AbortSignal.timeout(5000)),true)
 assert.equal(evaluations,failedEvaluations)
 assert.equal(service.state(c.session).noProgress,1)
 assert.equal(service.state(c.session).phase,'active')
 checks.push('After a failed item and new diagnostics, the stop hook requests repair without resubmitting the old candidate or spending a no-progress attempt')
 await deny({taskUpdate:{id:'T01',status:'completed',result:'Reworded failed result',evidenceIds:[String(cReceipt.event.seq)]}})
 assert.equal(evaluations,failedEvaluations);assert.equal(service.state(c.session).noProgress,2);assert.equal(service.state(c.session).phase,'active')
 await deny({taskUpdate:{id:'T01',status:'completed',result:'Third rewording',evidenceIds:[String(cReceipt.event.seq)]}})
 assert.equal(service.state(c.session).phase,'blocked');assert.equal(service.state(c.session).noProgress,3);assert.equal(service.state(c.session).acceptances.length,0)
 checks.push('Three no-progress attempts pause; rewording cannot reset the budget or repeat Laya grading')
 // Real bounded filesystem seam, including non-text artifacts, directories, links and size failures.
 rate=.95;const item={id:'X',fingerprint:'x',result:'artifact',evidenceIds:[],taskType:'execution',affectedPaths:['artifact1.txt']}
 const snapshot=await service.prepare(c,item,AbortSignal.timeout(5000));assert.equal(snapshot.files[0].type,'file')
 mkdirSync(join(root,'directory'));writeFileSync(join(root,'directory/a.bin'),Buffer.from([0,255,13,10]));item.affectedPaths=['directory'];const directory=await service.prepare(c,item,AbortSignal.timeout(5000));assert.equal(directory.files.length,2)
 writeFileSync(join(root,'directory/b.bin'),Buffer.from([3]));const directory2=await service.prepare(c,item,AbortSignal.timeout(5000));assert.equal(directory2.files.length,3);assert.notEqual(directory.files.find(x=>x.type==='directory').hash,directory2.files.find(x=>x.type==='directory').hash)
 symlinkSync('/private/tmp',join(root,'outside-link'));item.affectedPaths=['outside-link'];await assert.rejects(()=>service.prepare(c,item,AbortSignal.timeout(5000)))
 item.affectedPaths=['missing.txt'];await assert.rejects(()=>service.prepare(c,item,AbortSignal.timeout(5000)))
 writeFileSync(join(root,'large.bin'),Buffer.alloc(17*1024*1024));item.affectedPaths=['large.bin'];await assert.rejects(()=>service.prepare(c,item,AbortSignal.timeout(5000)))
 checks.push('Binary bytes and directory additions are tracked; missing files, out-of-root links and oversized artifacts fail closed')
 // The SmartFav plan declared a whole Git checkout for its baseline, with a 53 MB object pack.
 const repo=join(root,'SmartFav-main')
 mkdirSync(repo)
 const git=(...args)=>execFileSync('git',args,{cwd:repo,stdio:'pipe'})
 git('init','-q')
 writeFileSync(join(repo,'manifest.json'),'{"version":"1.20.0"}\n')
 git('add','manifest.json')
 git('-c','user.name=Fixture','-c','user.email=test@example.invalid','-c','commit.gpgsign=false','commit','-qm','baseline')
 git('tag','v1.20.0')
 const pack=join(repo,'.git','objects','pack','unused.pack')
 writeFileSync(pack,'');truncateSync(pack,53484777)
 const report=join(repo,'large-report.zip')
 writeFileSync(report,'');truncateSync(report,17*1024*1024)
 mkdirSync(join(repo,'docs'))
 for(let i=0;i<520;i++)writeFileSync(join(repo,'docs',String(i)),'verified')
 item.affectedPaths=['SmartFav-main/']
 const snapshotRepo=()=>service.prepare(c,item,AbortSignal.timeout(20000))
 const clean=await snapshotRepo()
 assert.equal(clean.files.length,1,'a repository snapshot must fit in a durable acceptance record')
 git('pack-refs','--all')
 truncateSync(pack,53484778)
 assert.deepEqual((await snapshotRepo()).files,clean.files,'physical repacking must not change the baseline')
 const reportFd=openSync(report,'r+')
 try {
  writeSync(reportFd,Buffer.of(1),0,1,17*1024*1024-1)
  assert.notDeepEqual((await snapshotRepo()).files,clean.files,'the last byte of a large deliverable is checked')
  writeSync(reportFd,Buffer.of(0),0,1,17*1024*1024-1)
 } finally {closeSync(reportFd)}
 writeFileSync(join(repo,'docs','519'),'modified')
 assert.notDeepEqual((await snapshotRepo()).files,clean.files,'worktree file changes must invalidate the snapshot')
 writeFileSync(join(repo,'docs','519'),'verified')
 git('tag','-d','v1.20.0')
 assert.notDeepEqual((await snapshotRepo()).files,clean.files,'removing the Git baseline tag must invalidate the snapshot')
 const escaped=join(repo,'outside')
 symlinkSync('/private/tmp',escaped)
 try {await assert.rejects(snapshotRepo,/越过工作目录|越界/)} finally {rmSync(escaped)}
 checks.push('Repository-wide acceptance handles a 53 MB Git pack, a 17 MiB deliverable and over 512 entries; repacking is stable and actual file or tag changes invalidate it')
 // Pure analysis uses actual content, not fabricated execution receipts.
 const d=await owner('opinion-d');await service.request({op:'long',sessionId:d.id});user(d,0,'Analyze a reasoning question and create a fixture file');const opinion=plan(2,'create a fixture file');delete opinion.tasks[0].behaviorChecks;opinion.tasks[0].reviewOnlyReason='The reasoning explanation needs qualitative review.';opinion.tasks[0].taskType='opinion';opinion.tasks[0].affectedPaths=[];writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(opinion)+'\n```\n');await run({planPath:'plan.md'});await run({taskUpdate:{id:'T01',status:'completed',result:'A justified analysis with concrete examples.',evidenceIds:[]}});assert.equal(service.state(d.session).acceptances.length,1)
 checks.push('Opinion tasks accept content without invented execution receipts')
 const e=await owner('unavailable-e');await service.request({op:'long',sessionId:e.id});user(e,0,'Create one fixture');writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(plan(1))+'\n```\n');await run({planPath:'plan.md'});const eReceipt=await tools('fixture_execute',{i:1});const evaluate=internal.evaluateCompletion;internal.evaluateCompletion=async()=>{throw Error('Fixture Laya disconnected')}
 await deny({taskUpdate:{id:'T01',status:'completed',result:'Delivered 1',evidenceIds:[String(eReceipt.event.seq)]}});assert.equal(service.state(e.session).phase,'blocked');assert.equal(service.state(e.session).acceptances.length,0);internal.evaluateCompletion=evaluate
 checks.push('Unavailable Laya blocks explicitly without zero scores or primary-model fallback')
 // A scoring race cannot publish approval against modified bytes.
 const f=await owner('racing-f');await service.request({op:'long',sessionId:f.id});user(f,0,'Create one fixture');const racePlan=plan(1);racePlan.tasks[0].affectedPaths.push('fixture-metadata.txt');writeFileSync(join(root,'fixture-metadata.txt'),'original');writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(racePlan)+'\n```\n');await run({planPath:'plan.md'});const fReceipt=await tools('fixture_execute',{i:1});afterEvaluation=()=>writeFileSync(join(root,'fixture-metadata.txt'),'changed during grading')
 await deny({taskUpdate:{id:'T01',status:'completed',result:'Delivered 1',evidenceIds:[String(fReceipt.event.seq)]}});assert.equal(service.state(f.session).acceptances.length,0)
 checks.push('Artifact changes during Laya await prevent publishing a stale acceptance')
 active=a
 const finished=agent=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>{off();reject(Error('Agent timed out'))},8000);const off=ctx.on('session/event',(s,event)=>{if(s.id===agent.id&&event.type==='turn/end'){clearTimeout(timer);off();resolve(event.data.reason)}})})
 const normal=await ctx.agents.create({sessionId:'live-normal',meta:{cwd:root},agentOptions:{provider:'fixture',model:'no-network'}});handles.push(normal);const normalDone=finished(normal.agent);normal.agent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'Hello'}]}));const normalReason=await normalDone;await normal.agent.whenIdle();assert.equal(normalReason.kind,'completed');assert.equal(realAgentRequests.length,1)
 assert.ok(!realAgentRequests[0].messages.some(m=>m.source?.kind==='laya-task-protocol'))
 checks.push('Actual ordinary Agent uses one model request, with neither long-task schemas nor routing protocol')
 // Loop scope: the default long-only scope hides loop tools from ordinary sessions; 'all' restores them.
 const scoped=await ctx.agents.create({sessionId:'live-normal-2',meta:{cwd:root},agentOptions:{provider:'fixture',model:'no-network'}});handles.push(scoped);const scopedDone=finished(scoped.agent);scoped.agent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'Hello'}]}));await scopedDone;await scoped.agent.whenIdle()
 assert.ok(!realAgentRequests.at(-1).tools?.some(t=>['snip','plan_agent'].includes(t.name)),'ordinary session hides loop tools under the default long-only scope')
 const loopSnap=await service.request({op:'settings'})
 await ctx.settings.update('long-task',{reviewer:{codeEvidence:true}})
 const presetPatch={maxToolTurns:12,snipAtRatio:.5,turnTokenBudget:6000}
 const presetSaved=await service.request({op:'saveLoop',loop:presetPatch})
 assert.deepEqual(presetSaved.loop,{...loopSnap.loop,...presetPatch})
 assert.equal(presetSaved.reviewer.settings.codeEvidence,true)
 assert.deepEqual((await service.request({op:'settings'})).loop,presetSaved.loop)
 assert.match(readFileSync(join(root,'cordis.patch.yml'),'utf8'),/turnTokenBudget: 6000/)
 assert.match(readFileSync(join(root,'cordis.patch.yml'),'utf8'),/codeEvidence: true/)
 await assert.rejects(()=>service.request({op:'saveLoop',loop:{maxToolTurns:-1}}))
 assert.deepEqual((await service.request({op:'settings'})).loop,presetSaved.loop)
 await ctx.settings.update('long-task',{reviewer:{codeEvidence:loopSnap.reviewer.settings.codeEvidence}})
 checks.push('Partial loop settings persist without changing other fields, and invalid changes leave the saved profile intact')
 await service.request({op:'saveLoop',loop:{...loopSnap.loop,scope:'all'}})
 const wide=await ctx.agents.create({sessionId:'live-normal-3',meta:{cwd:root},agentOptions:{provider:'fixture',model:'no-network'}});handles.push(wide);const wideDone=finished(wide.agent);wide.agent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'Hello'}]}));await wideDone;await wide.agent.whenIdle()
 assert.ok(realAgentRequests.at(-1).tools?.some(t=>t.name==='snip'),'scope=all exposes loop tools to ordinary sessions')
 await service.request({op:'saveLoop',loop:{...loopSnap.loop,scope:'long'}})
 checks.push('Loop scope confines snip, plan_agent and loop budgets to long-task sessions by default; the all-sessions scope restores them')
 ctx.tools.register(defineTool({name:'write',description:'Write the isolated plan',parameters:{path:{type:'string',required:true},content:{type:'string',required:true}},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},execute:args=>{assert.equal(args.path,'plan.md');writeFileSync(join(root,args.path),args.content);return 'Saved plan.md'}}))
 let liveStep=0;const livePlan=plan(2,'创建两个验证文件')
 const publicSteps = new Map([[1, '我会先写入两项实施计划。'], [2, '计划文件已写入，接下来核对并导入两项任务。']])
 const progressEvents = []
 const offProgress = ctx.on('session/event', (session, event) => {
  if (session.id === 'live-long') progressEvents.push(event)
 })
 ctx.tools.register(defineTool({name:'read',description:'Read a finished fixture artifact',parameters:{file_path:{type:'string',required:true}},
  output:{schema:{type:'string'},render:(_args,value)=>[{type:'text',text:value}]},execute:args=>{
   assert.ok(['artifact1.txt','artifact2.txt'].includes(args.file_path))
   assert.ok(progressEvents.some(e=>e.type==='plugin:long-task/step-action'&&e.data.actions.length===2),'batch update was published before the read body')
   return readFileSync(join(root,args.file_path),'utf8')
  }}))
 class Live extends LlmAdapter{
  async resolveModel(provider,id){return{provider,id,name:id,inputModalities:['text']}}
  async*stream(request){
   assert.ok(request.tools?.some(t=>t.name==='snip'),'long-task session exposes loop tools under the long-only scope')
   const n=liveStep++;let name,args
   if(n===0)({name,args}=feedbackCall(request,'continue','Resume the paused job.'))
   else if(n===1){name='write';args={path:'plan.md',content:'```json\n'+JSON.stringify(livePlan)+'\n```\n'}}
   else if(n===2){name='loop_tasks';args={kind:'coding',reason:'Implement the requested fixture code artifacts',planPath:'plan.md'}}
   else if(n===3||n===6){name='fixture_execute';args={i:n===3?1:2}}
   else if(n===4||n===7){name='loop_tasks';args={}}
   else if(n===5||n===8){
    const response=[...request.messages].reverse().flatMap(m=>m.role==='tool'?m.content:[]).filter(b=>b.type==='text').map(b=>{try{return JSON.parse(b.text)}catch{return null}}).find(v=>v?.receipts)
    const receipt=response.receipts.filter(r=>r.text.startsWith('fixture_execute: OK')).at(-1);name='loop_tasks';args={taskUpdate:{id:n===5?'T01':'T02',status:'completed',result:'Verified final artifact '+(n===5?1:2),evidenceIds:[receipt.id]}}
   }else if(n===9){yield {type:'block-start',index:0,blockType:'text'};yield {type:'block-end',index:0,block:{type:'text',text:'Both fixture files are delivered and verified.'}};yield {type:'finish',reason:{kind:'stop'}};return}
   else throw Error('Unexpected live request '+n)
   if(n===1) assert.match(JSON.stringify(request.messages),/normal, visible assistant text/)
   if(n===2) assert.ok(request.messages.some(m=>m.role==='tool'&&m.content.some(b=>b.type==='text'&&b.text==='Saved plan.md')))
   const text=publicSteps.get(n)
   let index=0
   if(text){
    yield {type:'block-start',index,blockType:'text'}
    yield {type:'text-delta',index,text}
    yield {type:'block-end',index,block:{type:'text',text}}
    index++
   }
   const batch=[{name,args},...n===7?['artifact1.txt','artifact2.txt'].map(file_path=>({name:'read',args:{file_path}})):[]]
   for(const [offset,call] of batch.entries()){
    const id=ToolCallId('live-'+n+'-'+offset),raw=JSON.stringify(call.args)
    yield {type:'block-start',index,blockType:'tool-call'}
    yield {type:'tool-call-delta',index,id,name:call.name,argumentsDelta:raw}
    yield {type:'block-end',index,block:{type:'tool-call',id,name:call.name,arguments:raw}}
    index++
   }
   yield {type:'finish',reason:{kind:'tool-calls'}}
  }
 }
 ctx.llm.registerAdapter(['live'],new Live())
 const liveToolErrors=[];ctx.on('session/event',(s,e)=>{if(s.id==='live-long'&&e.type==='tool/result'&&e.data.message.isError)liveToolErrors.push(e.data.message)})
 const live=await ctx.agents.create({sessionId:'live-long',meta:{cwd:root},agentOptions:{provider:'live',model:'scripted'}});handles.push(live);await service.request({op:'long',sessionId:live.agent.id});await service.request({op:'pause',sessionId:live.agent.id});const liveDone=finished(live.agent);live.agent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'继续创建两个验证文件'}]}));const liveEnd=await liveDone;await live.agent.whenIdle();assert.equal(liveEnd.kind,'completed');assert.equal(liveStep,10);assert.deepEqual(liveToolErrors,[]);assert.equal(service.state(live.agent.session).phase,'done');assert.equal(service.state(live.agent.session).acceptances.length,2)
 checks.push('Actual long-task Agent resumes the same paused job from an explicit user continue message and executes plan import, two item grades and final acceptance')
 offProgress()
 const sourceFor=n=>progressEvents.find(event=>event.type==='assistant/message'&&event.data.message.content.some(block=>block.type==='tool-call'&&block.id==='live-'+n+'-0'))
 const markers=progressEvents.filter(event=>event.type==='plugin:long-task/step-action')
 const markersFor=n=>markers.filter(event=>event.data.sourceSeq===sourceFor(n).seq)
 for(const n of [1,2]){
  const source=sourceFor(n)
  assert.deepEqual(source.data.message.content.filter(block=>block.type==='text').map(block=>block.text),[publicSteps.get(n)])
  assert.ok(source.seq<progressEvents.find(e=>e.type==='tool/call'&&e.data.callId==='live-'+n+'-0').seq)
  assert.equal(markersFor(n).length,0)
 }
 assert.equal(markersFor(3).length,1)
 assert.equal(markersFor(4).length,0,'a status poll is not a new visible action')
 assert.deepEqual(markersFor(7).map(e=>e.data.actions),[[{kind:'readFile',detail:'artifact1.txt'},{kind:'readFile',detail:'artifact2.txt'}]])
 assert.ok(markers.every(e=>!live.agent.session.surface.nodes.includes(e.seq)),'UI markers do not become model messages or acceptance evidence')
 assert.ok(realAgentRequests.every(request=>!JSON.stringify(request.messages).includes('normal, visible assistant text')))
 checks.push('Public replies precede tool execution; silent and parallel calls have one distinct chat marker, status reads have none, and final acceptance uses only the final reply')
 // The desktop menu must wake the driver itself, including a second click before the first model call.
 liveStep=0
 const menuOwner=await ctx.agents.create({sessionId:'live-menu',meta:{cwd:root},agentOptions:{provider:'live',model:'scripted'}})
 handles.push(menuOwner)
 const menuAgent=menuOwner.agent
 const menuJob=(await service.request({op:'long',sessionId:menuAgent.id})).job.jobId
 user(menuAgent,0,'创建两个验证文件');menuAgent.session.append('turn/end',{turn:0,reason:{kind:'aborted'}})
 await service.request({op:'pause',sessionId:menuAgent.id})
 await assert.rejects(service.request({op:'resumeTurn',sessionId:menuAgent.id,jobId:'stale-job'}),/任务已变更/)
 let menuTurns=0
 const countTurns=ctx.on('session/event',(s,e)=>{if(s.id===menuAgent.id&&e.type==='turn/start')menuTurns++})
 const menuDone=finished(menuAgent)
 const resumeMenu={op:'resumeTurn',sessionId:menuAgent.id,jobId:menuJob}
 await Promise.all([service.request(resumeMenu),service.request(resumeMenu)])
 assert.equal((await menuDone).kind,'completed')
 await menuAgent.whenIdle()
 countTurns()
 assert.equal(menuTurns,1);assert.equal(liveStep,10)
 assert.equal(service.state(menuAgent.session).jobId,menuJob)
 assert.deepEqual(service.state(menuAgent.session).acceptances.map(a=>a.taskId),['T01','T02'])
 assert.equal(service.state(menuAgent.session).resumeRequested,false)
 await assert.rejects(service.request(resumeMenu),/任务已变更/)
 checks.push('Two desktop Continue requests wake one native turn, resume the original job and keep its actual item approvals; stale or finished jobs are rejected')
 let pauseAgent
 class PauseDuringInference extends LlmAdapter{
  async resolveModel(provider,id){return {provider,id,name:id,inputModalities:['text']}}
  async*stream(){
   await service.request({op:'pause',sessionId:pauseAgent.id})
   yield {type:'finish',reason:{kind:'stop'}}
  }
 }
 ctx.llm.registerAdapter(['menu-pause'],new PauseDuringInference())
 const pauseOwner=await ctx.agents.create({sessionId:'live-menu-pause',meta:{cwd:root},agentOptions:{provider:'menu-pause',model:'scripted'}})
 handles.push(pauseOwner);pauseAgent=pauseOwner.agent
 await service.request({op:'long',sessionId:pauseAgent.id})
 const pausedTurn=finished(pauseAgent)
 pauseAgent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'Work on the existing job.'}]}))
 assert.equal((await pausedTurn).kind,'aborted')
 await pauseAgent.whenIdle()
 assert.equal(service.state(pauseAgent.session).phase,'paused')
 checks.push('Pausing active model inference uses native user cancellation and preserves the paused job')
 await ctx.sessionPersistence.flush();const disk=await ctx.sessionPersistence.open(live.agent.id,'read');const restored=(await disk.read()).events;await disk.close();assert.ok(restored.some(e=>e.type==='plugin:long-task/state'&&e.data.jobId===service.state(live.agent.session).jobId));checks.push('The actual JSONL persistence provider flushes and reads back jobId and immutable acceptance records')
 assert.deepEqual(restored.filter(e=>e.type==='plugin:long-task/step-action').map(e=>e.data),markers.map(e=>e.data))
 const reviewerChecks=await checkReviewers({ctx,root,service,peer,owner,user,run,plan,local:d});checks.push(...reviewerChecks.checks)
 writeFileSync(reportPath('long-task-reviewers-20261027.json'),JSON.stringify(reviewerChecks,null,2))
 active=a
 // Deterministic plan checks gate scoring; host-added evidence reaches the reviewer.
 rate=.95
 const i=await owner('checks-i');active=i;await service.request({op:'long',sessionId:i.id});user(i,0,'Create one fixture')
 const ip=plan(1);ip.tasks[0].checks=['grep -q verified-1 artifact1.txt'];writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(ip)+'\n```\n');await run({planPath:'plan.md'})
 const iReceipt=await tools('fixture_execute',{i:1});await tools('fixture_execute',{i:2});const iEvals=evaluations
 await run({taskUpdate:{id:'T01',status:'completed',result:'Delivered artifact 1',evidenceIds:[String(iReceipt.event.seq)]}})
 assert.equal(evaluations,iEvals+1);assert.equal(service.state(i.session).acceptances.length,1)
 const iReq=reviewRequests.at(-1);assert.ok(iReq.evidence.some(e=>e.includes('[check]')&&e.includes('exit 0')),'check output reaches reviewer');assert.ok(iReq.evidence.some(e=>e.includes('verified-1')),'host-collected file evidence');assert.ok(iReq.evidence.some(e=>e.includes('recent, not cited')),'uncited later receipt is auto-included')
 checks.push('Passing plan.md checks and host-collected evidence reach the reviewer; uncited later receipts are auto-included')
 const citedIndex=iReq.evidence.findIndex(entry=>entry.includes('fixture_execute: OK'))
 const sourceIndex=iReq.evidence.findIndex(entry=>entry.includes('[Host-collected deliverable evidence]'))
 assert.ok(citedIndex>=0 && citedIndex<sourceIndex,'explicit execution receipts precede source excerpts')
 const j=await owner('checks-j');active=j;await service.request({op:'long',sessionId:j.id});user(j,0,'Create one fixture')
 const jp=plan(1);jp.tasks[0].checks=['exit 1'];writeFileSync(join(root,'plan.md'),'```json\n'+JSON.stringify(jp)+'\n```\n');await run({planPath:'plan.md'})
 const jReceipt=await tools('fixture_execute',{i:1});const jEvals=evaluations
 await run({taskUpdate:{id:'T01',status:'completed',result:'Delivered artifact 1',evidenceIds:[String(jReceipt.event.seq)]}})
 assert.equal(evaluations,jEvals,'a failing deterministic check must not consume a model assessment')
 assert.equal(service.state(j.session).acceptances.length,0);assert.equal(service.state(j.session).noProgress,1);assert.match(ctx.sessionProjections.stateOf(j.session,'claudeCompletionReview').reviews.at(-1).items[0].reason,/Deterministic check failed/)
 checks.push('A failing plan.md check blocks acceptance without calling the reviewer')
 // Signal policies are frozen per job and observations never enter primary-model feedback.
 const previousEvaluate=internal.evaluateCompletion
 try {
   for(const mode of ['gate','observe']){
     await service.request({op:'saveReviewPolicy',reviewerSignals:mode,reviewerSignalGates:{consistency:.5}})
     const ownerWithSignals=await owner('signals-'+mode)
     await service.request({op:'long',sessionId:ownerWithSignals.id})
     const fixed=service.state(ownerWithSignals.session)
     assert.equal(fixed.signalMode,mode)
     assert.deepEqual(fixed.signalGates,mode==='gate'?{consistency:.5}:{})
     await service.request({op:'saveReviewPolicy',reviewerSignals:'off',reviewerSignalGates:{}})
     assert.equal(service.state(ownerWithSignals.session).signalMode,mode)
     assert.deepEqual((await service.request({op:'settings'})).settings.reviewerSignalGates,{},'cleared gates persist')
     user(ownerWithSignals,0,'Create and verify the single declared fixture.')
     writeFileSync(join(root,'plan.md'),'\x60\x60\x60json\n'+JSON.stringify(plan(1,'Create and verify the single declared fixture.'))+'\n\x60\x60\x60\n')
     await run({planPath:'plan.md'})
     internal.evaluateCompletion=async request=>{
       assert.equal(request.signals,mode)
       return {...score(),signals:[{name:'consistency',source:'laya',rate:.2,confidence:.8}]}
     }
     const executed=await tools('fixture_execute',{i:1})
     const response=await run({taskUpdate:{id:'T01',status:'completed',result:'Delivered artifact 1',evidenceIds:[String(executed.event.seq)]}})
     assert.equal(service.state(ownerWithSignals.session).acceptances.length,mode==='observe'?1:0)
     const stored=ctx.sessionProjections.stateOf(ownerWithSignals.session,'claudeCompletionReview').reviews.at(-1)
     assert.equal(stored.items[0].score.signals.find(s=>s.name==='consistency').rate,.2)
     if(mode==='observe') assert.ok(!JSON.stringify(response).includes('consistency'),'observation signal stays out of primary-model feedback')
     else {
       assert.match(stored.items[0].reason,/contradiction/i)
       internal.evaluateCompletion=async()=>score()
       await assert.rejects(service.evaluate(ownerWithSignals,{requirement:'Verify fixture',output:'Delivered',evidence:[]},AbortSignal.timeout(5000)),/did not answer gated signal/)
     }
   }
   const legacyOwner=await owner('signals-legacy')
   await service.request({op:'long',sessionId:legacyOwner.id})
   const oldJob={...service.state(legacyOwner.session),jobId:'legacy-imported'}
   delete oldJob.evidenceFormat;delete oldJob.signalMode;delete oldJob.signalGates
   appendPluginRecord(legacyOwner.session,'plugin:long-task/state',oldJob)
   assert.equal(service.state(legacyOwner.session).evidenceFormat,1)
   assert.equal(service.state(legacyOwner.session).signalMode,'off')
   assert.deepEqual(service.state(legacyOwner.session).signalGates,{})
   assert.equal(ctx.sessionProjections.stateOf(legacyOwner.session,'claudeCompletionReview').evidenceFormat,1)
 }finally{
   internal.evaluateCompletion=previousEvaluate
   await service.request({op:'saveReviewPolicy',reviewerSignals:'off',reviewerSignalGates:{}})
 }
 checks.push('New jobs freeze signal policy; gate blocks contradictions and missing answers; observation is display-only; old snapshots default to format 1/off')
 // Per-job budgets: the creation snapshot survives later global saves; extend adds headroom; the 80% warning latches once.
 const g=await owner('budget-g');await service.request({op:'long',sessionId:g.id})
 assert.equal(service.state(g.session).budget.limits.toolCalls,2200)
 await service.request({op:'save',threshold:70,noProgressLimit:3,maxToolCalls:50,maxAssessments:200,maxMinutes:240})
 assert.equal(service.toolBudget(g.session).limit,2200,'existing job keeps its creation snapshot')
 const g2=await owner('budget-g2');await service.request({op:'long',sessionId:g2.id})
 assert.equal(service.state(g2.session).budget.limits.toolCalls,50,'new job snapshots the current global limit')
 await service.request({op:'save',threshold:70,noProgressLimit:3,maxToolCalls:2200,maxAssessments:200,maxMinutes:240})
 await assert.rejects(()=>service.request({op:'extend',sessionId:g.id}),/没有要追加/)
 await service.request({op:'extend',sessionId:g.id,toolCalls:300,minutes:30})
 assert.equal(service.toolBudget(g.session).limit,2500);assert.equal(service.state(g.session).budget.extra.minutes,30)
 await service.request({op:'end',sessionId:g.id})
 await assert.rejects(()=>service.request({op:'extend',sessionId:g.id,toolCalls:1}),/仅进行中/)
 const w=await owner('budget-w')
 await service.request({op:'save',threshold:70,noProgressLimit:3,maxToolCalls:10,maxAssessments:200,maxMinutes:240})
 await service.request({op:'long',sessionId:w.id})
 await service.request({op:'save',threshold:70,noProgressLimit:3,maxToolCalls:2200,maxAssessments:200,maxMinutes:240})
 for(let i=0;i<8;i++){const callId='w-'+i;w.session.append('tool/call',{turn:0,step:0,callId,name:'fixture_execute',arguments:'{}'});w.session.append('tool/result',{turn:0,step:0,message:{id:'wm-'+i,role:'tool',source:{kind:'tool',callId},toolCallId:callId,content:[{type:'text',text:'ok'}],isError:false}},{surfaceOp:'append'})}
 assert.equal(service.state(w.session).toolCalls,8)
 await service.before(w,AbortSignal.timeout(5000));assert.equal(service.state(w.session).budget.warned80,true);assert.match(service.state(w.session).reason,/80%/)
 await service.before(w,AbortSignal.timeout(5000));assert.equal(service.state(w.session).budget.warned80,true)
 assert.equal(service.toolBudget(b.session).limit,2200,'jobs without a snapshot follow live settings')
 checks.push('Per-job budget snapshots survive global changes; extend adds headroom only to running jobs; the 80% warning latches once; legacy jobs follow live settings')
 const entry=[...ctx.loader.entries()].find(e=>e.options.id==='long-task');await entry.fiber.dispose();assert.equal(ctx.get('longTasks'),undefined);assert.equal(ctx.get('claudeCompletionReviews'),undefined)
 await ctx.plugin(await import(pathToFileURL(resolve(import.meta.dirname,'../lib/index.js')).href),{loop:{maxToolTurns:0}}).await();assert.ok(ctx.longTasks);assert.equal(ctx.longTasks.state(a.session).jobId,jobId);assert.equal(ctx.longTasks.state(a.session).acceptances.length,10-1)
 checks.push('Dispose/reload reconstructs durable job and acceptance history without duplicate services')
 writeFileSync(reportPath('long-task-runtime-20261026.json'),JSON.stringify({checks,evaluations,scriptedInference:true,realLoader:true},null,2))
 console.log(JSON.stringify({ok:true,checks,evaluations},null,2))
}finally{for(const h of handles.reverse())await h.dispose();await ctx.fiber.dispose();rmSync(root,{recursive:true,force:true})}
