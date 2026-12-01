/** Plan delegation across desktop subagent lifecycle APIs. */
import type { SubagentResult, SubagentStartRequest } from '@deepseek-ai/dsh-subagent'

export interface PlanRun {
  readonly result: Promise<SubagentResult>
  dispose(): Promise<void>
}
type PlanTask = Omit<SubagentStartRequest, 'label' | 'signal'>
export interface PlanRuntime {
  start?: (provider: string, request: SubagentStartRequest) => Promise<PlanRun>
  startActivation?: (spec: PlanTask & {
    provider: string; label: string; request: PlanTask
    signal: AbortSignal; delivery: 'caller'
  }) => Promise<PlanRun>
}

/**
 * Keep plan results with the calling tool and preserve its cancellation and read-only filter.
 * @param runtime - loaded desktop's subagent lifecycle service.
 * @param provider - backend selected for plan delegation.
 * @param request - plan task and scoped execution options.
 * @returns activation whose result and disposal belong to this tool call.
 */
export function startPlanSubagent(runtime: PlanRuntime, provider: string, request: SubagentStartRequest): Promise<PlanRun> {
  if (runtime.startActivation !== undefined) {
    const { label = 'plan-agent', signal, ...task } = request
    // 0.2.2 reads task fields from request, while 0.2.3 reads them on the spec itself.
    // Both hosts ignore the other form. Start exactly one cancellable activation.
    return runtime.startActivation({ ...task, provider, label, request: task, signal, delivery: 'caller' })
  }
  if (runtime.start !== undefined) return runtime.start(provider, request)
  throw new Error('The subagent service exposes no supported plan activation method')
}
