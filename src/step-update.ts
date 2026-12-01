/** Presentation-only journal entry for a tool batch that has no public assistant text. */
export const STEP_UPDATE = 'plugin:long-task/step-action'
export const actionKeys = ['readFile', 'editFile', 'writeFile', 'search', 'command', 'program', 'plan', 'review', 'tool'] as const
export type ActionKey = typeof actionKeys[number]
export interface StepAction { kind: ActionKey; detail: string }
export interface StepUpdate {
  sourceSeq: number
  actions: StepAction[]
  remaining: number
}

declare module '@deepseek-ai/dsh-session/types' {
  interface PluginRecordMap { 'plugin:long-task/step-action': StepUpdate }
}

/** Historical plugin payloads are untyped, including those from newer versions. */
export function isStepUpdate(value: unknown): value is StepUpdate {
  if (!value || typeof value !== 'object') return false
  const { sourceSeq, actions, remaining } = value as Partial<StepUpdate>
  return Number.isSafeInteger(sourceSeq) && sourceSeq! >= 0
    && Number.isSafeInteger(remaining) && remaining! >= 0
    && Array.isArray(actions) && actions.length > 0 && actions.length <= 3
    && actions.every(action => action && actionKeys.includes(action.kind)
      && typeof action.detail === 'string' && action.detail.length <= 160)
}
