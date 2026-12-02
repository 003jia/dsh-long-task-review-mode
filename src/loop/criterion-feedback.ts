import {z} from 'zod'
import type {LayaCompletionScore} from '../laya/types.ts'
import type {BoundPlan} from './plan-file.ts'
import {excerpt} from './output-excerpt.ts'

const hostCheckSchema = z.object({file:z.string(),tests:z.array(z.string())})
export type HostCriterionCheck = z.infer<typeof hostCheckSchema>
export const hostCriterionResultSchema = z.object({
  requirement:z.string(), status:z.enum(['unmet','insufficient']), source:z.literal('host'), detail:z.string(),
  checks:z.array(hostCheckSchema).optional(),
})
export type HostCriterionResult = z.infer<typeof hostCriterionResultSchema>
type ModelResult = NonNullable<LayaCompletionScore['criterionResults']>[number]

/** The item declaration is authoritative only if the Host bound it, or it quotes an intact human statement. */
export function criteriaForPlan(plan: BoundPlan | null, original: string, taskId?: string): string[] {
  if (!plan) return []
  const selected = (task: {id:string}) => taskId === undefined || task.id === taskId
  if (plan.behaviorContract) {
    return [...new Set(plan.behaviorContract.tasks.filter(selected).flatMap(task => task.checks.map(check => check.requirement)))]
  }
  if (!original.trim()) return []
  const statements = new Set<string>()
  for (const block of original.trim().split(/\r?\n[ \t]*\r?\n/)) {
    statements.add(block.trim())
    const entries = block.split(/\r?\n/).map(line => /^[ \t]*(?:[-*+•]|\d+[.)、])[ \t]+(.+?)\s*$/.exec(line))
    if (entries.every(Boolean)) for (const entry of entries) statements.add(entry![1]!)
  }
  return [...new Set(plan.document.tasks.filter(selected).map(task => task.requirement).filter(text => statements.has(text)))]
}

/** A reviewer cannot inject, reword, duplicate conflicting votes, or claim a criterion it wasn't sent. */
export function retainRequestedCriteria(score: LayaCompletionScore, requested: readonly string[] = []): LayaCompletionScore {
  if (!requested.length && score.criterionResults === undefined) return score
  const {criterionResults, ...rest} = score
  const allowed = new Set(requested), byText = new Map<string, ModelResult | null>()
  for (const row of Array.isArray(criterionResults) ? criterionResults : []) {
    if (!row || !allowed.has(row.requirement) || !['satisfied','unmet','insufficient'].includes(row.status)
      || (row.source !== undefined && row.source !== 'laya' && row.source !== 'host')
      || (row.source === 'host' && row.status !== 'insufficient')) continue
    const previous = byText.get(row.requirement)
    if (previous === undefined) byText.set(row.requirement, row)
    else if (previous && (previous.status !== row.status || (previous.source ?? 'laya') !== (row.source ?? 'laya'))) byText.set(row.requirement, null)
  }
  const results = [...allowed].map((requirement): ModelResult => byText.get(requirement) ?? {requirement, status:'insufficient', source:'host', reason:'unanswered'})
  return results.length ? {...rest, criterionResults:results} : rest
}

/** A single executed suite can implement several clauses. Its first failure need not identify which one failed. */
export function hostCriterionFindings(requirements: readonly string[], detail: string, directAssertion: boolean,
  scope: readonly string[] = requirements, observed: ReadonlyMap<string,string> = new Map(),
  checks: ReadonlyMap<string,HostCriterionCheck[]> = new Map()): HostCriterionResult[] {
  const references = [...new Set(requirements)]
  const status = directAssertion && references.length === 1 ? 'unmet' : 'insufficient'
  return [...new Set(scope)].map(requirement => {
    const traces = checks.get(requirement)
    const fields = traces?.length ? {checks:traces} : {}
    if (references.includes(requirement)) return {requirement, status, source:'host', detail:excerpt(detail, 1700), ...fields}
    const earlier = observed.get(requirement)
    return {requirement, status:'insufficient', source:'host', detail:(earlier ? '本轮已运行 ' + earlier + '。' : '')
      + '本轮在另一条检查处提前结束，这条尚未单独判定。', ...fields}
  })
}

/** Present provenance explicitly, including when the worker could not diagnose an individual clause. */
export function criterionFeedback(record?: {score: LayaCompletionScore | null; hostCriterionResults?: HostCriterionResult[]}): (HostCriterionResult | ModelResult)[] {
  return record?.hostCriterionResults ?? record?.score?.criterionResults?.map(row => ({...row,source:row.source ?? 'laya'})) ?? []
}
