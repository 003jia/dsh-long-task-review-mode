/** Native Loader/Agent batch regression for live siblings versus unresolved prior actions. */
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {formalRequire,nativeExecutorPackages} from './formal-imports.mjs'
const sdk=name=>import(formalRequire.resolve('@deepseek-ai/'+name))
const {Context}=await sdk('cordis')
const {LlmAdapter,ToolCallId,createUserMessage}=await sdk('dsh-llm')
const {defineTool}=await sdk('dsh-tools')
const {mountRootInclude,readProfilePatches}=await sdk('dsh-app-boot')
const root=realpathSync(mkdtempSync(join(tmpdir(),'dsh-parallel-pending-'))),ctx=new Context(),handles=[]
let frames=[],nextFrame=0,running=0,peak=0,executed=0
class Model extends LlmAdapter {
 async resolveModel(provider,id){return {provider,id,name:id,inputModalities:['text']}}
 async *stream(){
  const calls=frames[nextFrame++];assert.ok(calls,'unexpected model step')
  if(calls==='done'){yield {type:'block-start',index:0,blockType:'text'};yield {type:'block-end',index:0,block:{type:'text',text:'Finished.'}};yield {type:'finish',reason:{kind:'stop'}};return}
  for(const [index,[name,args]] of calls.entries()){
   const id=ToolCallId('parallel-'+nextFrame+'-'+index),block={type:'tool-call',id,name,arguments:JSON.stringify(args)}
   yield {type:'block-start',index,blockType:'tool-call'}
   yield {type:'tool-call-delta',index,id,name,argumentsDelta:block.arguments}
   yield {type:'block-end',index,block}
  }
  yield {type:'finish',reason:{kind:'tool-calls'}}
 }
}
async function mount(){
 ctx.baseUrl=pathToFileURL(root+'/').href;mkdirSync(join(root,'home'))
 const patchPath=join(root,'cordis.patch.yml'),installAnchor=join(root,'package.json')
 ctx.provide('profileContext',{home:join(root,'home'),dir:root,name:'fixture',cwd:root,patchPath,installAnchor,startedBundles:[],overlays:[],overlayPaths:[]})
 const load=async name=>(await sdk(name)).default
 await ctx.plugin(await load('cordis-plugin-loader')).await();ctx.loader.builtins.group=await load('cordis-plugin-group');ctx.loader.builtins.include=await load('cordis-plugin-include')
 const core=['dsh-llm','dsh-session','dsh-session-projection','dsh-system-prompt','dsh-tools',...nativeExecutorPackages,'dsh-agent','dsh-agent-loop','dsh-typert-registry','dsh-api-remote-access','dsh-api-gateway','dsh-config-editor','dsh-settings','dsh-agent-preset-registry']
 const rows=core.map(id=>({id,name:'@deepseek-ai/'+id,...id==='dsh-agent-loop'?{config:{agents:[]}}:id==='dsh-agent-preset-registry'?{config:{default:'standard'}}:{}}))
 rows.push({id:'persist',name:'@deepseek-ai/dsh-session-persistence-jsonl',config:{root:join(root,'sessions'),compression:'none'}},{id:'fs',name:'@deepseek-ai/dsh-fs-local',config:{cwd:root}},{id:'standard',name:'@deepseek-ai/dsh-agent-preset',config:{id:'standard',plugins:[]}},{id:'long-task',name:process.env.DSH_LONG_TASK_TEST_HOST??resolve(import.meta.dirname,'../lib/index.js'),config:{independentReview:false,loop:{maxToolTurns:0,disciplineMode:'off'}}})
 const bundle=join(root,'node_modules/@fixture/runtime');mkdirSync(bundle,{recursive:true})
 writeFileSync(join(bundle,'package.json'),JSON.stringify({name:'@fixture/runtime',version:'1.0.0',dsh:{bundle:{patch:'./cordis.patch.yml'}}}))
 writeFileSync(join(bundle,'cordis.patch.yml'),JSON.stringify([{insert:rows}]))
 writeFileSync(installAnchor,JSON.stringify({private:true,dependencies:{'@fixture/runtime':'1.0.0'},dsh:{profile:{bundles:['@fixture/runtime']}}}))
 writeFileSync(patchPath,'[]');writeFileSync(join(root,'cordis.yml'),'[]')
 await mountRootInclude(ctx,join(root,'cordis.yml'),readProfilePatches('dsh',ctx.profileContext));await ctx.loader.await()
 ctx.llm.registerAdapter(['fixture'],new Model())
 ctx.tools.register(defineTool({name:'fixture_parallel',description:'Independent local action',parameters:{id:{type:'string',required:true}},output:{schema:{type:'string'},render:(_a,v)=>[{type:'text',text:v}]},isConcurrencySafe:()=>true,execute:async args=>{
  running++;peak=Math.max(peak,running);executed++
  try{await new Promise(resolve=>setTimeout(resolve,30));writeFileSync(join(root,args.id+'.txt'),'done');return 'done'}finally{running--}
 }}))
}
async function run(id,stale){
 const h=await ctx.agents.create({sessionId:id,meta:{cwd:root,agentPreset:'standard'},agentOptions:{provider:'fixture',model:'fixture'},setup:async child=>{await ctx.agentPresets.mount(child,'standard')}});handles.push(h)
 const agent=h.agent;await ctx.agentPresets.select(agent,'long-task')
 if(stale){await ctx.longTasks.request({op:'long',sessionId:id});agent.session.append('tool/call',{turn:0,step:0,callId:'unresolved-old',name:'fixture_parallel',arguments:'{}'})}
 const results=[];nextFrame=0;frames=[[['loop_tasks',{kind:'non_coding',reason:'Perform independent local fixture actions.'}]],[['fixture_parallel',{id:id+'-a'}],['fixture_parallel',{id:id+'-b'}]],'done']
 let finish;const ended=new Promise(resolve=>finish=resolve)
 const off=ctx.on('session/event',(session,event)=>{if(session.id!==id)return;if(event.type==='tool/result')results.push(event.data.message);if(event.type==='turn/end')finish(event.data.reason)})
 let timer
 try{agent.followup(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'Run two independent local actions.'}]}));const reason=await Promise.race([ended,new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('turn timeout')),10000))]);await agent.whenIdle();assert.equal(reason.kind,'completed')}finally{off();clearTimeout(timer)}
 return {agent,results}
}
try{
 await mount()
 const live=await run('live',false)
 assert.equal(live.results.length,3)
 assert.ok(live.results.every(r=>!r.isError),JSON.stringify(live.results))
 assert.equal(executed,2);assert.equal(peak,2,'the two accepted actions really overlap')
 assert.deepEqual(ctx.longTasks.state(live.agent.session).pendingCalls,[])
 const count=executed,old=await run('stale',true)
 assert.equal(executed,count,'an unresolved prior action must still deny fresh writes')
 assert.equal(old.results.filter(r=>r.isError&&r.content.some(b=>b.type==='text'&&/旧动作/.test(b.text))).length,2)
 assert.deepEqual(ctx.longTasks.state(old.agent.session).pendingCalls,['unresolved-old'])
 await ctx.longTasks.request({op:'acknowledge',sessionId:'stale'})
 assert.deepEqual(ctx.longTasks.state(old.agent.session).pendingCalls,[])
 console.log('Native parallel sibling actions both succeed; unresolved prior actions remain denied until acknowledged.')
}finally{for(const h of handles.reverse())await h.dispose();await ctx.fiber.dispose();rmSync(root,{recursive:true,force:true})}
