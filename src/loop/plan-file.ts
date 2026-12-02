/** Validated, replayable plan.md documents. Runtime progress is kept outside the file. */
import { createHash } from 'node:crypto'
import { posix } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { z } from 'zod'
import type { LayaTaskItem } from '../laya/types.ts'
import {coverageExemptionsSchema} from './host-findings.ts'
import { behaviorChecksSchema, frozenBehaviorContractSchema, reviewOnlyReasonSchema } from './behavior-contract.ts'

const text = z.string().trim().min(1).max(1200)
const id = z.string().regex(/^[A-Za-z0-9_-]{1,40}$/)
const testEdit = z.object({ path: z.string().trim().min(1).max(4096), reason: z.string().trim().min(1).max(400) }).strict()
const specification = z.object({
  id, taskType: z.enum(['execution','opinion']).default('execution'), title: z.string().trim().min(1).max(200), requirement: text,
  deliverables: z.array(text).min(1).max(8), evidence: z.array(text).min(1).max(8),
  dependsOn: z.array(id).max(40), affectedPaths: z.array(z.string().trim().min(1).max(4096)).max(32),
  critical: z.boolean(), checks: z.array(z.string().trim().min(1).max(500)).max(8).default([]),
  testEdits: z.array(testEdit).max(32).optional(),
  coverageExemptions: coverageExemptionsSchema.optional(),
  behaviorChecks: behaviorChecksSchema.optional(), reviewOnlyReason: reviewOnlyReasonSchema.optional(),
}).strict()

/** Versioned plan data accepted only from the file parser or a durable recorded snapshot. */
export const planDocumentSchema = z.object({
  format: z.literal('claude-loop-plan/v1'), revision: z.number().int().positive(),
  goal: text, scope: text, tasks: z.array(specification).min(1).max(100),
  exceptions: z.object({ recoverable: text, revisePlan: text, blocked: text }).strict(),
  changes: z.array(z.object({ revision: z.number().int().positive(), reason: text,
    affectedTaskIds: z.array(id).min(1).max(100) }).strict()).max(100),
}).strict()

/** The accepted file and its exact hash, suitable for replay without accessing today's filesystem. */
export const boundPlanSchema = z.object({
  path: z.string(), directory: z.string(), hash: z.string(), document: planDocumentSchema,
  behaviorContract: frozenBehaviorContractSchema.optional(),
}).refine(({ document, behaviorContract }) => {
  if (!behaviorContract) return true
  return behaviorContract.tasks.length === document.tasks.length && document.tasks.every((task, index) => {
    const frozen = behaviorContract.tasks[index]!
    const clauses = task.behaviorChecks ?? []
    return frozen.id === task.id && frozen.reviewOnlyReason === task.reviewOnlyReason
      && (task.taskType === 'opinion') === (frozen.reviewOnlyReason !== undefined)
      && clauses.length === frozen.checks.length && clauses.every((clause, i) =>
        clause.file === frozen.checks[i]!.file && clause.requirement === frozen.checks[i]!.requirement)
  })
}, 'The recorded behavior contract does not correspond to the imported plan.')
export type PlanDocument = z.infer<typeof planDocumentSchema>
export type BoundPlan = z.infer<typeof boundPlanSchema>

const changeExample = 'Each change is {"revision":2,"reason":"why","affectedTaskIds":["T1"]}.'

const templateDocument = {
  format: 'claude-loop-plan/v1', revision: 1, goal: 'Overall task goal', scope: 'Included scope and constraints',
  tasks: [{ id: 'T1', title: 'First deliverable', requirement: 'Specific acceptance criteria',
    deliverables: ['Expected artifact or behavior'], evidence: ['Actual verification needed'],
    dependsOn: [], affectedPaths: ['path/to/deliverable'], taskType:'execution', critical: true }],
  exceptions: { recoverable: 'Retry or repair the current item and resubmit evidence.',
    revisePlan: 'Append a revision, then resync and reassess affected tasks. ' + changeExample,
    blocked: 'Record the blocker and needed condition; do not claim completion.' }, changes: [],
}

/** An unchanged example for historic or unversioned jobs. */
export const planTemplate = '# Task plan\n\n```json\n' + JSON.stringify(templateDocument, null, 2) + '\n```\n'

/** A new coding job freezes the actual script and binds its behavior to the literal user request. */
export const behaviorPlanTemplate = '# Task plan\n\n```json\n' + JSON.stringify({
  ...templateDocument, tasks: templateDocument.tasks.map(task => ({ ...task, behaviorChecks: [{
    requirement: 'Copy a short, exact excerpt from the original human request here',
    file: 'acceptance/deliverable.test.mjs',
  }] })),
}, null, 2) + '\n```\n\nEach execution item needs independent node:test behaviorChecks. Give each independently testable condition its own exact quotation, including its bounds and exceptions. Cover explicitly named inputs or declare coverageExemptions with each literal and its reason. Check the exact input domain the user requested. For example, a rule for [-10, 10] does not specify behavior at -100 or 100. '
+ 'Reference existing test files, or prepare a test in this job’s check directory before importing the plan. Node runs it with the project root as its working directory. '
+ "For example, load a project file with await import(pathToFileURL(resolve(process.cwd(), 'src/points.mjs')).href), importing resolve from node:path and pathToFileURL from node:url. "
+ 'Keep the tests separate from deliverables and testEdits. For qualitative opinion items give reviewOnlyReason explaining which human judgment is needed.\n'

