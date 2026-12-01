/** Deterministic checks declared in plan.md; a failure gates acceptance before any model review. */
import {execFile} from 'node:child_process'
import {excerpt} from './output-excerpt.ts'

export interface CheckResult{command:string;exitCode:number|null;output:string;timedOut:boolean;denied?:string}

/** One command runner; production routes through the deployment shell and approval services. */
export type CheckRunner=(command:string,cwd:string,signal:AbortSignal)=>Promise<CheckResult>

const TIMEOUT_MS=60000
export const CHECK_OUTPUT_LIMIT=4000

/** How a plan-declared check reaches the shell under one sandbox mode and approval policy. */
export type CheckApprovalPlan='direct'|'ask'|'denied'

/**
 * Decide whether a plan check needs an approval request.
 * A `danger-full-access` session already runs commands without a sandbox or an
 * approval prompt, so requesting approval would deny every check under the
 * `never` policy that normally accompanies that mode. Other modes keep the
 * approval gate; `never` there cannot ask and therefore cannot run.
 * @param sandboxMode - the session's effective sandbox mode, when known.
 * @param policy - the session's effective approval policy.
 * @returns `direct` to execute, `ask` to request approval once per command, or `denied` when the policy forbids asking.
 */
export function checkApprovalPlan(sandboxMode:string|undefined,policy:string):CheckApprovalPlan{
 if(sandboxMode==='danger-full-access')return 'direct'
 return policy==='never'?'denied':'ask'
}

/**
 * Environment retained for plan checks. Provider and cloud credentials are not
 * copied; the shell executor additionally applies its own credential scrub.
 * @returns the minimal environment entries present on this host.
 */
export function checkEnvironment():Record<string,string>{
 const env:Record<string,string>={}
 for(const key of ['PATH','HOME','TMPDIR','LANG','LC_ALL'])if(process.env[key]!==undefined)env[key]=process.env[key]!
 return env
}

export function checkOutput(output:string,format:1|2):string{
 if(format===2)return excerpt(output,CHECK_OUTPUT_LIMIT)
 return output.slice(0,CHECK_OUTPUT_LIMIT)+(output.length>CHECK_OUTPUT_LIMIT?'\n[output truncated]':'')
}

/** Direct fallback used only when the deployment composes no shell executor. */
export const directCheckRunner=(command:string,cwd:string,signal:AbortSignal,format:1|2=2):Promise<CheckResult>=>new Promise(resolve=>{
 execFile('sh',['-c',command],{cwd,timeout:TIMEOUT_MS,maxBuffer:1024*1024,env:checkEnvironment(),signal},(error,stdout,stderr)=>{
  const timedOut=error!==null&&error.killed===true
  const exitCode=error===null?0:typeof error.code==='number'?error.code:null
  resolve({command,exitCode,output:checkOutput(stdout+stderr,format),timedOut})
 })
})

/**
 * Run declared shell commands sequentially in the job workspace.
 * @param cwd - session working directory the plan was written for.
 * @param commands - plan.md `checks` entries.
 * @param signal - cancellation; aborted runs reject instead of returning partial results.
 * @param run - execution path; defaults to the direct fallback for compositions without a shell service.
 * @returns one bounded result per command, in declaration order.
 */
export async function runChecks(cwd:string,commands:readonly string[],signal:AbortSignal,run:CheckRunner=directCheckRunner):Promise<CheckResult[]>{
 const results:CheckResult[]=[]
 for(const command of commands){
  signal.throwIfAborted()
  results.push(await run(command,cwd,signal))
 }
 return results
}
