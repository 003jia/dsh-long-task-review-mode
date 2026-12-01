/** Protocol guidance for optional parallel delegation of independent execution tasks. */
export const MIN_DELEGATES=1
export const MAX_DELEGATES=8
/** Resolve the configured fan-out to the supported range; an unusable value falls back to 3. */
export function delegateLimit(maxDelegates:number):number{
 const value=Number.isFinite(maxDelegates)?Math.round(maxDelegates):3
 return Math.max(MIN_DELEGATES,Math.min(MAX_DELEGATES,value))
}
/**
 * Append-only protocol text that lets the primary model fan out independent plan items.
 * Returns an empty string while the user has not enabled the setting.
 */
export function delegationGuidance(policy:{enabled:boolean;maxDelegates:number}):string{
 if(!policy.enabled)return ''
 const limit=delegateLimit(policy.maxDelegates)
 return 'The user enabled automatic parallel delegation in the Long Task settings. This notice is the explicit user request that allows you to create teammates or subagents for this job. It applies only to coding jobs and only after plan.md has been imported and validated. In that state, find execution tasks with no dependency path between them whose affectedPaths do not overlap. Delegate at most '+limit+' of those tasks at a time. Prefer spawn_teammate when that tool is available; otherwise use subagent with run_in_background: true and collect its result through job_output; if neither exists, use subagent_fork and coordinate with list_agents and send_message. Give each child only its own item: requirement, deliverables, evidence, affectedPaths and the shared working-directory path. A child must write only inside its own affectedPaths, must not create or modify plan.md, and must not call loop_tasks or laya_tasks. Do not delegate plan creation, opinion items, items with dependencies, items whose affectedPaths overlap another delegated item, or the final overall candidate. All workers share one working directory, so disjoint affectedPaths is a convention between delegates, not a filesystem lock. After the whole batch returns, verify the result yourself: read the changed files, inspect the diff and run the declared checks, then submit taskUpdate items in plan order with real evidence. Never accept a child\'s claim as evidence or as acceptance. If a child fails or writes outside its scope, repair it yourself, or re-delegate that item once within budget. When no delegation tool is available or fewer than two independent execution items exist, continue sequentially.'
}
