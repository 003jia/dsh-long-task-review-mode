/** Durable session-bound jobs; the session journal owns persistence, independent of chat compression. */
import {recordFeedback, type FeedbackDecision} from './feedback.ts'
import {isPlanningProgram} from './loop/planning-program.ts'
import {resolve} from 'node:path'
import {planScopeHash} from './loop/plan-file.ts'
import {type Context,Service} from '@deepseek-ai/cordis'
import {TypertRemoteService,Remote} from '@deepseek-ai/dsh-typert-protocol'
import {createUserMessage} from '@deepseek-ai/dsh-llm'
import {randomUUID} from 'node:crypto'
import {z} from 'zod'
import type {Agent} from '@deepseek-ai/dsh-agent'
import type {SessionRequestId} from '@deepseek-ai/dsh-api-session-controller'
import {appendPluginRecord,type Session} from '@deepseek-ai/dsh-session'
import type {ProjectionHandle} from '@deepseek-ai/dsh-session-projection'
import type {LayaCompletionRequest,LayaCompletionScore,LayaTaskAssessment} from './laya/types.ts'
import type {Config} from './index.ts'
import {type JobState,type JobDelta,type Snapshot,type Request,type Acceptance,type BudgetLimits,requestSchema,loopSettingsSchema} from './wire.ts'
import {retainRequestedCriteria} from './loop/criterion-feedback.ts'
import {jobSchema,readJobRecord,mergeJobRecord} from './job-record.ts'
import type {FileDigests} from './file-digests.ts'
import {capture,differences,hash} from './artifacts.ts'
import type {} from '@deepseek-ai/dsh-session-projection'
import type {} from '@deepseek-ai/dsh-agent-preset-registry'
import {LONG_TASK_PRESET} from './mode-preset.ts'
import {missingGated} from './reviewer-signals.ts'
import {retiredReviewerSignals} from './reviewer-signal-policy.ts'
import {guardDenial} from './guard-denial.ts'
import {captureBaselineCommit} from './loop/test-guard.ts'
import {captureBaselineSnapshot} from './loop/baseline-snapshot.ts'
import type {StickyController} from './loop/sticky.ts'
const empty=():JobState=>({hostDetectors:'off',reviewerRole:'gate',evidenceFormat:1,reviewerSignalExclusions:[],signalMode:'off',signalGates:{},testGuard:'off',baselineCommit:null,baselineTree:null,baselineUntracked:{},baselineComplete:false,inputPerMillion:0,outputPerMillion:0,route:'pending',planConfirmed:true,planAwaitingConfirmation:false,routingReason:'',reviewEnabled:true,nonCodingMode:'direct',reviewerArbitration:false,reviewerArbitrationMargin:5,autoDelegate:false,maxDelegates:3,inputTurn:null,implementation:null,reviewer:null,resolvedReviewerModel:null,resumeRequested:false,mode:'ordinary',jobId:null,cwd:'',phase:'idle',reason:'',startedAt:0,elapsedMs:0,activeSince:0,threshold:70,inputTokens:0,outputTokens:0,usageUnknown:false,toolCalls:0,assessments:0,noProgress:0,lastProgress:'',acceptances:[],changes:[],revalidating:[],pendingCalls:[],history:[],budget:null})
const toolBudgetPause='长任务执行预算已达到上限。'
const toolBudgetDenial='长任务预算已用尽，请调整设置后继续。'
const pausedToolDenial=(reason:string)=>`长任务已暂停：${reason.replace(/[。.]$/u,'')}。请回复“继续”恢复，或在任务菜单结束任务。`
declare module '@deepseek-ai/dsh-session-projection' {interface SessionProjectionMap {'long-task-job':JobState}}
declare module '@deepseek-ai/cordis' {interface Context {longTasks:LongTasks}}
/** Top-level fields that changed between two job states; identity fields always travel with a delta. */
export function jobDelta(previous:JobState,next:JobState):Partial<JobState>{
 const delta:Record<string,unknown>={}
 for(const key of ['jobId','threshold','inputTurn','mode','phase'] as const){const value=next[key];if(value!==undefined)delta[key]=value}
 for(const key of Object.keys(next) as (keyof JobState)[]){
  const value=next[key]
  if(value===undefined||JSON.stringify(previous[key])===JSON.stringify(value))continue
  delta[key]=value
 }
 return delta as Partial<JobState>
}
export class LongTasks extends TypertRemoteService {
 static inject=['reviewers','sessions','sessionProjections','settings','tools','systemPrompt']
 private stopped=new AbortController()
 private seenSessions=new Set<string>()
 private masks=new Map<Agent,()=>void>()
 private turnJobs=new Map<Agent,{turn:number;jobId:string}>()
 private verifiedTurn=new WeakMap<Agent,number>()
 private readonly priorPending=new WeakMap<Agent,ReadonlySet<string>>()
 private jobsHandle?:ProjectionHandle<JobState>
 private sticky?:StickyController
 attachSticky(sticky:StickyController):void{this.sticky=sticky}
 private readonly manifestCaches=new WeakMap<Session,{jobId:string|null;files:FileDigests}>()
 private manifestCache(session:Session):FileDigests{
  const jobId=this.state(session).jobId, cached=this.manifestCaches.get(session)
  if(cached?.jobId===jobId)return cached.files
  const files:FileDigests=new Map()
  this.manifestCaches.set(session,{jobId,files})
  return files
 }
 private readonly lastWritten=new WeakMap<Session,JobState>()
 private readonly writeCounts=new WeakMap<Session,number>()
 private writes:Promise<unknown>=Promise.resolve()
 constructor(ctx:Context,private config:Config){super(ctx,'longTasks')}
 async* [Service.init]():AsyncGenerator<()=>void,void,void>{
  yield ()=>{this.stopped.abort();for(const dispose of this.masks.values())dispose();this.masks.clear();this.turnJobs.clear()}
  this.jobsHandle=await this.ctx.sessionProjections.register({key:'long-task-job',stateVersion:9,stateSchema:jobSchema,init:empty,
   apply(state,event):JobState{
    const record=readJobRecord(event)
    if(record){const merged=mergeJobRecord(state,record);if(merged!==undefined)return merged}
    if(event.type==='user/message' && event.data.source.kind==='laya-task-list' && event.data.source.appliedFeedbackRevision){
     const ids=event.data.source.invalidatedTaskIds ?? []
     const reopened=state.acceptances.filter(item=>ids.includes(item.taskId)).map(item=>item.taskId)
     if(reopened.length)return {...state,revalidating:[...new Set([...state.revalidating,...reopened])]}
    }
    if(!state.jobId)return state
    if(event.type==='turn/end'&&state.resumeRequested)state={...state,resumeRequested:false}
    if(event.type==='tool/result'){
     // A result that has returned is settled regardless of the job phase; do not keep it uncertain.
     const id=event.data.message.source.callId
     if(state.pendingCalls.includes(id))return {...state,pendingCalls:state.pendingCalls.filter(callId=>callId!==id)}
     return state
    }
    if(state.phase!=='active')return state
    if(event.type==='assistant/message')return {...state,inputTokens:state.inputTokens+(event.data.usage?.inputTokens??0),outputTokens:state.outputTokens+(event.data.usage?.outputTokens??0),usageUnknown:state.usageUnknown||event.data.usage===undefined}
    if(event.type==='tool/call')return {...state,toolCalls:state.toolCalls+1,pendingCalls:[...state.pendingCalls,event.data.callId]}
    if(event.type==='turn/end'&&state.planAwaitingConfirmation)return {...state,phase:'paused',reason:'计划已导入，等待确认后执行。回复“继续”或点击继续。',elapsedMs:state.elapsedMs+Math.max(0,event.time-state.activeSince),activeSince:0}
    if(event.type==='turn/end'&&event.data.reason.kind!=='completed')return {...state,phase:'paused',reason:'本轮已中断；继续前先核查未完成动作。',elapsedMs:state.elapsedMs+Math.max(0,event.time-state.activeSince),activeSince:0}
    return state
   },wire:{viewSchema:jobSchema,view:state=>state}})
  // After process reload the journal can contain an active job; do not resume business work automatically.
  for(const session of this.ctx.sessions.list()){
   const job=this.state(session)
   if(job.phase==='active')this.update(session,{...job,phase:'paused',resumeRequested:false,reason:job.pendingCalls.length?'上次动作结果不确定；请先核查产物再继续。':'应用已重载；点击继续恢复原任务。',activeSince:0})
  }
  // Older hosts assemble tool declarations before agent/pre-step.
  this.ctx.on('session/event',(session,event)=>{
   if(event.type!=='turn/start')return
   const agent=this.ctx.get('agents')?.get(session.id)
   if(!agent)return
   if(this.toolVisible(agent)){this.masks.get(agent)?.();this.masks.delete(agent)}
   else if(!this.masks.has(agent))this.masks.set(agent,agent.ctx.tools.restrict({deny:['loop_tasks']}))
  })
  this.ctx.on('agent/pre-step',async({agent,turn,signal,messages},next)=>{
   let job=this.state(agent.session)
   const preset=this.ctx.get('agentPresets')?.composedPreset(agent.ctx)??agent.session.header.agentPreset
   const humans = messages.filter(message => message.source.kind === 'user')
   const owner = agent.session.header.origin !== 'subagent' && !agent.session.header.delegationDepth
   const review = this.ctx.get('claudeCompletionReviews')?.reviewOf(agent.session)
   if (owner && humans.length && (preset === LONG_TASK_PRESET || job.mode === 'long')) {
    if (!job.jobId || job.phase === 'done' || job.phase === 'ended') {
     await this.dispatch({op:'long',sessionId:agent.session.id},turn)
     job = this.state(agent.session)
     this.turnJobs.delete(agent)
     this.verifiedTurn.delete(agent)
    } else if (job.mode === 'long' && review && (review.requirement || review.requiresContextInterpretation || job.resumeRequested || job.phase==='paused' || job.phase==='blocked')) {
     const blocks = humans.flatMap(message => [...message.content])
     const text = [review.feedback?.text, ...blocks.flatMap(block => block.type === 'text' ? [block.text] : [])].filter(Boolean).join('\n\n')
     const limit = this.config.loop.layaReviewRequirementCharacters
     recordFeedback(agent.session, {type:'received',jobId:job.jobId,input:{id:randomUUID(),
      text:text.slice(0,limit),context:!!review.feedback?.context || blocks.some(block=>block.type!=='text'),
      incomplete:!!review.feedback?.incomplete || text.length>limit}})
    }
   }
   // Pending before this model step is uncertain history; new sibling calls belong to the live batch.
   this.priorPending.set(agent,new Set(job.pendingCalls))
   const currentReview = this.ctx.get('claudeCompletionReviews')?.reviewOf(agent.session)
   if (job.mode === 'long' && (currentReview?.feedback || currentReview?.discussing)) return next()
   const old=this.turnJobs.get(agent)
   if(old?.turn===turn&&(job.phase!=='active'||job.jobId!==old.jobId||job.mode!=='long'))throw new Error('长任务已停止：'+job.reason)
   const on=this.active(agent)
   if(on){this.masks.get(agent)?.();this.masks.delete(agent);this.turnJobs.set(agent,{turn,jobId:job.jobId!})
    const budget=this.budgetIssue(job);if(budget){this.pause(agent,budget);throw new Error(budget)}
    await this.before(agent,signal)
   }else if(job.mode!=='long'&&preset!==LONG_TASK_PRESET){
    if(!this.masks.has(agent))this.masks.set(agent,agent.ctx.tools.restrict({deny:['loop_tasks']}))
   }
   return next()
  })
  this.ctx.on('agent/disposed',({agent})=>{this.masks.get(agent)?.();this.masks.delete(agent);this.turnJobs.delete(agent);this.priorPending.delete(agent)})
  this.ctx.tools.guard(exec=>{
   if(!exec.agent||exec.agent.session.header.origin==='subagent')return
   const {job,limit}=this.toolBudget(exec.agent.session)
   if (job.mode==='long') {
    const review = this.ctx.get('claudeCompletionReviews')?.reviewOf(exec.agent.session)
    if (review?.feedback || review?.discussing) {
     const reading = ['read','read_image','ls','glob','grep'].includes(exec.name)
     const transport = exec.name==='run_code' && typeof exec.arguments==='object' && exec.arguments!==null
      && 'code' in exec.arguments && typeof exec.arguments.code==='string'
      && isPlanningProgram(exec.arguments.code,this.config.loop.layaReviewPlanCharacters*2,()=>false)
     if (reading || transport || exec.name==='loop_tasks') return
     return guardDenial('请先通过 loop_tasks.feedback 处理用户反馈，再执行任务。')
    }
   }
   if(job.mode==='long'&&job.planAwaitingConfirmation)return guardDenial('计划已导入，等待用户确认后继续。')
   if(['loop_tasks','laya_tasks'].includes(exec.name)&&job.mode!=='long')return guardDenial('请先在输入区显式开启长任务模式。')
   if(job.mode==='long'&&job.phase!=='active')return guardDenial(pausedToolDenial(job.reason))
   if(job.mode==='long'){
    if(job.pendingCalls.some(id=>id!==exec.callId&&(this.priorPending.get(exec.agent!)?.has(id)??true))&&!['loop_tasks','laya_tasks','read','ls','glob','grep','read_image'].includes(exec.name))return guardDenial('存在结果不确定的旧动作，请核查后在界面确认。')
    const elapsed=job.elapsedMs+Math.max(0,Date.now()-job.activeSince)
    if(job.toolCalls>limit||elapsed>this.jobLimits(job).minutes*60000){this.pause(exec.agent,toolBudgetPause);return guardDenial(toolBudgetDenial)}
   }
  })
 }
 /** Read the same live call limit and durable job the native guard uses. */
 toolBudget(session:Session):{job:JobState;limit:number}{
  const job=this.state(session);return{job,limit:this.jobLimits(job).toolCalls}
 }
 /** Live settings snapshot captured when a job is created. */
 budgetLimits():BudgetLimits{return{toolCalls:this.config.maxToolCalls.get(),minutes:this.config.maxMinutes.get(),modelTokens:this.config.maxModelTokens.get(),cost:this.config.maxCost.get(),assessments:this.config.maxAssessments.get(),noProgress:this.config.noProgressLimit.get()}}
 /** Effective ceilings: the job's creation snapshot plus extensions; legacy jobs without a snapshot follow live settings. */
 jobLimits(job:JobState):BudgetLimits{
  const base=job.budget?.limits??this.budgetLimits(),extra=job.budget?.extra??{}
  return{toolCalls:base.toolCalls+(extra.toolCalls??0),minutes:base.minutes+(extra.minutes??0),modelTokens:base.modelTokens+(extra.modelTokens??0),cost:base.cost+(extra.cost??0),assessments:base.assessments+(extra.assessments??0),noProgress:base.noProgress+(extra.noProgress??0)}
 }
 /** Determine owned task-tool availability before the model step is admitted. */
 toolVisible(agent:Agent):boolean{
  // Delegated children never operate the parent's durable job.
  if(agent.session.header.origin==='subagent')return false
  const preset=this.ctx.get('agentPresets')?.composedPreset(agent.ctx)??agent.session.header.agentPreset
  return this.state(agent.session).mode==='long'||preset===LONG_TASK_PRESET
 }
 budgetIssue(job:JobState):string|null{
  const limits=this.jobLimits(job)
  if(job.inputTokens+job.outputTokens>=limits.modelTokens)return '模型 Token 预算已达到上限。'
  if(limits.cost>0){
   const inPrice=job.inputPerMillion||this.config.inputPerMillion.get(),outPrice=job.outputPerMillion||this.config.outputPerMillion.get()
   if(inPrice<=0||outPrice<=0||job.usageUnknown)return '费用预算缺少有效单价或实际用量，无法继续计费核验。'
   if((job.inputTokens*inPrice+job.outputTokens*outPrice)/1000000>=limits.cost)return '按配置单价估算的费用达到预算。'
  }
  return null
 }
 state(session:Session):JobState{
  const job=this.jobsHandle ? this.jobsHandle.stateOf?.(session) ?? this.ctx.sessionProjections.stateOf(session,'long-task-job') as JobState : empty()
  if(!this.seenSessions.has(session.id)){
   this.seenSessions.add(session.id)
   if(job.phase==='active'){
    const paused:JobState={...job,phase:'paused',resumeRequested:false,activeSince:0,reason:'应用或插件已重载；核查未完成动作后点击继续。'}
    this.update(session,paused);return paused
   }
  }
  return job
 }
 active(agent:Agent):boolean{const job=this.state(agent.session);return job.mode==='long'&&job.phase==='active'&&agent.session.header.origin!=='subagent'}
 update(session:Session,job:JobState):void{
  const previous=this.lastWritten.get(session)
  const count=(this.writeCounts.get(session)??0)+1
  this.writeCounts.set(session,count)
  // A legacy or partially constructed record is a complete snapshot for the schema to default.
  const complete=Object.keys(jobSchema.shape).every(key=>key in job)
  if(previous===undefined||previous.jobId!==job.jobId||!complete||count%20===0){appendPluginRecord(session,'plugin:long-task/state',job);this.lastWritten.set(session,jobSchema.parse(job));return}
  const delta=jobDelta(previous,job)
  if(JSON.stringify(delta).length>4000){appendPluginRecord(session,'plugin:long-task/state',job);this.lastWritten.set(session,job);return}
  appendPluginRecord(session,'plugin:long-task/state',{v:2,delta})
  this.lastWritten.set(session,job)
 }
 pause(agent:Agent,reason:string):void{const job=this.state(agent.session);if(job.phase==='active')this.update(agent.session,{...job,phase:'blocked',reason,elapsedMs:job.elapsedMs+Math.max(0,Date.now()-job.activeSince),activeSince:0})}
 /** Re-read accepted deliverables and publish detected changes. Safe to call before scoring or once per turn. */
 async verifyChanges(agent:Agent,signal:AbortSignal):Promise<void>{
  const job=this.state(agent.session)
  if(job.acceptances.length===0){if(job.changes.length!==0)this.update(agent.session,{...job,changes:[]});return}
  const latest=new Map(job.acceptances.map(a=>[a.taskId,a]));const changes:JobState['changes']=[]
  for(const accepted of latest.values()){
   try {const files=await capture(agent,accepted.paths,signal,accepted.manifestVersion,this.manifestCache(agent.session));const paths=differences(accepted.files,files)
    if(paths.length)changes.push({taskId:accepted.taskId,paths,reason:'已验收，交付物变化待复核'})
   }catch(e){signal.throwIfAborted();changes.push({taskId:accepted.taskId,paths:accepted.paths,reason:String(e)})}
  }
  if(JSON.stringify(job.changes)!==JSON.stringify(changes))this.update(agent.session,{...this.state(agent.session),changes})
 }
 async before(agent:Agent,signal:AbortSignal):Promise<void>{
  signal=AbortSignal.any([signal,this.stopped.signal])
  const job=this.state(agent.session)
  if(!this.active(agent))throw new Error('长任务未运行，请在界面继续。')
  if(job.cwd!==agent.session.header.cwd)throw new Error('工作目录与任务绑定不一致；请创建新任务。')
  // Accepted deliverables are rehashed once per turn; scoring calls verifyChanges again before judging.
  const turn=this.turnJobs.get(agent)?.turn??-1
  if(this.verifiedTurn.get(agent)!==turn){await this.verifyChanges(agent,signal);this.verifiedTurn.set(agent,turn)}
  // Changes are addressed explicitly with revalidateTaskIds; never erase history or reset a dependency chain.
  const current=this.state(agent.session),limits=this.jobLimits(current)
  if(current.mode==='long'&&current.phase==='active'&&current.budget&&!current.budget.warned80){
   const used=Math.max(current.toolCalls/limits.toolCalls,(current.elapsedMs+Math.max(0,Date.now()-current.activeSince))/(limits.minutes*60000))
   if(used>=0.8)this.update(agent.session,{...current,budget:{...current.budget,warned80:true},reason:current.reason||'长任务预算已用 80%，用尽后可在任务菜单追加额度。'})
  }
 }
 revalidate(agent:Agent,ids:string[],reason:string):void{
  const job=this.state(agent.session)
  for(const id of ids){if(!job.acceptances.some(a=>a.taskId===id))throw new Error('只能定向复验已有通过记录的任务：'+id);if(!job.changes.some(change=>change.taskId===id))throw new Error('未检测到该已通过项的交付物变化，保留原验收：'+id)}
  this.update(agent.session,{...job,revalidating:ids,reason})
 }
 unresolvedChanges(agent:Agent):JobState['changes']{
  const job=this.state(agent.session)
  return job.changes.filter(change=>!job.revalidating.includes(change.taskId))
 }
 assertUnchanged(agent:Agent):void{const unresolved=this.unresolvedChanges(agent);if(unresolved.length)throw new Error('已验收交付物变化，请核查差异并单独提交 revalidateTaskIds 和 repairAnalysis：'+JSON.stringify(unresolved))}
 async evaluate(agent:Agent,request:LayaCompletionRequest,signal:AbortSignal):Promise<LayaCompletionScore>{
  const job=this.state(agent.session),selection=job.reviewer
  const local = !selection || selection.backend==='laya'
  const {criteria, criterionEvidence, ...base} = request
  const judged = {...base, ...(local && criteria?.length ? {criteria, criterionEvidence} : {}),
    ...(local && job.signalMode!=='off' ? {signals:job.signalMode,excludedSignals:job.reviewerSignalExclusions} : {})}
  const result=await this.ctx.reviewers.evaluate(selection&&job.resolvedReviewerModel?{...selection,model:job.resolvedReviewerModel}:selection,judged,signal,agent)
  const score=retainRequestedCriteria(result, local ? criteria : undefined)
  if(local && job.signalMode==='gate' && (job.reviewerRole!=='advisory' || request.taskType==='opinion')){
   const missing=missingGated(request.taskType ?? 'execution',score.signals,job.signalGates)
   if(missing.length)throw new Error('Laya did not answer gated signal '+missing.join(', ')+'; no pass was recorded.')
  }
  signal.throwIfAborted()
  if(!this.active(agent)||this.state(agent.session).jobId!==job.jobId||this.stopped.signal.aborted)throw new Error('评分期间任务已停止，未发布结果。')
  if(selection?.backend==='jev'){
   if(job.resolvedReviewerModel&&job.resolvedReviewerModel!==score.model)throw new Error('JEV 实际模型版本改变，请核查接口后继续；保留已通过记录。')
   if(!job.resolvedReviewerModel){this.update(agent.session,{...this.state(agent.session),resolvedReviewerModel:score.model});await this.ctx.sessions.flush(agent.session)}
  }
  return score
 }
 async route(agent:Agent,kind:'coding'|'non_coding',reason:string,signal:AbortSignal):Promise<void>{
  const job=this.state(agent.session)
  const expected = job.implementation && (job.implementation.kind ?? 'coding')
  if(expected && expected!=='pending' && kind!==expected)throw new Error('该新任务已根据用户反馈分流为 '+expected+'。')
  if(job.route!=='pending'){if(job.route!==kind)throw new Error('当前任务的分流已固定；不能切换分类绕过验收。');return}
  signal.throwIfAborted()
  this.update(agent.session,{...job,route:kind,routingReason:reason})
  await this.ctx.sessions.flush(agent.session)
  if((kind==='coding'&&job.reviewEnabled&&job.reviewerRole!=='advisory')||(kind==='non_coding'&&job.nonCodingMode==='independent')){try{await this.ctx.reviewers.require(job.reviewer)}catch(error){this.pause(agent,String(error));throw error}}
 }
 async prepare(agent:Agent,item:LayaTaskAssessment,signal:AbortSignal):Promise<Acceptance>{
  const paths=item.affectedPaths??[]
  if(item.taskType!=='opinion'&&paths.length===0)throw new Error('执行任务必须在 plan.md 的 affectedPaths 中声明实际交付路径；文本分析可用 taskType=opinion。')
  return {jobId:this.state(agent.session).jobId!,taskId:item.id,at:Date.now(),fingerprint:item.fingerprint,result:item.result,evidenceIds:[...item.evidenceIds],score:0,paths:[...paths],manifestVersion:2,files:await capture(agent,paths,signal,2,this.manifestCache(agent.session))}
 }
 async accept(agent:Agent,prepared:Acceptance,score:number|null,signal:AbortSignal):Promise<void>{
  const fresh=await capture(agent,prepared.paths,signal,prepared.manifestVersion,this.manifestCache(agent.session))
  if(!this.active(agent)||this.stopped.signal.aborted||this.state(agent.session).jobId!==prepared.jobId)throw new Error('评分期间任务已暂停，未发布通过结果。')
  if(differences(prepared.files,fresh).length)throw new Error('交付物在评分期间变化，结果未通过；请重新提交。')
  this.update(agent.session,{...this.state(agent.session),acceptances:[...this.state(agent.session).acceptances,{...prepared,score}],revalidating:this.state(agent.session).revalidating.filter(id=>id!==prepared.taskId),changes:this.state(agent.session).changes.filter(x=>x.taskId!==prepared.taskId)})
  await this.ctx.sessions.flush(agent.session)
 }
 attempt(agent:Agent,key:string):void{
  const job=this.state(agent.session),limits=this.jobLimits(job)
  if(job.assessments>=limits.assessments){this.pause(agent,'评分预算已用尽。');throw new Error('评分预算已用尽。')}
  if(job.noProgress>=limits.noProgress){this.pause(agent,'连续无有效进展达到上限。');throw new Error('连续无有效进展达到上限，请核查证据后继续。')}
  if(job.lastProgress===key){const next={...job,noProgress:job.noProgress+1};this.update(agent.session,next);if(next.noProgress>=limits.noProgress)this.pause(agent,'相同证据与交付物重复提交，未再次请求评分。');throw Object.assign(new Error('证据和交付物未变化，未重复评分；先取得新的有效进展。'),{name:'NoEffectiveProgress'})}
  this.update(agent.session,{...job,assessments:job.assessments+1,lastProgress:key})
 }
 verdict(agent:Agent,passed:boolean):void{const job=this.state(agent.session);this.update(agent.session,{...job,noProgress:passed?0:job.noProgress+1});if(!passed&&job.noProgress+1>=this.jobLimits(job).noProgress)this.pause(agent,'连续三次或配置次数的修复未通过，已暂停。')}
  completed(agent:Agent):void{
  const job=this.state(agent.session),limits=this.jobLimits(job)
  const totalTokens=job.inputTokens+job.outputTokens
  const tokenPct=limits.modelTokens>0?` (${Math.round(totalTokens/limits.modelTokens*100)}%)`:''
  const inPrice=job.inputPerMillion||this.config.inputPerMillion.get(),outPrice=job.outputPerMillion||this.config.outputPerMillion.get()
  const costUsed=inPrice>0&&outPrice>0?(job.inputTokens*inPrice+job.outputTokens*outPrice)/1000000:null
  const costPart=costUsed!==null?(limits.cost>0?` · 费用 ${costUsed.toFixed(4)}/${limits.cost} (${Math.round(costUsed/limits.cost*100)}%)`:` · 费用 ${costUsed.toFixed(4)}`):''
  const usageNote=`（Token ${totalTokens.toLocaleString('en-US')}/${limits.modelTokens.toLocaleString('en-US')}${tokenPct}${costPart}）`
  const accepted = [...new Map(job.acceptances.map(item => [item.taskId,item])).values()]
  const hostApproved = accepted.filter(item=>item.basis==='deterministic')
  const reviewed = hostApproved.filter(item=>item.concerns?.length).length
  const hostSummary = hostApproved.length
    ? `宿主执行的检查判定 ${hostApproved.length} 项通过${accepted.length>hostApproved.length ? `，Laya 判定 ${accepted.length-hostApproved.length} 项观点通过` : ''}${reviewed ? `；Laya 对 ${reviewed} 项提出复核意见` : ''}。`
    : ''
  const base=job.reviewerRole==='advisory' && job.route==='coding' && hostSummary ? hostSummary : job.route==='non_coding'?(job.nonCodingMode==='direct'?'非代码任务已正常完成。':job.nonCodingMode==='selfCheck'?'非代码任务已完成主模型自检。':'非代码任务已通过独立验收。'):job.reviewEnabled?'全部任务与整体交付均已通过独立验收。':'代码任务已完成主模型自检，未进行独立验收。'
  this.update(agent.session,{...job,phase:'done',reason:base+usageNote,elapsedMs:job.elapsedMs+Math.max(0,Date.now()-job.activeSince),activeSince:0})
 }
 async snapshot(id?:string):Promise<Snapshot>{
  const session=id?this.ctx.sessions.get(id as Session['id']):undefined,review=session?this.ctx.get('claudeCompletionReviews')?.reviewOf(session):undefined
  const job=session?this.state(session):null
  const loop=loopSettingsSchema.parse(Object.fromEntries(Object.keys(loopSettingsSchema.shape).map(key=>[key,this.config.loop[key as keyof typeof loopSettingsSchema.shape].get()??null])))
  return {reviewer:await this.ctx.reviewers.view(),loop,job,laya:{phase:this.ctx.get('layaController')?.status().phase??'disabled',error:this.ctx.get('layaController')?.status().error??null},settings:{reviewerRole:this.config.reviewerRole.get(),reviewerSignals:this.config.reviewerSignals.get(),reviewerSignalGates:this.config.reviewerSignalGates.get(),testGuard:this.config.testGuard.get(),independentReview:this.config.independentReview.get(),confirmPlan:this.config.loop.confirmPlan.get(),nonCodingMode:this.config.nonCodingMode.get(),reviewerArbitration:this.config.reviewerArbitration.get(),reviewerArbitrationMargin:this.config.reviewerArbitrationMargin.get(),autoDelegate:this.config.autoDelegate.get(),maxDelegates:this.config.maxDelegates.get(),maxModelTokens:this.config.maxModelTokens.get(),maxCost:this.config.maxCost.get(),inputPerMillion:this.config.inputPerMillion.get(),outputPerMillion:this.config.outputPerMillion.get(),threshold:this.config.loop.layaReviewThreshold.get(),noProgressLimit:this.config.noProgressLimit.get(),maxToolCalls:this.config.maxToolCalls.get(),maxAssessments:this.config.maxAssessments.get(),maxMinutes:this.config.maxMinutes.get()},planPath:review?.plan?.path??null,currentTaskId:review?.tasks.find(t=>!review.assessments[t.id]?.passed)?.id??null,tasks:review?.tasks.map(t=>({id:t.id,title:t.title,passed:review.assessments[t.id]?.passed===true}))??[]}
 }
 @Remote
 /** Pause a freshly imported plan until the user confirms it. */
 async awaitPlanConfirmation(agent:Agent):Promise<void>{
  const job=this.state(agent.session)
  if(job.planConfirmed||job.phase!=='active')return
  this.update(agent.session,{...job,planAwaitingConfirmation:true})
  await this.ctx.sessions.flush(agent.session)
 }
 async request(raw:Request):Promise<Snapshot>{return this.dispatch(raw)}
 /** Admit a real follow-up through the same session driver as the composer, including cold desktop sessions. */
 private async wakeSession(session:Session):Promise<void>{
  const content=[{type:'text' as const,text:'继续当前长任务，沿用已有计划和通过记录，从第一个未完成项接着执行。'}]
  const controller=this.ctx.get('sessionController')
  if(controller){
   await controller.prompt({sessionId:session.id,requestId:randomUUID() as SessionRequestId,mode:'queue',content},this.stopped.signal)
   return
  }
  // A headless host may provide the native agent loop without the desktop controller.
  const agent=this.ctx.get('agents')?.get(session.id)
  if(!agent)throw new Error('当前会话没有可用的执行器；重新打开此会话后可以重试。')
  agent.followup(createUserMessage({source:{kind:'user'},content}))
 }
 async decideFeedback(agent:Agent,decision:FeedbackDecision,callIds:readonly string[],signal:AbortSignal):Promise<void>{
  const review=this.ctx.get('claudeCompletionReviews')?.reviewOf(agent.session)
  if(!review?.jobId || review.feedback?.id!==decision.id)throw new Error('This feedback is stale. Read the current feedback ID.')
  const op=decision.action==='new'?'new':decision.action==='discuss'?'status':'resume'
  await this.dispatch({op,sessionId:agent.session.id},review.turn,{jobId:review.jobId,decision,callIds,signal})
  if(decision.action==='new'){this.turnJobs.delete(agent);this.verifiedTurn.delete(agent)}
 }
 private async dispatch(raw:Request,inputTurn:number|null=null,feedback?:{jobId:string;decision:FeedbackDecision;callIds:readonly string[];signal:AbortSignal}):Promise<Snapshot>{
  const request=requestSchema.parse(raw)
  if(request.op==='cancelReviewerTest'){this.ctx.reviewers.cancel();return this.snapshot()}
   if(request.op==='testReviewer'){await this.ctx.reviewers.test(request.backend);return this.snapshot()}
  const operation=async()=>{
   if(request.op==='saveReviewer'){await this.ctx.reviewers.save(request.reviewer,request.apiKey);return this.snapshot()}
   if(request.op==='patchReviewer'){
    const current=(await this.ctx.reviewers.view()).settings
    if(request.apiKey&&!request.reviewer.endpoint)throw new Error('保存密钥时须提供对应的云端接口地址。')
    await this.ctx.reviewers.save({...current,...request.reviewer},request.apiKey)
    return this.snapshot()
   }
   if(request.op==='settings')return this.snapshot()
   if(request.op==='supplement'){
    const session=this.ctx.sessions.get(request.sessionId as Session['id'])
    if(session===undefined)throw new Error('没有找到要补充需求的会话。')
    if(!this.state(session).jobId)throw new Error('当前会话没有可补充的长任务。')
    session.append('user/message',createUserMessage({source:{kind:'long-task-supplement',form:'notice',summary:'补充需求'},
     content:[{type:'text',text:'补充需求：'+request.text}]}),{surfaceOp:'append'})
    await this.ctx.sessions.flush(session)
    return this.snapshot(request.sessionId)
   }
   if(request.op==='setSticky'||request.op==='clearSticky'){
    const session=this.ctx.sessions.get(request.sessionId as Session['id'])
    if(!session||session.header.origin==='subagent')throw new Error('会话不存在或不是主会话。')
    if(!this.sticky)throw new Error('当前未加载即时贴模块。')
    if(request.op==='clearSticky')this.sticky.clear(session)
    else this.sticky.set(session,{current:request.current,next:request.next,blocked:request.blocked},'user')
    await this.ctx.sessions.flush(session)
    return this.snapshot(request.sessionId)
   }
   if(request.op==='saveReviewPolicy'){
    const {op,enabled,confirmPlan,...fields}=request
    const patch={...fields,...(enabled===undefined?{}:{independentReview:enabled})}
    await this.ctx.settings.mutate('long-task',[
     ...Object.entries(patch).map(([key,value])=>({op:'set' as const,path:[key],value})),
     ...(confirmPlan===undefined?[]:[{op:'set' as const,path:['loop','confirmPlan'],value:confirmPlan}]),
    ])
    return this.snapshot()
   }
   if(request.op==='saveLoop'){await this.ctx.settings.update('long-task',{loop:request.loop});return this.snapshot()}
   if(request.op==='save'){
    const prices={maxModelTokens:request.maxModelTokens??this.config.maxModelTokens.get(),maxCost:request.maxCost??this.config.maxCost.get(),inputPerMillion:request.inputPerMillion??this.config.inputPerMillion.get(),outputPerMillion:request.outputPerMillion??this.config.outputPerMillion.get()}
    if(prices.maxCost>0&&(prices.inputPerMillion<=0||prices.outputPerMillion<=0))throw new Error('启用费用预算须填写输入与输出的每百万 Token 单价。')
    const {op,threshold,...fields}=request
    await this.ctx.settings.update('long-task',{...fields,...(threshold===undefined?{}:{loop:{layaReviewThreshold:threshold}})})
    return this.snapshot()
   }
   const session=this.ctx.sessions.get(request.sessionId as Session['id']);if(!session||session.header.origin==='subagent')throw new Error('会话不存在或不是主会话。')
   let job=this.state(session)
   const previous=job
   const wake=request.op==='resumeTurn'
   if(wake){
    if(job.jobId!==request.jobId||!['active','paused','blocked'].includes(job.phase))throw new Error('当前任务已变更或结束，请查看最新的长任务状态。')
    if(job.resumeRequested||(job.phase==='active'&&this.ctx.get('agents')?.get(session.id)?.status==='running'))return this.snapshot(request.sessionId)
   }
   const decision=feedback?.decision
   if(feedback){
    feedback.signal.throwIfAborted()
    if(job.jobId!==feedback.jobId || job.mode!=='long' || !['active','paused','blocked'].includes(job.phase)
      || this.ctx.get('claudeCompletionReviews')?.reviewOf(session)?.feedback?.id!==feedback.decision.id)throw new Error('The task or feedback changed; read the current state.')
    if(request.op==='new' && job.pendingCalls.some(id=>!feedback.callIds.includes(id)))throw new Error('An earlier action still has an unknown result. Verify it before starting a new task.')
   }
   if(request.op==='status'){
    if(feedback){
     if(job.phase==='active')this.update(session,{...job,phase:'paused',resumeRequested:false,elapsedMs:job.elapsedMs+Math.max(0,Date.now()-job.activeSince),activeSince:0,reason:'已按用户反馈暂停执行，保留当前任务。'})
     recordFeedback(session,{type:'decided', jobId:feedback.jobId,decision:feedback.decision})
     await this.ctx.sessions.flush(session)
    }
    return this.snapshot(request.sessionId)
   }
   if(request.op==='pause' && (job.phase==='done' || job.phase==='ended'))return this.snapshot(request.sessionId)
   if(request.op==='long'||request.op==='new'||request.op==='resume'||wake){
    if(request.op==='new'&&!feedback&&job.phase==='active')throw new Error('先暂停或结束当前任务，再新建任务。')
    if (request.op === 'new' || !job.jobId || job.phase === 'ended' || job.phase === 'done') {
     const jobId = randomUUID(), cwd = session.header.cwd ?? '', now = Date.now()
     const previous = feedback ? this.ctx.get('claudeCompletionReviews')?.reviewOf(session)?.plan?.document : null
     const phase = feedback && job.phase !== 'done' ? 'ended' : job.phase
     const signalMode = this.config.reviewerSignals.get(), excludedSignals = new Set<string>(retiredReviewerSignals)
     const testGuard = this.config.testGuard.get(), reviewer = this.ctx.reviewers.selection()
     const [baselineCommit, baseline] = await Promise.all([
      captureBaselineCommit(cwd).catch(() => null), captureBaselineSnapshot(cwd, feedback?.signal),
     ])
     job = {...empty(), jobId, cwd, startedAt:now, inputTurn, evidenceFormat:2, behaviorContractVersion:1, signalMode,
      reviewerSignalExclusions:[...excludedSignals],
      signalGates:signalMode==='gate'
       ? Object.fromEntries(Object.entries(this.config.reviewerSignalGates.get()).filter(([name])=>!excludedSignals.has(name)))
       : {},
      testGuard, baselineCommit, hostDetectors:this.config.hostDetectors.get(), testGuardVersion:1, baselineTree:baseline.tree, baselineUntracked:baseline.untracked, baselineComplete:baseline.complete,
      inputPerMillion:this.config.inputPerMillion.get(), outputPerMillion:this.config.outputPerMillion.get(),
      history:job.jobId ? [...job.history,{jobId:job.jobId,phase,at:now}] : job.history,
      implementation:job.jobId ? {planPath:resolve(cwd,'.dsh','long-task',jobId,'plan.md'),
       analysisScopeHash:previous ? planScopeHash(previous) : null, kind:decision?.kind ?? 'pending', ...(decision?{feedbackId:decision.id}:{})} : null,
      threshold:this.config.loop.layaReviewThreshold.get(),reviewer:reviewer,
      reviewerRole:reviewer.backend==='laya' ? this.config.reviewerRole.get() : 'gate',
      reviewEnabled:this.config.independentReview.get(),nonCodingMode:this.config.nonCodingMode.get(),
      reviewerArbitration:false,reviewerArbitrationMargin:this.config.reviewerArbitrationMargin.get(),
      autoDelegate:this.config.autoDelegate.get(),maxDelegates:this.config.maxDelegates.get(),
      planConfirmed:!this.config.loop.confirmPlan.get(),budget:{limits:this.budgetLimits(),extra:{},warned80:false}}
    }
    if(job.route==='coding'&&job.reviewEnabled&&job.reviewerRole!=='advisory' && (!feedback || job.phase!=='active'))await this.ctx.reviewers.require(job.reviewer)
    if(feedback){feedback.signal.throwIfAborted();if(this.ctx.get('claudeCompletionReviews')?.reviewOf(session)?.feedback?.id!==decision?.id)throw new Error('The feedback changed during the decision.')}
    job={...job,...(request.op==='resume'||wake) && job.phase!=='idle'?{...(!feedback||job.phase!=='active'?{noProgress:0,lastProgress:''}:{}),
     planConfirmed:decision?.action==='revise'?job.planConfirmed:(job.planConfirmed || !feedback || job.planAwaitingConfirmation),planAwaitingConfirmation:false}:{},
     resumeRequested:wake,mode:'long',phase:'active',reason:job.pendingCalls.some(id=>!feedback?.callIds.includes(id))?'存在结果不确定的旧动作，先核查真实产物；禁止自动重试。':'',activeSince:job.activeSince || Date.now()}
   }else if(request.op==='extend'){
    const added:Partial<BudgetLimits>={}
    if(request.toolCalls)added.toolCalls=request.toolCalls
    if(request.minutes)added.minutes=request.minutes
    if(request.modelTokens)added.modelTokens=request.modelTokens
    if(request.cost)added.cost=request.cost
    if(request.assessments)added.assessments=request.assessments
    if(!Object.keys(added).length)throw new Error('没有要追加的预算额度。')
    if(!job.jobId||!['active','paused','blocked'].includes(job.phase))throw new Error('仅进行中或已暂停的任务可以追加预算。')
    const extra={...job.budget?.extra}
    for(const key of Object.keys(added) as (keyof BudgetLimits)[])extra[key]=(extra[key]??0)+(added[key]??0)
    job={...job,budget:{limits:job.budget?.limits??this.budgetLimits(),extra,warned80:job.budget?.warned80??false}}
   }else if(request.op==='acknowledge')job={...job,pendingCalls:[],reason:'用户已核查上次不确定动作，仍须按真实证据继续。'}
   else if(request.op==='end')job={...job,mode:'ordinary',phase:'ended',resumeRequested:false,reason:'用户结束任务。',elapsedMs:job.elapsedMs+(job.activeSince?Date.now()-job.activeSince:0),activeSince:0}
   else job={...job,mode:request.op==='ordinary'?'ordinary':'long',phase:job.phase==='done'||job.phase==='ended'?job.phase:job.jobId?'paused':'idle',resumeRequested:false,reason:request.op==='ordinary'?'已切换普通模式，原任务保留。':'用户暂停任务。',elapsedMs:job.elapsedMs+(job.activeSince?Date.now()-job.activeSince:0),activeSince:0}
   this.update(session,job)
   if(request.op==='pause'){
    const agent=this.ctx.get('agents')?.get(session.id)
    if(agent?.status==='running'){
     if(typeof agent.cancel==='function')agent.cancel({kind:'user'},{keepInbox:true})
     else (agent as unknown as {abort():void}).abort()
    }
   }
   if(wake){
    try{await this.wakeSession(session)}
    catch(error){
     this.update(session,{...previous,resumeRequested:false})
     await this.ctx.sessions.flush(session)
     throw error
    }
   }
   if(feedback)recordFeedback(session,{type:'decided',jobId:feedback.jobId,decision:feedback.decision})
   await this.ctx.sessions.flush(session);return this.snapshot(request.sessionId)
  }
  const pending=this.writes.then(operation);this.writes=pending.catch(()=>{});return pending
 }
}

declare module '@deepseek-ai/dsh-llm' {interface MessageSourceMap {'long-task-state':{kind:'long-task-state';form:'notice';summary:string;job:JobState};'long-task-supplement':{kind:'long-task-supplement';form:'notice';summary:string}}}

declare module '@deepseek-ai/dsh-session/types' {interface PluginRecordMap {'plugin:long-task/state':JobState|JobDelta}}
