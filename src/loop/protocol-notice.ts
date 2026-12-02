import {digest} from './task-state.ts'
import {delegationGuidance} from './delegation.ts'

export interface ProtocolInput {
  jobId: string
  route: 'pending' | 'coding' | 'non_coding'
  nonCodingMode: 'direct' | 'selfCheck' | 'independent'
  reviewEnabled: boolean
  behaviorCheckDirectory?: string | null
  implementationPlanPath: string | null
  fresh: boolean
  revisionPending: boolean
  delegation: {enabled: boolean; maxDelegates: number}
}

export const PROTOCOL_REMINDER = 'Continue this job from its saved state. Use loop_tasks for the current item, its receipts, the plan template and the next required action.'

/** Stable across replay and object construction order, and specific to the saved job and protocol branch. */
export function protocolKey(input: ProtocolInput): string {
  return digest([input.jobId, input.route, input.nonCodingMode, input.reviewEnabled, input.implementationPlanPath,
    input.fresh, input.revisionPending, input.delegation.enabled, input.delegation.maxDelegates,
    input.behaviorCheckDirectory ?? null])
}

export function protocolText(input: ProtocolInput): string {
  const header='The user selected Long Task Mode. Before the first tool call, write your next action in visible assistant text in the user’s language, then call the tool in that same response. The host owns the durable job and freezes the independent-acceptance switch for this job. '
  const branch=input.route==='pending'
    ?'First analyze the actual human request. Declare loop_tasks({kind:"coding" or "non_coding",reason:"your semantic justification"}) before execution. This decision is whether the request concerns code, not whether it is simple or complex. Implementation, debugging, code reading and code review are coding; pure chat, writing and non-code research are non_coding. Do not call Laya/Jev for classification. Non-code work answers normally without a mandatory plan or acceptance. For code the host chooses independent acceptance or primary self-review from the saved user switch. '
    :input.route==='non_coding'
    ?(input.nonCodingMode==='direct'
      ?'This is non-code work. Answer normally and use tools as needed. Do not create a mandatory plan.md or request model acceptance. '
      :input.nonCodingMode==='selfCheck'
      ?'This is non-code work with primary self-review. Declare an ordered plan via loop_tasks.tasks, deliver each item, submit explicit selfReview for each completed item and for the overall final candidate. Do not call Laya/Jev or create plan.md. '
      :'This is non-code work with independent acceptance. Create plan.md in the exact returned claude-loop-plan/v1 format using taskType opinion items, import planPath, then submit taskUpdate for each item for the selected reviewer. Opinion items need no execution receipts. ')
    :!input.reviewEnabled
    ?'Independent acceptance is disabled for this code job. Declare an ordinary ordered plan via loop_tasks.tasks, execute it and submit explicit selfReview for each completed item, then the overall final candidate. A fixed plan.md is not required. Do not call Laya/Jev or label self-review as independent approval. '
    :'Independent acceptance is enabled for this code job. First create plan.md in the exact returned claude-loop-plan/v1 format and import planPath. It defines overall goal, scope, fixed task IDs, dependencies, deliverables, evidence, exception and revision rules. Execution tasks declare real affectedPaths and receipts. The selected Laya/Jev reviewer assesses only the current item, then the overall request. Plan implementation first: every execution task must change code or files, or run a real verification command. Do not create a diagnosis-only execution task; record analysis in the item result or declare it as an opinion task. Before importing a valid plan, use the planning read, search and write tools or restricted planning run_code. Recoverable errors retry within budget; record plan changes with reason and affected IDs; blockers pause explicitly. '
  const contract = input.route === 'coding' && input.reviewEnabled && input.behaviorCheckDirectory
    ? 'Before editing deliverables, map each executable requirement to observable behavior. Read any specification the user references. '
      + 'For each execution item, declare behaviorChecks as an array of {requirement, file}. For independently testable conditions, quote each original clause separately, retaining its bounds and exceptions. Copy requirement verbatim from the human request. Use a workspace-relative Node test file that exercises the actual final deliverable. '
      + 'Reuse existing independent tests if they cover the original rules. For uncovered rules write a self-contained test with tools.write under '
      + input.behaviorCheckDirectory + '/<name>.test.mjs before importing the plan. This dedicated path is writable during planning. '
      + 'Derive expected results from the request or referenced spec independently of the implementation. Cover the required input range, its boundaries, and meaningful counterexamples *within* the agreed scope. Never assert a result for unspecified behavior (for example outside a stated range). Include input and expected result in assertion names. The runner starts in the workspace root; for ESM use pathToFileURL(resolve(process.cwd(), \'src/example.mjs\')) to import a deliverable from the dedicated nested checks directory. '
      + 'The host freezes these files at import and reruns them at item and final acceptance. Keep assertions and expected values inside the frozen files. '
      + 'Only qualitative opinion items can use reviewOnlyReason, explaining what needs judgment. If evidence is missing, supply it before proceeding. '
    : ''
  const shared='Read loop_tasks for the saved route, currentTaskId, receipts and plan template. Continue the same unfinished job across compaction and turns; never resend approved items. Submit taskUpdate only for the current item; preserve earlier results, evidence, scores and criteria. Changed accepted files require separate targeted revalidation with reasons. No automatic fallback, threshold reductions, permission changes or unrequested external actions.'
  const implementation = input.fresh && input.implementationPlanPath !== null
    ? 'This is a fresh task. Use the actual follow-up and any referenced plan. For a bare continuation after completion, take the next agreed task from the conversation or ask what to do next if none was agreed. '
      + `If the chosen review mode uses a file, create revision 1 at ${input.implementationPlanPath} and import that path. Preserve the previous plan. `
    : ''
  const revision = input.revisionPending ? 'The human changed this unfinished job. Update the existing plan before further execution. For a file plan keep its path, advance one revision and list the affected task IDs and reason. For self review resubmit the ordered tasks. Keep unchanged approvals. ' : ''
  const delegation=delegationGuidance(input.delegation)
  return header + implementation + revision + branch + contract + shared + (delegation ? ' ' + delegation : '')
}
