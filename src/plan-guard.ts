/** Read-only tool scope for the plan subagent. Mounted by the long-task-plan preset. */
import type {Context} from '@deepseek-ai/cordis'
import {PLAN_TOOL_ALLOW} from './plan-tools.ts'
export {PLAN_TOOL_ALLOW}

export const name='long-task-plan-guard'
export const inject=['tools']

/** Restrict the mounting scope to read-only inspection tools. */
export function apply(ctx:Context):void{
 const globalTools = new Set(ctx.tools.schemas().map(tool => tool.name))
 ctx.tools.restrict({allow:PLAN_TOOL_ALLOW.filter(name => globalTools.has(name))})
}