/**
 * Parse exactly one JSON block in plan.md and validate task ordering and revision history.
 * @param content - complete bounded Markdown text.
 * @param taskLimit - configured maximum task count.
 * @returns the authoritative plan document.
 */
export function parsePlan(content: string, taskLimit: number, previous?:PlanDocument): PlanDocument {
  const blocks = [...content.matchAll(/^```json\s*\r?\n([\s\S]*?)^```\s*$/gm)]
  if (blocks.length !== 1) throw new Error('plan.md must contain exactly one fenced json block; read loop_tasks for the current planTemplate.')
  const parsed = planDocumentSchema.safeParse(JSON.parse(blocks[0]![1]!))
  if (!parsed.success) {
    const issues = parsed.error.issues
    const details = issues.slice(0, 3).map(issue => {
      const path = issue.path.map((part, i) => typeof part === 'number' ? `[${part}]` : (i ? '.' : '') + String(part)).join('')
      return (path || 'document') + ': ' + issue.message
    })
    const example = issues.some(issue => issue.path[0] === 'changes') ? ' ' + changeExample : ''
    throw new Error('plan.md is invalid: ' + details.join('; ') + example)
  }
  const plan = parsed.data
  if (plan.tasks.length > taskLimit) throw new Error(`plan.md exceeds the configured ${taskLimit} task limit.`)
  const earlier = new Set<string>()
  for (const task of plan.tasks) {
    if (earlier.has(task.id)) throw new Error(`Duplicate plan task ${task.id}.`)
    if (task.dependsOn.some(value => !earlier.has(value))) throw new Error(`Dependencies of ${task.id} must name earlier tasks.`)
    if (planRequirement(task).length > 1200) throw new Error(`Combined acceptance criteria, deliverables and evidence for ${task.id} exceed 1200 characters.`)
    earlier.add(task.id)
  }
  // A user-authorized revision can retire an unfinished item. Its ID remains in the journaled change history.
  const knownIds=new Set([...earlier,...(previous?.tasks.map(task=>task.id) ?? []),...(previous?.changes.flatMap(change=>change.affectedTaskIds) ?? [])])
  let revision = 1
  for (const change of plan.changes) {
    if (change.revision !== ++revision || change.affectedTaskIds.some(value => !knownIds.has(value))) {
      throw new Error('Plan changes must list consecutive revisions and existing affected task IDs.')
    }
  }
  if (plan.revision !== revision) throw new Error('Plan revision must match its complete change history, starting at revision 1.')
  return plan
}

/**
 * Hash the complete file, including explanatory Markdown.
 * @param content - complete file text.
 * @returns SHA-256 identifying the imported file.
 */
export function planHash(content: string): string { return createHash('sha256').update(content).digest('hex') }

/** Compare the accepted goal and scope independently of Markdown formatting and task edits. */
export function planScopeHash(document: PlanDocument): string {
  return planHash(JSON.stringify([document.goal, document.scope]))
}

function planRequirement(task: PlanDocument['tasks'][number]): string {
  return `${task.requirement}\nDeliverables:\n${task.deliverables.join('\n')}\nVerification evidence:\n${task.evidence.join('\n')}`
}

/**
 * Derive immutable task definitions while preserving progress of unchanged tasks.
 * @param plan - validated document.
 * @param previous - previously imported runtime items.
 * @returns tasks whose acceptance criteria come only from plan.md.
 */
export function planTasks(plan: PlanDocument, previous: readonly LayaTaskItem[]): LayaTaskItem[] {
  return plan.tasks.map(spec => {
    const definition = { id: spec.id, taskType: spec.taskType, title: spec.title, requirement: planRequirement(spec),
      dependsOn: spec.dependsOn, affectedPaths: spec.affectedPaths, critical: spec.critical, checks: spec.checks,
      ...(spec.coverageExemptions?.length ? {coverageExemptions:spec.coverageExemptions} : {}),
      ...(spec.behaviorChecks ? { behaviorChecks: spec.behaviorChecks } : {}),
      ...(spec.reviewOnlyReason ? { reviewOnlyReason: spec.reviewOnlyReason } : {}),
      ...(spec.testEdits?.length ? { testEdits: spec.testEdits } : {}) }
    const old = previous.find(item => item.id === spec.id)
    return { ...definition, status: old?.status ?? 'pending', result: old?.result ?? '', evidenceIds: old?.evidenceIds ?? [] }
  })
}

