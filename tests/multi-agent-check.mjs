/** Installed-runtime check: team, subagent and long-task child tool wiring. */
import {formalRequire,nativeExecutorPackages} from './formal-imports.mjs'
import assert from 'node:assert/strict'
import {mkdtempSync,realpathSync,writeFileSync,rmSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reportPath} from './report-path.mjs'
const {Context}=await import(formalRequire.resolve('@deepseek-ai/cordis'))
const {mountRootInclude,readProfilePatches}=await import(formalRequire.resolve('@deepseek-ai/dsh-app-boot'))
const {LlmAdapter}=await import(formalRequire.resolve('@deepseek-ai/dsh-llm'))
const load=async name=>{const m=await import(formalRequire.resolve('@deepseek-ai/'+name));return m.default??m}
const root=realpathSync(mkdtempSync(join(tmpdir(),'dsh-multi-agent-'))),ctx=new Context(),handles=[],checks=[]
ctx.baseUrl=pathToFileURL(root+'/').href;mkdirSync(join(root,'home'))
ctx.provide('profileContext',{home:join(root,'home'),dir:root,name:'fixture',cwd:root,patchPath:join(root,'cordis.patch.yml'),installAnchor:join(root,'package.json'),startedBundles:[],overlays:[]})
writeFileSync(join(root,'cordis.patch.yml'),'[]');writeFileSync(join(root,'package.json'),'{}')
class Model extends LlmAdapter{
 async resolveModel(provider,id){return{provider,id,name:id,inputModalities:['text']}}
 async* stream(){yield{type:'block-start',index:0,blockType:'text'};yield{type:'block-end',index:0,block:{type:'text',text:'Child worker finished the requested check.'}};yield{type:'finish',reason:{kind:'stop'}}}
}
const waitFor=async(fn,timeout=8000)=>{const end=Date.now()+timeout;for(;;){const value=await fn();if(value)return value;if(Date.now()>end)throw Error('timeout waiting for value');await new Promise(r=>setTimeout(r,100))}}
const readSessionEvents=async id=>{const disk=await ctx.sessionPersistence.open(id,'read');try{const {events}=await disk.read();return events}finally{await disk.close()}}
try{
 await ctx.plugin(await load('cordis-plugin-loader')).await();ctx.loader.builtins.group=await load('cordis-plugin-group');ctx.loader.builtins.include=await load('cordis-plugin-include')
 const rows=['dsh-llm','dsh-session','dsh-session-projection','dsh-system-prompt','dsh-tools',...nativeExecutorPackages,'dsh-agent','dsh-agent-loop','dsh-typert-registry','dsh-api-remote-access','dsh-api-gateway','dsh-config-editor','dsh-settings','dsh-agent-preset-registry'].map((name,i)=>({id:'core-'+i,name:'@deepseek-ai/'+name,...name==='dsh-agent-loop'?{config:{agents:[]}}:name==='dsh-agent-preset-registry'?{config:{default:'standard'}}:{}}))
 rows.push(
  {id:'persist',name:'@deepseek-ai/dsh-session-persistence-jsonl',config:{root:join(root,'sessions'),compression:'none'}},
  {id:'fs',name:'@deepseek-ai/dsh-fs-local',config:{cwd:root}},
  {id:'working-directory',name:'@deepseek-ai/dsh-working-directory',config:{defaultDirectory:root}},
  {id:'session-query',name:'@deepseek-ai/dsh-session-query'},
  {id:'subagent',name:'@deepseek-ai/dsh-subagent'},
  {id:'spawn',name:'@deepseek-ai/dsh-subagent-spawn-in-process',config:{providerName:'spawn'}},
  {id:'fork',name:'@deepseek-ai/dsh-subagent-fork-in-process',config:{providerName:'fork'}},
  {id:'agent-team',name:'@deepseek-ai/dsh-experimental-agent-team',config:{maxMembers:8,maxTasks:256,maxMessageBytes:65536,disposalTimeoutMs:5000}},
  {id:'tool-agent-team',name:'@deepseek-ai/dsh-experimental-tool-agent-team',config:{freshProvider:'spawn',forkProvider:'fork'}},
  {id:'standard',name:'@deepseek-ai/dsh-agent-preset',config:{id:'standard',plugins:[]}},
  {id:'long-task',name:process.env.DSH_LONG_TASK_TEST_HOST??resolve(import.meta.dirname,'../lib/index.js'),config:{loop:{maxToolTurns:0}}},
 )
 const bundle=join(root,'node_modules/@fixture/runtime');mkdirSync(bundle,{recursive:true});writeFileSync(join(bundle,'package.json'),JSON.stringify({name:'@fixture/runtime',version:'1.0.0',dsh:{bundle:{patch:'./cordis.patch.yml'}}}));writeFileSync(join(bundle,'cordis.patch.yml'),JSON.stringify([{insert:rows}]))
 writeFileSync(join(root,'package.json'),JSON.stringify({private:true,dependencies:{'@fixture/runtime':'1.0.0'},dsh:{profile:{bundles:['@fixture/runtime']}}}));writeFileSync(join(root,'cordis.yml'),'[]')
 await mountRootInclude(ctx,join(root,'cordis.yml'),readProfilePatches('dsh',ctx.profileContext));await ctx.loader.await()
 const missing=[...ctx.loader.entries()].filter(e=>e.fiber?.state!==2&&e.fiber?.error).map(e=>[e.options.id,String(e.fiber?.error)])
 assert.ok(ctx.get('agentTeams'),'agentTeams service must load')
 assert.ok(ctx.get('subagents'),'subagents service must load')
 ctx.llm.registerAdapter(['fixture'],new Model())
 const create=async(id,preset='standard')=>{const h=await ctx.agents.create({sessionId:id,meta:{cwd:root,agentPreset:preset},agentOptions:{provider:'fixture',model:'fixture'},setup:async child=>{await ctx.agentPresets.mount(child,preset)}});handles.push(h);return h.agent}
 const toolNames=agent=>ctx.tools.schemas(agent).map(t=>t.name)
 const lead=await create('team-lead')
 const spawned=await ctx.agentTeams.spawnTeammate(lead,{name:'worker',description:'Verify team wiring',prompt:[{type:'text',text:'Report that the team worker is alive.'}],context:'fresh',provider:'spawn',signal:AbortSignal.timeout(30000)})
 const childHeader=await waitFor(async()=>{try{return (await readSessionEvents(spawned.member.id)).find(e=>e.type==='request/header')}catch{return undefined}})
 const childTools=childHeader.data.header.tools.map(t=>t.name)
 checks.push({check:'team spawn',member:spawned.member.target,status:spawned.member.status,childTools:childTools.filter(n=>['loop_tasks','laya_tasks','snip','plan_agent','spawn_teammate','team_task_create','subagent'].includes(n))})
 const task=await ctx.agentTeams.createTask(lead,{subject:'team-check',description:'Verify the shared task board'})
 const listed=ctx.agentTeams.listTasks(lead)
 checks.push({check:'team task',taskId:task.id,revision:task.revision,listed:listed.length})
 // Long-task primary: a child spawned under the long-task preset must not receive loop tools.
 const long=await create('long-lead')
 await ctx.agentPresets.select(long,'long-task')
 await ctx.longTasks.request({op:'long',sessionId:long.id})
 assert.ok(toolNames(long).includes('loop_tasks'));assert.ok(!toolNames(long).includes('laya_tasks'))
 const longSpawn=await ctx.agentTeams.spawnTeammate(long,{name:'long-worker',description:'Long-task child wiring',prompt:[{type:'text',text:'Report from a long-task child.'}],context:'fresh',provider:'spawn',signal:AbortSignal.timeout(30000)})
 const longHeader=await waitFor(async()=>{try{return (await readSessionEvents(longSpawn.member.id)).find(e=>e.type==='request/header')}catch{return undefined}})
 const longChildTools=longHeader.data.header.tools.map(t=>t.name)
 checks.push({check:'long-task child',phase:ctx.longTasks.state(long.session).phase,reason:ctx.longTasks.state(long.session).reason,childTools:longChildTools.filter(n=>['loop_tasks','laya_tasks','snip','plan_agent','spawn_teammate','team_task_create','subagent'].includes(n))})
 const report={missing,checks}
 writeFileSync(reportPath('long-task-multi-agent-check-20261117.json'),JSON.stringify(report,null,2))
 console.log(JSON.stringify(report,null,2))
}finally{for(const h of handles.reverse())await h.dispose();await ctx.fiber.dispose();rmSync(root,{recursive:true,force:true})}
