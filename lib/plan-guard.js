//#region src/plan-tools.ts
/** Read-only inspection tools exposed to a long-task planning or review child. */
const PLAN_TOOL_ALLOW = [
	"read",
	"glob",
	"grep",
	"ls",
	"read_image",
	"describe_image",
	"get_goal",
	"job_list",
	"job_output",
	"list_agents",
	"session_search",
	"session_trace",
	"web_search",
	"web_fetch"
];
//#endregion
//#region src/plan-guard.ts
const name = "long-task-plan-guard";
const inject = ["tools"];
/** Restrict the mounting scope to read-only inspection tools. */
function apply(ctx) {
	const globalTools = new Set(ctx.tools.schemas().map((tool) => tool.name));
	ctx.tools.restrict({ allow: PLAN_TOOL_ALLOW.filter((name) => globalTools.has(name)) });
}
//#endregion
export { PLAN_TOOL_ALLOW, apply, inject, name };