/**
 * Reject a first coding plan that cannot exercise the independent gate. Opinion-only plans
 * can pass without code evidence, and a plan without a critical item has no mandatory veto.
 * Called on first import and on feedback revisions; existing bound plans replay unchanged.
 * @param plan - validated plan document being imported.
 */
export function assertCodingPlan(plan: PlanDocument, validateTestEdits = true): void {
  if (!plan.tasks.some(task => task.taskType !== 'opinion')) {
    throw new Error('A coding plan needs at least one execution task; opinion-only plans can pass without code evidence.')
  }
  if (!plan.tasks.some(task => task.critical)) {
    throw new Error('Mark at least one task critical:true so a mandatory acceptance criterion gates the job.')
  }
  const owners = new Map<string, {id: string; path: string}>()
  for (const task of plan.tasks) {
    if (task.taskType !== 'opinion' && task.affectedPaths.length === 0) {
      throw new Error(`Execution task ${task.id} must declare affectedPaths.`)
    }
    const paths = task.affectedPaths.map(path => ({
      path, normalized: posix.normalize(path).replace(/(.)\/$/, '$1'),
    }))
    for (const edit of validateTestEdits ? task.testEdits ?? [] : []) {
      const name = posix.normalize(edit.path).replace(/(.)\/$/, '$1')
      if (!paths.some(({normalized}) => name === normalized || normalized === '.' || name.startsWith(normalized + '/'))) {
        throw new Error(`Task ${task.id} declares testEdits ${edit.path} outside its affectedPaths; add the test file to affectedPaths.`)
      }
    }
    for (const {path, normalized} of paths) {
      let child = normalized
      for (let parent = posix.dirname(child); parent !== child; parent = posix.dirname(child)) {
        const owner = owners.get(parent)
        if (owner) {
          throw new Error(`Task ${owner.id} path "${owner.path}" contains later task ${task.id} path "${path}". Declare the specific files the item changes, or place the broader item last.`)
        }
        child = parent
      }
    }
    // Paths within a single task may overlap. Only earlier tasks own an accepted item.
    for (const {path, normalized} of paths) owners.set(normalized, {id: task.id, path})
  }
}

/**
 * Validate an explicit revision without deleting or weakening accepted scope.
 * @param old - prior accepted document.
 * @param next - replacement document read from the same file.
 * @returns IDs to reopen, before dependency expansion.
 */
export function revisedTasks(old: PlanDocument, next: PlanDocument, approvedBeforeFeedback?: ReadonlySet<string>): string[] {
  if (approvedBeforeFeedback && next.revision===old.revision) throw new Error('Import the next plan revision reflecting the human feedback.')
  if (isDeepStrictEqual(old, next)) return []
  if (next.revision !== old.revision + 1 || !isDeepStrictEqual(next.changes.slice(0, -1), old.changes)) {
    throw new Error('Revise plan.md by one revision and append a reason with affectedTaskIds; preserve prior history.')
  }
  if(approvedBeforeFeedback){
    const declared=new Set(next.changes.at(-1)!.affectedTaskIds)
    const before=new Map(old.tasks.map(task=>[task.id,task])),after=new Map(next.tasks.map(task=>[task.id,task]))
    for(const id of declared)if(!before.has(id)&&!after.has(id))throw new Error('Unknown affected task '+id+'.')
    for(const [id,prior] of before){
      if(!after.has(id)&&approvedBeforeFeedback.has(id))throw new Error('Preserve the approved item '+id+' and its history.')
      if(!isDeepStrictEqual(prior,after.get(id))&&!declared.has(id))throw new Error('Name the changed task '+id+' in affectedTaskIds.')
    }
    for(const id of after.keys())if(!before.has(id)&&!declared.has(id))throw new Error('Name the added task '+id+' in affectedTaskIds.')
    return [...declared].filter(id=>after.has(id))
  }
  if (!next.goal.includes(old.goal) || !next.scope.includes(old.scope)) throw new Error('Preserve the accepted goal and scope; a human scope change starts a new plan.')
  const affected = new Set(next.changes.at(-1)!.affectedTaskIds)
  for (const [index, prior] of old.tasks.entries()) {
    const task = next.tasks[index]
    if (task?.id !== prior.id || task.taskType!==prior.taskType || !task.requirement.includes(prior.requirement)
      || prior.critical && !task.critical
      || (['deliverables', 'evidence', 'dependsOn', 'affectedPaths', 'checks'] as const).some(key => prior[key].some(value => !task[key].includes(value)))) {
      throw new Error(`Preserve ${prior.id}, its order and accepted requirements. Expand scope explicitly rather than weakening it.`)
    }
    if (!isDeepStrictEqual(prior, task)) affected.add(prior.id)
  }
  for (const task of next.tasks.slice(old.tasks.length)) affected.add(task.id)
  if (old.goal !== next.goal || old.scope !== next.scope || !isDeepStrictEqual(old.exceptions, next.exceptions)) {
    for (const task of next.tasks) affected.add(task.id)
  }
  return [...affected]
}
