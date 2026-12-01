/** Add one native choice using the deployment's existing Standard composition. */
import {Service,type Context} from '@deepseek-ai/cordis'
import * as include from '@deepseek-ai/cordis-plugin-include'
import {entryListProblem,type PresetDefinition} from '@deepseek-ai/dsh-agent-preset-registry'
import {load,type Schema} from 'js-yaml'
// DSH 0.2.3 parses the entry-list dialect with parseEntryYaml; earlier runtimes only
// export the schema, so the same plugin build must support both Host versions.
const dialect:{
 parseEntryYaml?:(content:string)=>unknown
 entryListSchema?:Schema
}=include
function parseEntryList(content:string):unknown{
 if(dialect.parseEntryYaml)return dialect.parseEntryYaml(content)
 if(!dialect.entryListSchema)throw new Error('DSH preset YAML parser is unavailable.')
 return load(content,{schema:dialect.entryListSchema})
}
export const LONG_TASK_PRESET='long-task'
export const PLAN_PRESET='long-task-plan'
function checkRows(value:unknown):asserts value is PresetDefinition['plugins']{
 const problem=entryListProblem(value);if(problem)throw new Error('Cannot compose long-task mode: '+problem)
}
export class LongTaskPreset {
 static inject=['agentPresets']
 constructor(private ctx:Context){}
 async* [Service.init](){
  const document=await this.ctx.agentPresets.readDocument('standard')
  const plugins=parseEntryList(document.content);checkRows(plugins)
  yield await this.ctx.agentPresets.register({id:LONG_TASK_PRESET,name:'Auto-Loop',
   description:'自主自循环模式：先判断是否为代码任务，再按验收开关与测试保护执行 plan.md、Laya/Jev 验收或主模型自检；非代码任务正常回答。',order:1.5,plugins})
  yield await this.ctx.agentPresets.register({id:PLAN_PRESET,name:'Auto-Loop 规划子代理',
   description:'只读勘察：仅允许读取、搜索、会话查询与网页查询，不写入、不委托、不调用自循环工具。',order:1.6,
   plugins:[...plugins,{id:'plan-guard',name:'@deepseek-ai/dsh-long-task/plan-guard'}]})
 }
}
