/** Acceptance decisions are independent of collection, scoring, and persistence. */
export type ReviewerRole = 'gate' | 'advisory'
export type DecisionBasis = 'deterministic' | 'model' | 'self'
export type ModelVerdict = {passed: boolean; reason: string} | {error: string} | null

export interface Decision {
  passed: boolean
  basis: DecisionBasis | null
  concerns: string[]
  reason: string
}

export interface ItemDecisionInput {
  role: ReviewerRole
  taskType: 'execution' | 'opinion'
  executedChecks: number
  hostBlocked: string | null
  hostReview: string | null
  model: ModelVerdict
}

export const NO_EXECUTED_CHECK = 'No host check ran successfully for this item. Bind a frozen behavior test or run a plan check and resubmit.'

function modelReason(model: ModelVerdict): string {
  if (model === null) return 'The independent reviewer returned no judgment.'
  return 'error' in model ? model.error : model.reason
}

function modelDecision(model: ModelVerdict): Decision {
  const passed = model !== null && 'passed' in model && model.passed
  return {passed, basis:'model', concerns:[], reason:modelReason(model)}
}

function hostDecision(reason: string | null, model: ModelVerdict): Decision {
  const concern = model === null || ('passed' in model && model.passed) ? '' : modelReason(model)
  return {passed:reason === null, basis:'deterministic', concerns:concern ? [concern] : [], reason:reason ?? ''}
}

export function itemDecision(input: ItemDecisionInput): Decision {
  const reason = input.hostBlocked || input.hostReview
  if (reason) return hostDecision(reason, input.model)
  if (input.role === 'gate' || input.taskType === 'opinion') return modelDecision(input.model)
  return hostDecision(input.executedChecks > 0 ? null : NO_EXECUTED_CHECK, input.model)
}

export function overallDecision(input: {
  role: ReviewerRole
  allOpinion: boolean
  finalRerunPassed: boolean
  hostBlocked: string | null
  model: ModelVerdict
}): Decision {
  if (input.hostBlocked) return hostDecision(input.hostBlocked, input.model)
  if (input.role === 'gate' || input.allOpinion) return modelDecision(input.model)
  return hostDecision(input.finalRerunPassed ? null : 'The final host checks did not pass.', input.model)
}
