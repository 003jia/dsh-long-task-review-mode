/** Primary-model task routing, sequential delivery, per-item review and final requirement assessment. */
import { Context, Service } from '@deepseek-ai/cordis'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { z } from 'zod'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { defineTool } from '@deepseek-ai/dsh-tools'
import type { ToolRuntime } from '@deepseek-ai/dsh-tools'
import type { ContentBlock, UserMessage } from '@deepseek-ai/dsh-llm'
import type { Agent } from '@deepseek-ai/dsh-agent'
import {readJobRecord} from '../job-record.ts'
import {feedbackDecision, feedbackInput, feedbackInstruction, readFeedback, type FeedbackInput} from '../feedback.ts'
import type { SessionId, SessionSeq } from '@deepseek-ai/dsh-session/types'
import type { ProjectionDefinition, ProjectionHandle } from '@deepseek-ai/dsh-session-projection'
import { guardDenial } from '../guard-denial.ts'
import type {} from '@deepseek-ai/dsh-session'
import type { LayaCompletionReview, LayaCompletionScore, LayaTaskItem, LayaTaskAssessment, LayaGap } from '../laya/types.ts'
import type { ClaudeLoopAlignmentConfig } from './index.ts'
import { writtenSourcePaths } from './coding-scope.ts'
import type {} from '@deepseek-ai/dsh-fs'
import type {} from '@deepseek-ai/dsh-working-directory'
import type {} from '@deepseek-ai/dsh-sandbox-policy'
import { boundPlanSchema, parsePlan, planHash, planTasks, revisedTasks, planTemplate, assertCodingPlan, planScopeHash } from './plan-file.ts'
import type { BoundPlan } from './plan-file.ts'
import {hash} from '../artifacts.ts'
import {runChecks,directCheckRunner,checkEnvironment,checkApprovalPlan,CHECK_OUTPUT_LIMIT,type CheckRunner} from './checks.ts'
import {codeEvidence} from './evidence.ts'
import { isPlanningProgram, isPlanPathArgument } from './planning-program.ts'
import {digest,fingerprint,displayedItems,expandAffected,reopen,passes,DIMENSION_FLOOR} from './task-state.ts'
import {inBorderlineBand,canArbitrate,arbitrationPassed,type Borderline} from './arbitration.ts'
import {delegationGuidance} from './delegation.ts'

type TaskKind = 'coding' | 'non_coding'
type ReviewMode = 'laya' | 'self' | 'skip'
interface PreviousWork {
  plan: BoundPlan | null
  reviewMode: 'laya' | 'self'
  contextRequirement: string
  tasks: LayaTaskItem[]
  assessments: Record<string, LayaTaskAssessment>
  receipts: Record<string, string>
  exception: ReviewState['exception']
}
export interface ReviewState {
  jobId: string | null
  feedback: FeedbackInput | null
  discussing: boolean
  revisionPending: boolean
  pendingRequirement:string
  pendingContext:boolean
  threshold: number
  turn: number
  repairs: number
  instructed: boolean
  taskKind: TaskKind | null
  reviewMode: ReviewMode | null
  routingReason: string
  contextRequirement: string
  previousRequirement: string
  previousRequirementIncomplete: boolean
  previousWork: PreviousWork | null
  requirement: string
  requirementIncomplete: boolean
  requiresContextInterpretation: boolean
  output: string
  outputIncomplete: boolean
  outputSeq: SessionSeq | null
  calls: Record<string, { name: string; paths: string[] }>
  receipts: Record<string, string>
  dirtyPaths: string[]
  dirtyPathsIncomplete: boolean
  tasks: LayaTaskItem[]
  taskRequirement: string
  assessments: Record<string, LayaTaskAssessment>
  overallRepair: boolean
  repairAnalysis: string | null
  stalls: number
  lastRepairKey: string
  reviews: LayaCompletionReview[]
  plan: BoundPlan | null
  planError: string | null
  /** The last unsuccessful overall assessment inside the threshold band, awaiting one primary-model arbitration. */
  borderline: Borderline | null
  /** Candidate/evidence fingerprints already arbitrated; each is admitted only once. */
  arbitrated: string[]
  exception: { kind: 'recoverable' | 'blocked'; taskId: string; summary: string } | null
}
declare module '@deepseek-ai/dsh-session-projection' {
  }
const taskSchema = z.object({
  taskType: z.enum(['execution','opinion']).default('execution'),
  id: z.string().trim().min(1).max(40).regex(/^[A-Za-z0-9_-]+$/), title: z.string().trim().min(1).max(200),
  requirement: z.string().trim().min(1).max(1200), status: z.enum(['pending', 'in_progress', 'completed']),
  result: z.string().max(1200), evidenceIds: z.array(z.string().regex(/^\d+$/)).max(8),
  dependsOn: z.array(z.string()).max(40).default([]), affectedPaths: z.array(z.string().trim().min(1).max(4096)).max(32).default([]),
  critical: z.boolean().default(false), checks: z.array(z.string().trim().min(1).max(500)).max(8).default([]),
}).strict()
const taskUpdateSchema = taskSchema.pick({ id: true, status: true, result: true, evidenceIds: true })
const scoreSchema: z.ZodType<LayaCompletionScore> = z.object({
  rate: z.number().min(0).max(1), confidence: z.number().min(0).max(1).nullable(),
  dimensions: z.array(z.object({ name: z.enum(['coverage', 'constraints', 'evidence']), rate: z.number().min(0).max(1) })),
  model: z.string().nullable(), device: z.string().nullable(), elapsedMs: z.number().nonnegative(), json: z.string(),
  gap: z.enum(['missing', 'partial', 'evidence', 'constraints', 'defect', 'none']).optional(), criticalSatisfied: z.boolean().optional(),
  inputBytes: z.number().int().nonnegative().optional(), evidenceTotal: z.number().int().nonnegative().optional(),
  evidenceIncluded: z.number().int().nonnegative().optional(), evidenceDropped: z.number().int().nonnegative().optional(),
  evidenceExcerpted: z.boolean().optional(),
})
const itemSchema: z.ZodType<LayaTaskAssessment> = taskSchema.extend({ fingerprint: z.string(), checksHash: z.string().optional(),
  score: scoreSchema.nullable(), passed: z.boolean(), reason: z.string(), reused: z.boolean() })
const reviewSchema: z.ZodType<LayaCompletionReview> = z.object({
  sessionId: z.string().transform(value => value as SessionId), turn: z.number().int().nonnegative(),
  attempt: z.number().int().nonnegative(), at: z.number().nonnegative(),
  outputSeq: z.number().int().nonnegative().transform(value => value as SessionSeq).nullable(),
  threshold: z.number().min(0).max(100), maxRepairs: z.number().int().nonnegative(),
  outcome: z.enum(['progress', 'passed', 'repair', 'blocked', 'error', 'borderline']), error: z.string().nullable(),
  requirement: z.string(), output: z.string(), evidence: z.array(z.string()), score: scoreSchema.nullable(),
  policy: z.enum(['task-items-v1', 'task-items-v2']).optional(), stage: z.enum(['tasks', 'overall']).optional(),
  items: z.array(itemSchema).optional(), passedItems: z.number().int().nonnegative().optional(),
  totalItems: z.number().int().nonnegative().optional(), reviewer: z.enum(['laya', 'jev', 'subagent', 'primary']).optional(),
  assessedTaskIds: z.array(z.string()).optional(), currentTaskId: z.string().nullable().optional(),
  repairAnalysis: z.string().nullable().optional(), progressKey: z.string().optional(), stalled: z.boolean().optional(),
  /** This row is a primary-model borderline arbitration, not an independent judgment. */
  arbitration: z.boolean().optional(),
})
const planNotice = z.object({ turn: z.number().int(), tasks: z.array(taskSchema),
  plan: boundPlanSchema.nullable().optional(), planError: z.string().nullable().optional(),
  preserveDirty: z.boolean().optional(), appliedFeedbackRevision:z.boolean().optional(),
  restoredWork: z.object({ receipts: z.record(z.string(), z.string()), assessments: z.record(z.string(), itemSchema) }).optional(),
  exception: z.object({ kind: z.enum(['recoverable', 'blocked']), taskId: z.string(), summary: z.string() }).nullable().optional(),
  taskKind: z.enum(['coding', 'non_coding']).optional(), reviewMode: z.enum(['laya', 'self', 'skip']).optional(),
  routingReason: z.string().optional(), contextRequirement: z.string().optional(), inheritedRequirement: z.string().optional(),
  inheritedIncomplete: z.boolean().optional(),
  invalidatedTaskIds: z.array(z.string()).optional(), repairAnalysis: z.string().optional(), overallRepairResolved: z.boolean().optional(),
})
const stateSchema: z.ZodType<ReviewState> = z.object({
  feedback:feedbackInput.nullable().default(null), discussing:z.boolean().default(false), revisionPending:z.boolean().default(false),
  jobId:z.string().nullable(),pendingRequirement:z.string().default(''),pendingContext:z.boolean().default(false),threshold:z.number(),
  plan: boundPlanSchema.nullable(), planError: z.string().nullable(),
  exception: z.object({ kind: z.enum(['recoverable', 'blocked']), taskId: z.string(), summary: z.string() }).nullable(),
  turn: z.number().int(), repairs: z.number().int().nonnegative(), instructed: z.boolean(),
  taskKind: z.enum(['coding', 'non_coding']).nullable(), reviewMode: z.enum(['laya', 'self', 'skip']).nullable(), routingReason: z.string(), contextRequirement: z.string(),
  previousRequirement: z.string(), previousRequirementIncomplete: z.boolean(),
  previousWork: z.object({ plan: boundPlanSchema.nullable(), reviewMode: z.enum(['laya', 'self']), contextRequirement: z.string(),
    tasks: z.array(taskSchema), assessments: z.record(z.string(), itemSchema), receipts: z.record(z.string(), z.string()),
    exception: z.object({ kind: z.enum(['recoverable', 'blocked']), taskId: z.string(), summary: z.string() }).nullable(),
  }).nullable(),
  requirement: z.string(), requirementIncomplete: z.boolean(), output: z.string(), outputIncomplete: z.boolean(),
  requiresContextInterpretation: z.boolean(),
  outputSeq: z.number().int().nonnegative().transform(value => value as SessionSeq).nullable(),
  calls: z.record(z.string(), z.object({ name: z.string(), paths: z.array(z.string()) })),
  receipts: z.record(z.string(), z.string()), dirtyPaths: z.array(z.string()), dirtyPathsIncomplete: z.boolean(),
  tasks: z.array(taskSchema), taskRequirement: z.string(),
  assessments: z.record(z.string(), itemSchema), overallRepair: z.boolean(), repairAnalysis: z.string().nullable(),
  stalls: z.number().int().nonnegative(), lastRepairKey: z.string(), reviews: z.array(reviewSchema),
  borderline: z.object({ turn: z.number().int(), fingerprint: z.string(), candidate: z.string(), rate: z.number(), at: z.number() }).nullable().default(null),
  arbitrated: z.array(z.string()).default([]),
})
const selfReviewSchema = z.object({ stage: z.enum(['tasks', 'overall']), taskId: z.string().optional(),
  rate: z.number().min(0).max(100), reason: z.string().trim().min(1).max(1200),
  candidate: z.string().min(1).max(16000).optional(), criticalSatisfied: z.boolean().optional(),
  /** Primary-model arbitration for a pending borderline overall assessment; never available in self mode. */
  arbitration: z.boolean().optional(),
}).strict()
const overallRepairSchema = z.object({ affectedTaskIds: z.array(z.string()).max(40),
  analysis: z.string().trim().min(1).max(1200), defectEvidenceIds:z.array(z.string()).max(8).optional(), summaryOnly: z.boolean().optional() }).strict()
const gaps: Record<LayaGap, string> = {
  missing: 'A requested deliverable or scope item is missing.', partial: 'Requested behavior is only partially delivered.',
  evidence: 'The supplied evidence does not sufficiently substantiate completion.', constraints: 'A requirement or user constraint is not satisfied.',
  defect: 'The recorded result contains a defect or failed operation.',
  none: 'The completion estimate is below the threshold; inspect the requirement and evidence for remaining gaps.',
}
// A missing routing/checklist declaration is a protocol error, not unlimited quality repair.
const PROTOCOL_ROUND_LIMIT = 2
function boundedReceipt(value: string): string {
  if (value.length <= 900) return value
  return value.slice(0, 300) + '\n[receipt truncated]\n' + value.slice(-500)
}
function textOf(content: readonly ContentBlock[]): string {
  return content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n')
}
function definition(config: ClaudeLoopAlignmentConfig): ProjectionDefinition<'claudeCompletionReview', ReviewState> {
  const empty = (): ReviewState => ({ jobId:null,feedback:null,discussing:false,revisionPending:false,pendingRequirement:'',pendingContext:false,threshold:config.layaReviewThreshold.get(),turn: -1, repairs: 0, instructed: false, taskKind: null, reviewMode: null, routingReason: '', contextRequirement: '',
    previousRequirement: '', previousRequirementIncomplete: false, previousWork: null, requirement: '', requirementIncomplete: false, requiresContextInterpretation: false,
    output: '', outputIncomplete: false, outputSeq: null, calls: {}, receipts: {}, dirtyPaths: [], dirtyPathsIncomplete: false, tasks: [], taskRequirement: '',
    assessments: {}, overallRepair: false, repairAnalysis: null, stalls: 0, lastRepairKey: '', reviews: [], plan: null, planError: null, borderline: null, arbitrated: [], exception: null })
  return { key: 'claudeCompletionReview', stateVersion: 10, stateSchema, init: empty,
    apply(state, event) {
      const entry = readFeedback(event)
      if (entry && entry.jobId === state.jobId) {
        if (entry.type === 'received') return {...state, feedback:entry.input, discussing:false, instructed:false}
        if (!state.feedback || entry.decision.id !== state.feedback.id) return state
        const next = {...state, feedback:null, discussing:entry.decision.action==='discuss', instructed:false}
        if (entry.decision.action!=='revise') return next
        const requirement=[state.requirement,'[User revision: the following feedback supersedes conflicting earlier requirements.]\n'+state.feedback.text].filter(Boolean).join('\n\n')
        return {...next, requirement:requirement.slice(0,config.layaReviewRequirementCharacters),
          requirementIncomplete:state.requirementIncomplete || state.feedback.incomplete || requirement.length>config.layaReviewRequirementCharacters,
          requiresContextInterpretation:state.requiresContextInterpretation || state.feedback.context,
          contextRequirement:state.feedback.context ? '' : state.contextRequirement,
          revisionPending:!!state.plan || state.tasks.length>0, overallRepair:false, borderline:null,
          stalls:0, repairs:0, lastRepairKey:'', repairAnalysis:entry.decision.reason}
      }
      const record=readJobRecord(event)
      if(record){
        const job = record.job ?? record.delta
        if (!job?.jobId) return state
        if (job.jobId === state.jobId) return state.discussing && !state.feedback && job.phase==='active'
          ? {...state,discussing:false,instructed:false} : state
        const input = state.feedback && job.implementation?.feedbackId===state.feedback.id ? state.feedback : null
        const inherit = !job.implementation && job.inputTurn === state.turn
        return {...empty(), turn:state.turn, jobId:job.jobId, threshold:job.threshold ?? state.threshold,
          ...(input ? {requirement:input.text, requiresContextInterpretation:input.context, requirementIncomplete:input.incomplete} :
            inherit ? {requirement:state.pendingRequirement.slice(0,config.layaReviewRequirementCharacters),
            requiresContextInterpretation:state.pendingContext,requirementIncomplete:state.pendingRequirement.length>config.layaReviewRequirementCharacters} : {})}
      }
      switch (event.type) {
        case 'turn/start': if(state.jobId!==null)return {...state,turn:event.data.turn,pendingRequirement:'',pendingContext:false,output:'',outputSeq:null,outputIncomplete:false,instructed:false}
          return { ...empty(), turn: event.data.turn, reviews: state.reviews,
          previousRequirement: state.reviewMode === 'laya' || state.reviewMode === 'self' ? state.requirement : state.previousRequirement,
          previousRequirementIncomplete: state.reviewMode === 'laya' || state.reviewMode === 'self' ? (state.requirementIncomplete
            || state.requiresContextInterpretation && state.contextRequirement.trim() === '') : state.previousRequirementIncomplete,
          previousWork: state.reviewMode === 'laya' || state.reviewMode === 'self'
            ? { plan: state.plan, reviewMode: state.reviewMode, contextRequirement: state.contextRequirement, tasks: state.tasks,
              assessments: state.assessments, receipts: state.receipts, exception: state.exception } : state.previousWork }
        case 'user/message': {
          const source = event.data.source
          if(source.kind==='long-task-supplement'){
            const text=event.data.content.filter(block=>block.type==='text').map(block=>block.text).join(' ').trim()
            const joined=state.requirement+'\n\n'+text
            return text===''?state:{...state,requirement:joined.slice(0,config.layaReviewRequirementCharacters),
              requirementIncomplete:state.requirementIncomplete || joined.length>config.layaReviewRequirementCharacters}
          }
          if(source.kind==='long-task-state'&&source.job&&typeof source.job==='object'&&'jobId' in source.job){
            const job=source.job as {jobId:string|null;threshold:number}
            if(job.jobId!==null&&job.jobId!==state.jobId)return {...empty(),turn:state.turn,jobId:job.jobId,threshold:job.threshold}
            return state
          }
          if (source.kind === 'laya-task-protocol') return { ...state, instructed: true }
          if (source.kind === 'laya-task-list') {
            const parsed = planNotice.safeParse(source)
            if (!parsed.success || parsed.data.turn !== state.turn) return state
            const plan = parsed.data
            const requirement = [plan.inheritedRequirement, state.requirement].filter(Boolean).join('\n\n')
            const invalidated = new Set(plan.invalidatedTaskIds ?? [])
            const receipts = plan.restoredWork?.receipts ?? state.receipts
            const assessments = Object.fromEntries(Object.entries(plan.restoredWork?.assessments ?? state.assessments).filter(([id, item]) => {
              const task = plan.tasks.find(task => task.id === id)
              return !invalidated.has(id) && task !== undefined && item.fingerprint === fingerprint(task, receipts)
            }))
            return { ...state, taskKind: plan.taskKind ?? state.taskKind ?? 'coding',
              plan: plan.plan === undefined ? state.plan : plan.plan,
              planError: plan.planError === undefined ? state.planError : plan.planError,
              exception: plan.exception === undefined ? state.exception : plan.exception,
              reviewMode: plan.reviewMode ?? state.reviewMode ?? 'laya', routingReason: plan.routingReason ?? state.routingReason,
              tasks: plan.tasks, taskRequirement: requirement, assessments, receipts,
              revisionPending:plan.appliedFeedbackRevision ? false : state.revisionPending,
              dirtyPaths: plan.preserveDirty === true ? state.dirtyPaths : [],
              dirtyPathsIncomplete: plan.preserveDirty === true && state.dirtyPathsIncomplete,
              contextRequirement: plan.contextRequirement ?? state.contextRequirement,
              requirement: requirement.slice(0, config.layaReviewRequirementCharacters),
              requirementIncomplete: state.requirementIncomplete || plan.inheritedIncomplete === true
                || requirement.length > config.layaReviewRequirementCharacters,
              repairAnalysis: plan.repairAnalysis ?? state.repairAnalysis,
              overallRepair: plan.overallRepairResolved === true ? false : state.overallRepair }
          }
          if (source.kind === 'laya-completion-review') {
            const parsed = reviewSchema.safeParse(source.review)
            if (!parsed.success) return state
            const review = parsed.data
            if (review.turn !== state.turn) return { ...state, reviews: [...state.reviews, review].slice(-config.layaReviewHistoryEntries) }
            const assessments = { ...state.assessments }
            for (const item of review.items ?? []) if (item.score !== null) assessments[item.id] = item
            // A borderline record is not a repair; only a real failure changes the stall key.
            const repair = review.progressKey !== undefined && review.outcome !== 'borderline'
            const borderline = review.outcome === 'borderline' && review.stage === 'overall'
              ? { turn: review.turn, fingerprint: review.progressKey ?? '', candidate: review.output,
                rate: review.score === null ? 0 : review.score.rate * 100, at: review.at }
              : review.arbitration === true ? null : state.borderline
            const arbitrated = review.arbitration === true && review.progressKey !== undefined && !state.arbitrated.includes(review.progressKey)
              ? [...state.arbitrated, review.progressKey].slice(-50) : state.arbitrated
            return { ...state, assessments, borderline, arbitrated,
              repairs: review.outcome === 'repair' ? Math.max(state.repairs, review.attempt + 1) : state.repairs,
              stalls: repair ? review.progressKey === state.lastRepairKey ? state.stalls + 1 : 0 : state.stalls,
              lastRepairKey: repair ? review.progressKey ?? '' : state.lastRepairKey,
              overallRepair: review.stage === 'overall' && review.outcome === 'repair'
                && (review.score !== null || review.error?.toLowerCase().includes('budget') === true) ? true : state.overallRepair,
              reviews: [...state.reviews, review].slice(-config.layaReviewHistoryEntries) }
          }
          if (source.kind !== 'user') return state
          state={...state,pendingRequirement:[state.pendingRequirement,textOf(event.data.content)].filter(Boolean).join('\n\n'),pendingContext:state.pendingContext||event.data.content.some(block=>block.type!=='text')}
          if(state.jobId!==null&&state.requirement.trim()!=='')return {...state,instructed:false}
          const text = textOf(event.data.content), joined = [state.requirement, text].filter(Boolean).join('\n\n')
          return { ...state, taskKind: null, reviewMode: null, instructed: false,
            requirement: joined.slice(0, config.layaReviewRequirementCharacters),
            requiresContextInterpretation: state.requiresContextInterpretation || event.data.content.some(block => block.type !== 'text'),
            requirementIncomplete: state.requirementIncomplete || joined.length > config.layaReviewRequirementCharacters
              || text.trim() === '' && event.data.content.length === 0 }
        }
        case 'assistant/message': {
          if (event.data.message.content.some(block => block.type === 'tool-call')) return state
          const output = textOf(event.data.message.content)
          return { ...state, output: output.slice(0, config.layaReviewOutputCharacters),
            outputIncomplete: event.data.interrupted === true || output.length > config.layaReviewOutputCharacters
              || event.data.stream.some(record => record.type === 'chunk' && record.chunk.type === 'finish' && record.chunk.reason.kind === 'max-tokens'),
            outputSeq: event.seq }
        }
        case 'tool/call': return { ...state, calls: { ...state.calls, [event.data.callId]:
          { name: event.data.name, paths: writtenSourcePaths(event.data.name, event.data.arguments) } } }
        case 'tool/result': {
          if (event.surfaceOp !== 'append') return state
          const id = event.data.message.source.callId, call = state.calls[id], name = call?.name ?? 'unknown'
          const calls = Object.fromEntries(Object.entries(state.calls).filter(([key]) => key !== id))
          if (!call || name === 'loop_tasks' || /laya_(tasks|predict|route|status)/.test(name)) return { ...state, calls }
          const failed = event.data.message.isError === true || event.data.error !== undefined
          const raw = textOf(event.data.message.content)
          const receipt = `${name}: ${failed ? 'ERROR' : 'OK'}\n` + raw.slice(0, config.layaReviewReceiptCharacters)
            + (raw.length > config.layaReviewReceiptCharacters ? '\n[excerpt; full receipt not included]' : '')
          const entries: [string, string][] = [...Object.entries(state.receipts), [String(event.seq), receipt]]
          const recent = new Set(entries.slice(-config.layaReviewReceiptEntries).map(([key]) => key))
          const referenced = new Set(state.tasks.flatMap(task => task.evidenceIds))
          const paths = failed ? state.dirtyPaths : [...new Set([...state.dirtyPaths, ...call?.paths ?? []])]
          return { ...state, calls, dirtyPaths: paths.slice(-config.layaReviewReceiptEntries),
            dirtyPathsIncomplete: state.dirtyPathsIncomplete || paths.length > config.layaReviewReceiptEntries,
            receipts: Object.fromEntries(entries.filter(([key]) => recent.has(key) || referenced.has(key))) }
        }
        default: return state
      }
    },
  }
}
class CompletionReviewBlockedError extends Error {
  constructor(message: string) { super(message); this.name = 'LayaCompletionReviewBlocked' }
}

/** The primary model owns the plan; Laya supplies optional independent judgments through the existing MCP connection. */
export class CompletionReviews extends Service {
 /** Commands approved for the current job; one confirmation covers every assessment of that command. */
 private readonly approvedChecks=new WeakMap<Agent,{jobId:string;commands:Set<string>}>()
 private handle?: ProjectionHandle<ReviewState>
  static inject = ['sessions', 'sessionProjections']
  /** @param ctx - owning plugin context. @param config - validated loop configuration. */
  constructor(ctx: Context, private readonly config: ClaudeLoopAlignmentConfig) {
    super(ctx, 'claudeCompletionReviews')
    void this.initProjection()
  }
  /** Register the durable review projection and retain its reader. */
  private async initProjection(): Promise<void> {
    this.handle = await this.ctx.sessionProjections.register(definition(this.config))
  }
  /** @param session - session whose review projection is read. @returns the current review state, when registered. */
  reviewOf(session: import('@deepseek-ai/dsh-session').Session): ReviewState | undefined {
    return this.handle?.stateOf(session)
  }
  /**
   * Read Laya history without presenting primary-model self reports as Laya judgments.
   * @returns recent Laya decisions, newest first.
   */
  list(): LayaCompletionReview[] {
    return this.ctx.sessions.list().flatMap(session => this.handle?.stateOf(session)?.reviews ?? [])
      .filter(review => review.reviewer !== 'primary').sort((a, b) => b.at - a.at).slice(0, this.config.layaReviewHistoryEntries)
  }
  /**
   * Identify a routed primary coding task.
   * @param agent - task owner.
   * @returns whether completion review applies.
   */
  enabledFor(agent: Agent): boolean { const s = this.state(agent); return this.primary(agent) && (s.taskKind === 'coding' || s.taskKind === 'non_coding' && s.reviewMode !== 'skip') }
  /**
   * Construct a deliberate loop stop.
   * @param message - reason.
   * @returns the terminal failure.
   */
  blocked(message: string): Error { return new CompletionReviewBlockedError(message) }
  /**
   * Identify intentional stops.
   * @param error - caught failure.
   * @returns whether the loop must stop.
   */
  isBlocked(error: unknown): boolean { return error instanceof CompletionReviewBlockedError }
  private primary(agent: Agent): boolean {
    return this.ctx.get('longTasks')?.active(agent) === true && agent.session.header.origin !== 'subagent' && (agent.session.header.delegationDepth ?? 0) === 0
  }
  private state(agent: Agent): ReviewState {
    const state = this.handle?.stateOf(agent.session)
    if (state === undefined) throw this.blocked('The task projection is unavailable.')
    return state
  }
  private planMessage(state: ReviewState, tasks: LayaTaskItem[], fields: Omit<z.infer<typeof planNotice>, 'turn' | 'tasks'> = {}): UserMessage {
    return createUserMessage({ source: { kind: 'laya-task-list', form: 'notice', summary: 'Claude loop task plan',
      turn: state.turn, tasks, ...fields }, content: [{ type: 'text', text: JSON.stringify({ taskCount: tasks.length, taskKind: fields.taskKind ?? state.taskKind,
      reviewMode: fields.reviewMode ?? state.reviewMode, invalidatedTaskIds: fields.invalidatedTaskIds ?? [],
      repairAnalysis: fields.repairAnalysis ?? state.repairAnalysis,
      plan: (() => { const plan = fields.plan === undefined ? state.plan : fields.plan
        return plan === null ? null : { path: plan.path, revision: plan.document.revision } })(),
      planError: fields.planError === undefined ? state.planError : fields.planError,
      exception: fields.exception === undefined ? state.exception : fields.exception,
      instruction: 'Task state updated. Read loop_tasks for the current item; use view=full for the complete retained plan, requirements, scores and receipts.' }) }] })
  }

  private async readPlan(agent: Agent, path: string, signal: AbortSignal, directory?: string): Promise<BoundPlan> {
    const fs = agent.ctx.get('fs')
    if (fs === undefined) throw new Error('The task filesystem is unavailable; plan.md cannot be imported.')
    const cwd = directory ?? agent.ctx.get('workingDirectory')?.get(agent.session) ?? agent.session.header.cwd
    if (cwd === undefined) throw new Error('The task working directory is unavailable.')
    const root = await fs.resolve(cwd, { signal }), target = await fs.resolve(path, { cwd, signal })
    const canonical = fs.processPath(target)
    const implementationPath = this.ctx.longTasks.state(agent.session).implementation?.planPath
    if (implementationPath && canonical !== fs.processPath(await fs.resolve(implementationPath, { signal }))) {
      throw new Error(`Write and import the new implementation plan at ${implementationPath}.`)
    }
    if (!fs.contains(root, target) || canonical.replace(/\\/g, '/').split('/').at(-1) !== 'plan.md') {
      throw new Error('Import a file named plan.md inside this task working directory; symlinks outside it are not allowed.')
    }
    let content = ''
    for await (const chunk of await fs.streamText(target, signal)) {
      signal.throwIfAborted()
      content += chunk
      if (content.length > this.config.layaReviewPlanCharacters) throw new Error('plan.md exceeds its configured character limit; no truncated plan is accepted.')
    }
    signal.throwIfAborted()
    return { path: canonical, directory: cwd, hash: planHash(content), document: parsePlan(content, this.config.layaReviewTaskLimit, this.state(agent).plan?.document) }
  }

  private async checkPlan(agent: Agent, signal: AbortSignal): Promise<string | null> {
    const state = this.state(agent)
    if (state.reviewMode !== 'laya') return null
    let issue: string | null = null
    try {
      if (state.plan === null) {
        const path = this.ctx.longTasks.state(agent.session).implementation?.planPath ?? 'plan.md'
        throw new Error(`Create a valid ${path} and import it with loop_tasks.planPath before task execution.`)
      }
      const current = await this.readPlan(agent, state.plan.path, signal, state.plan.directory)
      if (current.hash !== state.plan.hash) throw new Error('plan.md changed. Import its explicit revision through loop_tasks.planPath before continuing.')
    } catch (error) {
      signal.throwIfAborted()
      issue = error instanceof Error ? error.message : String(error)
    }
    if (issue !== state.planError) agent.session.append('user/message', this.planMessage(state, state.tasks, { planError: issue, preserveDirty: true }), { surfaceOp: 'append' })
    return issue
  }

  private planningTool(agent: Agent, name: string, args: unknown): boolean {
    const job = this.ctx.longTasks.state(agent.session)
    const state = this.state(agent)
    const path = state.revisionPending && state.plan ? state.plan.path : job.implementation?.planPath
    const accepts = path ? (candidate: string) =>
      resolve(agent.ctx.get('workingDirectory')?.get(agent.session) ?? job.cwd, candidate) === path : undefined
    if (name === 'run_code') return args !== null && typeof args === 'object' && 'code' in args && typeof args.code === 'string'
      && isPlanningProgram(args.code, this.config.layaReviewPlanCharacters * 2, accepts)
    if (['loop_tasks', 'laya_tasks', 'read', 'read_image', 'glob', 'grep', 'ls', 'snip', 'plan_agent'].includes(name)) return true
    if (!['write', 'edit'].includes(name)) return false
    // DSH's fs tools take `file_path`; older harnesses used `path`. Both must recognize a direct plan.md repair.
    return isPlanPathArgument(args, accepts)
  }
  private reconcile(agent: Agent): ReviewState {
    return this.state(agent)
  }
  /**
   * Request one semantic route decision from the primary model, and publish related source invalidation before the next step.
   * @param agent - primary task owner.
   * @param messages - input pending admission.
   * @returns a logged instruction or task-state notice, or null.
   */
  instructionFor(agent: Agent, _messages: readonly UserMessage[]): UserMessage | null {
    if(agent.session.header.origin==='subagent' || agent.session.header.delegationDepth || !this.ctx.get('longTasks')?.toolVisible(agent))return null
    const state=this.state(agent),job=this.ctx.longTasks.state(agent.session)
    if(state.instructed)return null
    if(job.mode==='long' && state.feedback) {
      const current={phase:job.phase,reason:job.reason,goal:state.plan?.document.goal ?? state.requirement,
        scope:state.plan?.document.scope, awaitingPlanConfirmation:job.planAwaitingConfirmation,
        tasks:displayedItems(state,state.threshold).map(item=>({id:item.id,title:item.title,approved:item.passed}))}
      return createUserMessage({source:{kind:'laya-task-protocol',form:'notice',summary:'Interpret user feedback'},
        content:[{type:'text',text:'Briefly tell the user your next action in assistant text before the feedback tool call. '+feedbackInstruction(state.feedback,current)}]})
    }
    if(state.discussing || !this.primary(agent))return null
    const header='The user selected Long Task Mode. Before the first tool call, write your next action in visible assistant text in the user’s language, then call the tool in that same response. The host owns the durable job and freezes the independent-acceptance switch for this job. '
    const branch=job.route==='pending'
      ?'First analyze the actual human request. Declare loop_tasks({kind:"coding" or "non_coding",reason:"your semantic justification"}) before execution. This decision is whether the request concerns code, not whether it is simple or complex. Implementation, debugging, code reading and code review are coding; pure chat, writing and non-code research are non_coding. Do not call Laya/Jev for classification. Non-code work answers normally without a mandatory plan or acceptance. For code the host chooses independent acceptance or primary self-review from the saved user switch. '
      :job.route==='non_coding'
      ?(job.nonCodingMode==='direct'
        ?'This is non-code work. Answer normally and use tools as needed. Do not create a mandatory plan.md or request model acceptance. '
        :job.nonCodingMode==='selfCheck'
        ?'This is non-code work with primary self-review. Declare an ordered plan via loop_tasks.tasks, deliver each item, submit explicit selfReview for each completed item and for the overall final candidate. Do not call Laya/Jev or create plan.md. '
        :'This is non-code work with independent acceptance. Create plan.md in the exact returned claude-loop-plan/v1 format using taskType opinion items, import planPath, then submit taskUpdate for each item for the selected reviewer. Opinion items need no execution receipts. ')
      :!job.reviewEnabled
      ?'Independent acceptance is disabled for this code job. Declare an ordinary ordered plan via loop_tasks.tasks, execute it and submit explicit selfReview for each completed item, then the overall final candidate. A fixed plan.md is not required. Do not call Laya/Jev or label self-review as independent approval. '
      :'Independent acceptance is enabled for this code job. First create plan.md in the exact returned claude-loop-plan/v1 format and import planPath. It defines overall goal, scope, fixed task IDs, dependencies, deliverables, evidence, exception and revision rules. Execution tasks declare real affectedPaths and receipts. The selected Laya/Jev reviewer assesses only the current item, then the overall request. Plan implementation first: every execution task must change code or files, or run a real verification command. Do not create a diagnosis-only execution task; record analysis in the item result or declare it as an opinion task. Before a valid plan, only reads/searches and writing plan.md (or restricted planning run_code) are allowed. Recoverable errors retry within budget; record plan changes with reason and affected IDs; blockers pause explicitly. '
    const shared='Read loop_tasks for the saved route, currentTaskId, receipts and plan template. Continue the same unfinished job across compaction and turns; never resend approved items. Submit taskUpdate only for the current item; preserve earlier results, evidence, scores and criteria. Changed accepted files require separate targeted revalidation with reasons. No automatic fallback, threshold reductions, permission changes or unrequested external actions.'
    const implementation = job.implementation && state.plan === null && state.tasks.length === 0
      ? 'This is a fresh task. Use the actual follow-up and any referenced plan. For a bare continuation after completion, take the next agreed task from the conversation or ask what to do next if none was agreed. '
        + `If the chosen review mode uses a file, create revision 1 at ${job.implementation.planPath} and import that path. Preserve the previous plan. `
      : ''
    const revision = state.revisionPending ? 'The human changed this unfinished job. Update the existing plan before further execution. For a file plan keep its path, advance one revision and list the affected task IDs and reason. For self review resubmit the ordered tasks. Keep unchanged approvals. ' : ''
    const delegation=delegationGuidance({enabled:job.autoDelegate,maxDelegates:job.maxDelegates})
    return createUserMessage({source:{kind:'laya-task-protocol',form:'notice',summary:'Long task routing and plan protocol'},content:[{type:'text',text:header+implementation+revision+branch+shared+(delegation?' '+delegation:'')}]})
  }

  /**
   * Register routing, plan and self-review execution independent of the Laya switch.
   * @param tools - owning tool registry.
   */
  registerTool(tools: ToolRuntime): void {
    this.ctx.on('tools/pre-execute', async (exec, next) => {
      if (exec.agent !== undefined && this.primary(exec.agent) && !this.planningTool(exec.agent, exec.name, exec.arguments)) {
        await this.checkPlan(exec.agent, exec.signal)
      }
      return next()
    })
    tools.guard(exec => {
      if (exec.agent === undefined || !this.primary(exec.agent) || this.planningTool(exec.agent, exec.name, exec.arguments)) return undefined
      const state = this.state(exec.agent)
      if(state.revisionPending)return guardDenial('Update the existing plan to reflect the human feedback before execution.')
      if(this.ctx.longTasks.state(exec.agent.session).route==='pending')return guardDenial('First declare coding/non_coding and a reason through loop_tasks before execution.')
      if(state.reviewMode==='self'&&state.tasks.length===0)return guardDenial('Declare the ordinary task plan through loop_tasks.tasks before execution.')
      if (state.reviewMode !== 'laya') return undefined
      if (state.exception?.kind === 'blocked') return guardDenial(`Task ${state.exception.taskId} is blocked: ${state.exception.summary}. Resolve it and submit exception.kind=resume.`)
      if (state.overallRepair) return guardDenial('Map the overall gap to affected tasks with loop_tasks.overallRepair before executing a repair.')
      return state.planError != null ? guardDenial(state.planError) : state.plan === null ? guardDenial('Import a valid plan.md through loop_tasks.planPath before executing this task.') : undefined
    })
    // Older runtimes ignore the optional admission argument and retain the presentation filter.
    const register = tools.register.bind(tools) as (definition: ReturnType<typeof defineTool>, options: { when: (context: { agent: Agent }) => boolean }) => () => void
    for (const name of ['loop_tasks', 'laya_tasks']) register(defineTool({ name, description:
      'Read the durable task route, plan, current item and receipts. '
      + 'When a human feedback notice is pending, decide it using feedback first. Only the decision is applied in that call. '
      + 'Submit taskUpdate for currentTaskId only; the host retains all other results and approvals. '
      + 'First declare coding/non_coding with a reason. The Host freezes the user-selected independent-acceptance switch: code uses the saved Laya/Jev/subagent reviewer when enabled, or primary selfReview when disabled; non-code follows the saved non-code mode (direct answer, self-check or independent opinion review). '
      + 'In independent-review mode create a valid plan.md and import planPath before execution; tasks and acceptance criteria are derived only from that file. '
      + 'After an overall failure, map the gap to affectedTaskIds/new tasks using overallRepair before resubmission. '
      + 'laya_tasks is a compatibility alias; prefer loop_tasks.',
    parameters: {
      feedback:{type:'object',additionalProperties:false,description:'Interpret the pending real human feedback in a separate call.',properties:{
        id:{type:'string',required:true,description:'feedbackId supplied in the latest feedback notice.'},
        action:{type:'string',required:true,enum:['continue','revise','new','discuss']},
        reason:{type:'string',required:true,description:'Why the feedback continues, changes or replaces the current deliverable, or asks a question.'},
        kind:{type:'string',enum:['coding','non_coding'],description:'Required for a new task only.'},
      }},
      revalidateTaskIds:{type:'array',items:{type:'string'},description:'Explicitly revalidate changed accepted artifacts. Supply repairAnalysis, separately from taskUpdate.'},
      kind: { type: 'string', enum: ['coding', 'non_coding'], description: 'Your semantic decision about the actual user request; declare once.' },
      planPath: { type: 'string', description: 'Import or resync the real plan.md file in the task directory. Omit for a progress update or read.' },
      taskUpdate: { type: 'object', additionalProperties: false, description: 'Update only currentTaskId. Omit all other tasks; their results, receipts and approvals stay on the host. Do not combine with tasks.', properties: {
        id: { type: 'string', required: true },
        status: { type: 'string', required: true, enum: ['pending', 'in_progress', 'completed'] },
        result: { type: 'string', required: true, description: 'Actual deliverable and evidence explanation for this item only.' },
        evidenceIds: { type: 'array', required: true, items: { type: 'string' } },
      } },
      exception: { type: 'object', additionalProperties: false, properties: {
        kind: { type: 'string', required: true, enum: ['recoverable', 'blocked', 'resume'] },
        taskId: { type: 'string', required: true }, summary: { type: 'string', required: true, description: 'Observed problem, recovery action or resolved blocking condition.' },
      } },
      reason: { type: 'string', description: 'Brief basis for the route decision.' },
      contextRequirement: { type: 'string', description: 'Interpretation of accepted context referenced by the user; retain the human text. Preserve this interpretation until the human changes scope.' },
      repairAnalysis: { type: 'string', description: 'Short primary-model summary of which acceptance criterion and evidence show a gap, and the intended repair.' },
      resume: { type: 'boolean', description: 'For a coding continuation, include the preceding coding requirement.' },
      view: { type: 'string', enum: ['summary', 'full'], description: 'Default summary: current item, progress and recent receipts. full: all retained requirements, tasks, plan, scores and receipts; use after context loss or to inspect other items.' },
      receiptIds: { type: 'array', items: { type: 'string' }, description: 'Up to eight receipt IDs to read in full; otherwise brief excerpts.' },
      invalidateTaskIds: { type: 'array', items: { type: 'string' }, description: 'Approved items affected by shared-code changes; only the named items reopen, so include every dependent item explicitly.' },
      tasks: { type: 'array', description: 'Declare the full ordered plan in self mode; legacy full-list progress remains accepted. Approved items are immutable unless explicitly invalidated. Prefer taskUpdate for progress.', items: {
        type: 'object', additionalProperties: false, properties: {
          id: { type: 'string', required: true }, title: { type: 'string', required: true },
          requirement: { type: 'string', required: true, description: 'Exact acceptance criteria and user constraints; preserve existing scope.' },
          status: { type: 'string', required: true, enum: ['pending', 'in_progress', 'completed'] },
          result: { type: 'string', required: true, description: 'Actual deliverable and evidence explanation; empty until delivered.' },
          evidenceIds: { type: 'array', required: true, items: { type: 'string' } },
          dependsOn: { type: 'array', items: { type: 'string' }, description: 'Earlier task IDs whose behavior this item relies on.' },
          affectedPaths: { type: 'array', items: { type: 'string' }, description: 'Source paths whose change requires this item to be reviewed again.' },
          critical: { type: 'boolean', description: 'True for mandatory requirements; a percentage alone cannot approve these.' },
          checks: { type: 'array', items: { type: 'string' }, description: 'Optional deterministic shell checks the host runs before scoring; a failure blocks acceptance. Prefer declaring them in plan.md.' },
        },
      } },
      selfReview: { type: 'object', additionalProperties: false, properties: {
        stage: { type: 'string', required: true, enum: ['tasks', 'overall'] }, taskId: { type: 'string' },
        rate: { type: 'number', required: true, description: 'Self-estimated completion percentage, 0–100.' },
        reason: { type: 'string', required: true, description: 'Specific remaining gap or evidence supporting completion.' },
        candidate: { type: 'string', description: 'Required for overall self review; use this exact text as the final answer.' },
        criticalSatisfied: { type: 'boolean', description: 'Explicit self report that every mandatory criterion is met.' },
        arbitration: { type: 'boolean', description: 'Set true only to answer a host borderline notice: the primary model re-examines the exact final candidate with real evidence. Each candidate/evidence set can be arbitrated once; this never replaces independent acceptance in self mode.' },
      } },
      overallRepair: { type: 'object', additionalProperties: false, properties: {
        affectedTaskIds: { type: 'array', required: true, items: { type: 'string' } },
        analysis: { type: 'string', required: true, description: 'Your specific analysis connecting the overall gap to affected/new tasks.' },
        defectEvidenceIds:{type:'array',items:{type:'string'},description:'New real receipts demonstrating a defect in an approved item. Unchanged approved work cannot be reopened from a summary-only judgment.'},
        summaryOnly: { type: 'boolean', description: 'Only for an evidence-summary gap or candidate-budget error; no code claim is changed.' },
      } },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: value }] },
    isConcurrencySafe: () => false,
    execute: async (args, exec) => {
      const agent = exec.agent
      if (!agent || agent.session.header.origin==='subagent' || agent.session.header.delegationDepth) throw new Error('loop_tasks requires a primary agent.')
      const pending=this.state(agent).feedback
      if (args.feedback!==undefined) {
        const decision=feedbackDecision.parse(args.feedback)
        if(decision.action==='new' && !decision.kind && (args.kind==='coding' || args.kind==='non_coding'))decision.kind=args.kind
        // Providers may include defaults such as view or an accompanying route. No progress or review is applied here.
        const calls=[exec.callId,...('rootCallId' in exec && typeof exec.rootCallId==='string' ? [exec.rootCallId] : [])]
        await this.ctx.longTasks.decideFeedback(agent,decision,calls,exec.signal)
        return this.response(agent,this.state(agent),[],args.view==='full'?'full':'summary',decision.action)
      }
      if(pending || this.state(agent).discussing){
        if(Object.keys(args).every(key=>key==='view'))return this.response(agent,this.state(agent),[],args.view==='full'?'full':'summary')
        throw new Error('Interpret the current human feedback before changing the task.')
      }
      if (!this.primary(agent)) throw new Error('loop_tasks requires an active primary agent.')
      await this.ctx.longTasks.before(agent,exec.signal)
      let state = this.reconcile(agent)
      if(args.taskUpdate!==undefined||args.tasks!==undefined)this.ctx.longTasks.assertUnchanged(agent)
      const view = z.enum(['summary', 'full']).parse(args.view ?? 'summary')
      const hasProgress = args.tasks !== undefined || args.taskUpdate !== undefined
      if (args.tasks !== undefined && args.taskUpdate !== undefined) throw new Error('Submit taskUpdate or tasks, not both.')
      const selected = z.array(z.string().regex(/^\d+$/)).max(8).parse(args.receiptIds ?? [])
      for (const id of selected) if (state.receipts[id] === undefined) throw new Error(`Unknown receipt ${id}.`)
      const job=this.ctx.longTasks.state(agent.session)
      const declared=args.kind===undefined?undefined:z.enum(['coding','non_coding']).parse(args.kind)
      const kind:TaskKind|null=declared??(job.route==='pending'?null:job.route)
      if(kind===null){if(hasProgress||args.planPath!==undefined||args.selfReview!==undefined)throw new Error('Declare coding/non_coding and a reason before submitting a plan or progress.');return this.response(agent,state)}
      if(job.route==='pending'&&(typeof args.reason!=='string'||args.reason.trim()===''))throw new Error('Provide the reason for your route.')
      if(kind==='non_coding'&&job.nonCodingMode==='direct'&&(hasProgress||args.planPath!==undefined||args.selfReview!==undefined||args.overallRepair!==undefined||args.exception!==undefined))throw new Error('Non-code tasks in direct mode answer normally without plan submissions or review.')
      await this.ctx.longTasks.route(agent,kind,String(args.reason??job.routingReason),exec.signal)
      const mode:ReviewMode=kind==='non_coding'?(job.nonCodingMode==='direct'?'skip':job.nonCodingMode==='selfCheck'?'self':'laya'):job.reviewEnabled?'laya':'self'
      const revising = state.revisionPending && (mode==='laya' ? args.planPath!==undefined : args.tasks!==undefined)
      if (state.revisionPending && (args.taskUpdate!==undefined || args.selfReview!==undefined || args.overallRepair!==undefined || args.exception!==undefined ||
        (mode==='laya' && args.tasks!==undefined)))throw new Error('Submit the revised plan separately before continuing.')
      const restored = args.resume === true && state.taskKind === null && state.previousWork?.reviewMode === mode ? state.previousWork : null
      if (restored !== null) {
        if (hasProgress || args.selfReview !== undefined || args.overallRepair !== undefined || args.exception !== undefined) {
          throw new Error('Resume the accepted plan separately before submitting progress or resolving a blocker.')
        }
        state = { ...state, tasks: restored.tasks, assessments: restored.assessments, receipts: restored.receipts,
          plan: restored.plan, contextRequirement: restored.contextRequirement, exception: restored.exception }
      }
      // Keep the existing independent-acceptance rejection for every ordinary self-review submission;
      // parse first only after the raw flags plus a pending host borderline admit an arbitration.
      const arbitrationRequested = typeof args.selfReview === 'object' && args.selfReview !== null
        && (args.selfReview as {arbitration?: unknown; stage?: unknown}).arbitration === true
        && (args.selfReview as {stage?: unknown}).stage === 'overall'
      if (args.selfReview !== undefined && mode !== 'self'
          && (!arbitrationRequested || this.pendingArbitration(state) === null)) {
        throw new Error('Self review cannot substitute for independent model assessment.')
      }
      const selfReview = args.selfReview === undefined ? undefined : selfReviewSchema.parse(args.selfReview)
      const contextRequirement = z.string().max(this.config.layaReviewRequirementCharacters)
        .parse(args.contextRequirement ?? state.contextRequirement)
      const repairAnalysis = args.repairAnalysis === undefined ? undefined : z.string().trim().min(1).max(1200).parse(args.repairAnalysis)
      if (state.contextRequirement !== '' && contextRequirement !== state.contextRequirement && state.taskRequirement === state.requirement) {
        throw new Error('Preserve the accepted context interpretation until the human changes the requirement.')
      }
      const inherited = args.resume === true && state.taskKind === null ? state.previousRequirement : ''
      if (args.resume === true && inherited === '' && state.taskKind === null) throw new Error('There is no preceding coding request to resume.')
      const invalidated = z.array(z.string()).max(this.config.layaReviewTaskLimit).parse(args.revalidateTaskIds ?? args.invalidateTaskIds ?? [])
      if(invalidated.length){
        if(hasProgress||args.planPath!==undefined||!args.repairAnalysis)throw new Error('定向复验须单独提交 revalidateTaskIds 与 repairAnalysis。')
        await this.ctx.longTasks.verifyChanges(agent,exec.signal)
        this.ctx.longTasks.revalidate(agent,invalidated,String(args.repairAnalysis))
      }
      for (const id of invalidated) if (!state.tasks.some(task => task.id === id)) throw new Error(`Unknown task ${id}.`)
      let affected = expandAffected(state.tasks, invalidated)
      let imported: BoundPlan | undefined
      const importPath = args.planPath ?? (restored?.plan?.path)
      if (mode === 'laya' && importPath !== undefined) {
        imported = await this.readPlan(agent, z.string().min(1).parse(importPath), exec.signal, state.plan?.directory)
        if (state.plan === null && job.implementation
          && (imported.document.revision !== 1 || planScopeHash(imported.document) === job.implementation.analysisScopeHash)) {
          throw new Error('Start a new revision 1 with the implementation goal, scope and deliverables from the human request.')
        }
        if ((state.plan === null || revising) && kind === 'coding') assertCodingPlan(imported.document)
        if (state.plan !== null && imported.path !== state.plan.path) throw new Error('Keep the initial plan.md path for this task.')
        affected = expandAffected(planTasks(imported.document, state.tasks), [...affected,
          ...state.plan === null ? [] : revisedTasks(state.plan.document, imported.document,
            revising ? new Set(displayedItems(state,state.threshold).filter(item=>item.passed).map(item=>item.id)) : undefined)])
        if (hasProgress || args.selfReview !== undefined || args.exception !== undefined) throw new Error('Import the plan separately from progress, exceptions and review submissions.')
      } else if (mode === 'self' && args.planPath !== undefined) throw new Error('The plan.md import applies only to independent model review; use the normal task plan in self mode.')
      if (mode === 'laya' && imported === undefined) {
        const issue = await this.checkPlan(agent, exec.signal)
        state = this.state(agent)
        if (issue !== null && (hasProgress || args.overallRepair !== undefined || args.exception !== undefined)) throw new Error(issue)
        if (state.plan === null && hasProgress) throw new Error('Import a valid plan.md before declaring progress.')
      }
      let tasks = args.tasks === undefined ? reopen(state.tasks, affected)
        : z.array(taskSchema).min(1).max(this.config.layaReviewTaskLimit).parse(args.tasks)
      if(revising && mode==='self'){
        const approved=new Set(displayedItems(state,state.threshold).filter(item=>item.passed).map(item=>item.id))
        for(const id of approved)if(!tasks.some(task=>task.id===id))throw new Error('Preserve the approved item '+id+' and its history.')
        tasks=tasks.map(item=>{
          const old=state.tasks.find(task=>task.id===item.id)
          if(old && fingerprint({...item,status:old.status,result:old.result,evidenceIds:old.evidenceIds},state.receipts)===fingerprint(old,state.receipts)
            && JSON.stringify(old.checks??[])===JSON.stringify(item.checks??[]))return old
          affected.add(item.id)
          return {...item,status:'pending',result:'',evidenceIds:[]}
        })
      }
      const taskUpdate = args.taskUpdate === undefined ? undefined : taskUpdateSchema.parse(args.taskUpdate)
      if (taskUpdate !== undefined) {
        if (!tasks.some(task => task.id === taskUpdate.id)) throw new Error(`Unknown task ${taskUpdate.id}; read loop_tasks for currentTaskId.`)
        tasks = tasks.map(task => task.id === taskUpdate.id ? { ...task, ...taskUpdate } : task)
      }
      if (imported !== undefined) tasks = reopen(planTasks(imported.document, state.tasks), affected)
      const authoritative = imported ?? state.plan
      if (mode === 'laya' && authoritative !== null) {
        const definitions = planTasks(authoritative.document, [])
        if (tasks.length !== definitions.length || definitions.some((spec, index) => {
          const task = tasks[index]
          return task === undefined || task.id !== spec.id || task.taskType!==spec.taskType || task.title !== spec.title || task.requirement !== spec.requirement
            || task.critical !== spec.critical || JSON.stringify(task.dependsOn) !== JSON.stringify(spec.dependsOn)
            || JSON.stringify(task.affectedPaths) !== JSON.stringify(spec.affectedPaths)
            || JSON.stringify(task.checks) !== JSON.stringify(spec.checks)
        })) throw new Error('Task definitions must match plan.md exactly. Revise and resync the file to change task scope.')
      }
      const exception = args.exception === undefined ? undefined : z.object({
        kind: z.enum(['recoverable', 'blocked', 'resume']), taskId: z.string(), summary: z.string().trim().min(1).max(1200),
      }).strict().parse(args.exception)
      if (exception !== undefined) {
        if (mode !== 'laya' || state.plan === null) throw new Error('Plan exceptions require an imported plan.')
        if (hasProgress || args.overallRepair !== undefined) throw new Error('Record an exception separately from task progress.')
        const current = displayedItems(state, state.threshold).find(item => !item.passed)
        if (exception.taskId !== current?.id) throw new Error('An exception must name the current unapproved item.')
        if (exception.kind === 'resume' && state.exception?.kind !== 'blocked') throw new Error('There is no blocked current item to resume.')
      }
      if (state.exception?.kind === 'blocked' && hasProgress) throw new Error('Resolve the blocker with exception.kind=resume before advancing.')
      const repair = args.overallRepair === undefined ? null : overallRepairSchema.parse(args.overallRepair)
      if (repair !== null) {
        if (!state.overallRepair) throw new Error('There is no unresolved overall assessment to repair.')
        for (const id of repair.affectedTaskIds) if (!state.tasks.some(task => task.id === id)) throw new Error(`Unknown task ${id}.`)
        const added = tasks.some(task => !state.tasks.some(old => old.id === task.id))
        const latest = state.reviews.filter(review => review.turn === state.turn && review.stage === 'overall').at(-1)
        if (repair.summaryOnly === true && latest?.score?.criticalSatisfied !== true && latest?.score?.gap !== 'evidence' && latest?.error?.includes('budget') !== true) {
          throw new Error('A summary-only repair is allowed only for insufficient summary evidence or a candidate-budget error.')
        }
        if (repair.affectedTaskIds.length === 0 && !added && repair.summaryOnly !== true) {
          throw new Error('Identify affected task IDs or append missing scope before repairing the overall request.')
        }
        for(const receiptId of repair.defectEvidenceIds??[])if(state.receipts[receiptId]===undefined)throw new Error('Unknown defect evidence receipt '+receiptId)
        for(const id of repair.affectedTaskIds){
          const old=state.assessments[id]
          if(!old?.passed)continue
          const changed=this.ctx.longTasks.state(agent.session).changes.some(change=>change.taskId===id)
          const revised=imported!==undefined&&tasks.find(task=>task.id===id)?.requirement!==state.tasks.find(task=>task.id===id)?.requirement
          const fresh=(repair.defectEvidenceIds??[]).some(receiptId=>!old.evidenceIds.includes(receiptId))
          if(!changed&&!revised&&!fresh)throw new Error(`Approved task ${id} has no changed artifact, revised criterion or new defect evidence. Keep its approval. Use overallRepair.summaryOnly for the final answer; do not restart unchanged accepted items.`)
        }
        affected = expandAffected(tasks, [...affected, ...repair.affectedTaskIds])
        tasks = reopen(tasks, affected)
      }
      if (new Set(tasks.map(task => task.id)).size !== tasks.length) throw new Error('Task IDs must be unique.')
      if (!revising && state.taskRequirement === state.requirement && state.tasks.some((old, index) => tasks[index]?.id !== old.id)) {
        throw new Error('Preserve the existing task order and append missing scope after it.')
      }
      for (const old of !revising && imported === undefined && state.taskRequirement === state.requirement ? state.tasks : []) {
        const item = tasks.find(task => task.id === old.id)
        if (item === undefined || item.title !== old.title || item.requirement !== old.requirement
            || old.critical === true && item.critical !== true
            || (old.dependsOn ?? []).some(id => !item.dependsOn?.includes(id))
            || (old.affectedPaths ?? []).some(path => !item.affectedPaths?.includes(path))) {
          throw new Error(`Preserve task ${old.id}, its requirement and known dependencies/paths. Append missing scope.`)
        }
      }
      // Reject accidental full-list rewrites before recording any new plan or review.
      // Actual code/plan invalidation still reopens the affected dependency chain.
      for (const item of displayedItems(state, state.threshold)) {
        const task = tasks.find(task => task.id === item.id)
        if (item.passed && !affected.has(item.id) && task !== undefined && fingerprint(task, state.receipts) !== item.fingerprint) {
          throw new Error(`Approved task ${item.id} is immutable. Submit only the current item using taskUpdate; prior results and scores are preserved. For actual changes, invalidateTaskIds or revise plan.md separately.`)
        }
      }
      // Revising an unapproved submission invalidates its cached judgment and dependencies.
      const changedApproved = state.tasks.filter(old => state.assessments[old.id] !== undefined
          && tasks.some(task => task.id === old.id && fingerprint(task, state.receipts) !== fingerprint(old, state.receipts)))
        .map(task => task.id)
      affected = expandAffected(tasks, [...affected, ...changedApproved])
      const effectiveItems = displayedItems({ ...state, tasks: reopen(state.tasks, affected),
        assessments: Object.fromEntries(Object.entries(state.assessments).filter(([id]) => !affected.has(id))) },
      state.threshold)
      const currentId = effectiveItems.find(item => !item.passed)?.id
        ?? tasks.find(task => !state.tasks.some(old => old.id === task.id))?.id ?? null
      if (taskUpdate !== undefined && taskUpdate.id !== currentId) throw new Error(`Only current task ${currentId ?? 'none'} may receive taskUpdate.`)
      for (const [index, task] of tasks.entries()) {
        const earlier = new Set(tasks.slice(0, index).map(item => item.id))
        if ((task.dependsOn ?? []).some(id => !earlier.has(id))) throw new Error(`Dependencies of ${task.id} must name earlier items.`)
        if (task.status === 'completed' && task.result.trim() === '') throw new Error(`Completed task ${task.id} needs its actual deliverable.`)
        if (mode === 'laya' && task.taskType!=='opinion' && task.status === 'completed' && task.evidenceIds.length === 0) throw new Error(`Completed task ${task.id} needs actual execution evidence IDs from this session.`)
        for (const id of task.evidenceIds) if (state.receipts[id] === undefined) throw new Error(`Unknown receipt ${id}; read loop_tasks for evidence IDs.`)
        const old = state.tasks.find(item => item.id === task.id)
        const changed = old === undefined || fingerprint(old, state.receipts) !== fingerprint(task, state.receipts)
        if (task.id !== currentId && changed && task.status !== 'pending' && !affected.has(task.id)) {
          throw new Error(`Only current task ${currentId ?? 'none'} may advance. Leave ${task.id} pending or preserve its approved result.`)
        }
        if (affected.has(task.id) && task.id !== currentId) tasks[index] = { ...task, status: 'pending', result: '', evidenceIds: [] }
      }
      const changedPlan = state.taskKind===null || args.kind !== undefined || hasProgress || imported !== undefined || exception !== undefined || affected.size > 0 || inherited !== ''
        || repair !== null || contextRequirement !== state.contextRequirement || repairAnalysis !== undefined
      if (changedPlan) {
        agent.session.append('user/message', this.planMessage(state, tasks, { taskKind: kind, reviewMode: mode,
          ...(revising ? {appliedFeedbackRevision:true} : {}),
          ...(restored === null ? {} : { restoredWork: { receipts: restored.receipts, assessments: restored.assessments },
            exception: restored.exception }),
          ...(imported === undefined ? {} : { plan: imported, planError: null }),
          ...(hasProgress && state.exception?.kind === 'recoverable' ? { exception: null } : {}),
          ...(exception === undefined ? {} : { exception: exception.kind === 'resume' ? null : {
            kind: exception.kind, taskId: exception.taskId, summary: exception.summary },
            repairAnalysis: exception.summary }),
          routingReason: z.string().max(1200).parse(args.reason ?? state.routingReason), contextRequirement,
          invalidatedTaskIds: [...affected],
          ...(repairAnalysis === undefined ? {} : { repairAnalysis }),
          ...(inherited === '' ? {} : { inheritedRequirement: inherited, inheritedIncomplete: state.previousRequirementIncomplete }),
          ...(repair === null ? {} : { repairAnalysis: repair.analysis, overallRepairResolved: true }),
        }), { surfaceOp: 'append' })
      }
      state = this.state(agent)
      if (imported !== undefined && this.config.confirmPlan.get()) await this.ctx.longTasks.awaitPlanConfirmation(agent)
      if (restored !== null) this.record(agent, 'tasks', displayedItems(state, state.threshold), null, 'progress', [])
      if (selfReview !== undefined) {
        if (mode === 'self') this.selfAssess(agent, selfReview)
        else await this.arbitrate(agent, state, selfReview, exec.signal)
      } else if (mode === 'laya' && hasProgress) {
        const current = displayedItems(state, state.threshold).find(item => !item.passed)
        if (current?.status === 'completed') await this.assessItem(agent, current.id, exec.signal)
      }
      return this.response(agent,this.state(agent), selected, view)
    },
    presentCall: args => ({ card: 'generic', title: 'Claude loop task plan', kind: 'other', rawInput: args.taskUpdate ?? args.tasks }),
    }), { when: ({ agent }) => this.ctx.longTasks.toolVisible(agent) })
  }
  private judgingRequirement(state: ReviewState): string {
    return state.requirement + (state.contextRequirement === '' ? '' : '\n\n[Primary-model interpretation of referenced accepted context; original human text retained above]\n' + state.contextRequirement)
      + (state.plan === null ? '' : `\n\n[Accepted plan.md revision ${state.plan.document.revision}]\nGoal: ${state.plan.document.goal}\nScope: ${state.plan.document.scope}`)
  }
  private response(agent:Agent,state: ReviewState, selected: readonly string[] = [], view: 'summary' | 'full' = 'summary', handledFeedback?:string): string {
    const job = this.ctx.longTasks.state(agent.session)
    const items = displayedItems(state, state.threshold), current = items.find(item => !item.passed)
    const full = view === 'full'
    const receipts = Object.entries(state.receipts).filter(([id]) => selected.length === 0 || selected.includes(id))
    return JSON.stringify({ view, fullStateAvailable: true, independentReviewEnabled:job.reviewEnabled,taskKind: state.taskKind, reviewMode: state.reviewMode, skipped: state.reviewMode === 'skip',
      ...(handledFeedback ? {feedbackApplied:handledFeedback} : {}), ...(state.feedback ? {feedbackId:state.feedback.id} : {}), ...(state.revisionPending ? {revisionPending:true} : {}),
      ...(state.discussing ? {discussionOnly:true} : {}),
      routingReason: state.routingReason, currentTaskId: current?.id ?? null,
      tasks: full ? state.tasks : state.tasks.filter(task => task.id === current?.id),
      plan: full || state.plan === null ? state.plan : { path: state.plan.path, revision: state.plan.document.revision,
        goal: state.plan.document.goal, scope: state.plan.document.scope }, planError: state.planError, exception: state.exception,
      ...(state.plan === null && state.reviewMode === 'laya' ? { planTemplate,
        ...(job.implementation ? {implementationPlanPath:job.implementation.planPath} : {}) } : {}),
      ...(full ? { originalRequirement: state.requirement, contextRequirement: state.contextRequirement,
        precedingCodingRequirement: state.previousRequirement } : { recovery: 'Read loop_tasks with view=full to recover all retained human requirements, tasks, approvals and receipts.' }),
      threshold: state.threshold, overallRepairRequired: state.overallRepair,
      repairAnalysis: state.repairAnalysis, assessment: { reviewer: state.reviewMode === 'self' ? 'primary' : this.ctx.longTasks.state(agent.session).reviewer?.backend??'laya',
        passedItems: items.filter(item => item.passed).length, totalItems: items.length,
        items: (full ? items : items.filter(item => item.id === current?.id)).map(item => ({ id: item.id, rate: item.score?.rate ?? null, passed: item.passed, reason: item.reason })) },
      receiptCount: Object.keys(state.receipts).length,
      receipts: (full || selected.length > 0 ? receipts : receipts.slice(-8))
        .map(([id, text]) => ({ id, text: !full && selected.length === 0 ? text.slice(0, 200) : text,
          excerpted: !full && selected.length === 0 && text.length > 200 })),
      instruction: state.feedback ? 'Decide this feedback in a separate loop_tasks call.'
        : state.discussing ? 'Answer the question or ask for clarification. Keep the unfinished job and its plan.'
        : state.revisionPending ? 'Update the existing plan with the human feedback, retaining unaffected approvals. Import one new revision or submit the revised ordered tasks in self mode.'
        : state.taskKind === null ? 'Analyze the human requirement and declare kind=coding or non_coding with a reason. The host chooses independent or self review from the saved user switch.'
        : state.taskKind === 'non_coding' ? (state.reviewMode === 'skip' ? 'Answer normally. Laya and code self review are skipped.' : state.reviewMode === 'self' ? 'Declare the plan via loop_tasks.tasks and self-review each item.' : 'Import plan.md and submit each opinion item for independent review.')
          : state.reviewMode === 'laya' && (state.plan === null || state.planError !== null) ? (state.planError ?? 'Write plan.md using planTemplate, then import planPath before execution.')
          : state.exception?.kind === 'blocked' ? 'Wait for the blocking condition; do not mark this task or the overall request completed.'
          : state.tasks.length === 0 ? 'Declare a complete ordered coding task plan before execution.'
            : state.overallRepair ? 'Analyze the overall gap. Submit overallRepair naming affected tasks or append missing tasks, then reapprove them.'
              : current !== undefined ? `Work on ${current.id} only. Submit taskUpdate={id:"${current.id}",status,result,evidenceIds}; omit other items. Approved results and scores are retained by the host. `
          + (state.reviewMode === 'self' ? 'Submit your explicit selfReview; this is not independent Laya approval.' : 'The selected independent reviewer judges only this item.')
                : 'All items passed. Submit the final candidate for overall review against the original human requirement. '
            + (state.reviewMode === 'self' ? 'First submit an overall selfReview with the exact final candidate.' : '') })
  }
  private record(agent: Agent, stage: 'tasks' | 'overall', items: LayaTaskAssessment[], score: LayaCompletionScore | null,
    outcome: LayaCompletionReview['outcome'], assessedTaskIds: string[], error: string | null = null,
    candidate?: string, progressKey?: string, stalled = false, arbitration = false): LayaCompletionReview {
    const state = this.state(agent)
    const reviewer = arbitration ? 'primary' : state.reviewMode === 'self' ? 'primary' : this.ctx.longTasks.state(agent.session).reviewer?.backend??'laya'
    const passedItems = items.filter(item => item.passed).length
    const review: LayaCompletionReview = { sessionId: agent.session.id, turn: state.turn, attempt: state.repairs, at: Date.now(),
      outputSeq: state.outputSeq, threshold: state.threshold, maxRepairs: this.config.layaReviewMaxRepairs.get(),
      outcome, error, requirement: this.judgingRequirement(state), output: candidate ?? state.output,
      evidence: [...new Set(state.tasks.flatMap(task => task.evidenceIds))].flatMap(id => state.receipts[id] === undefined ? [] : [`[${id}] ${state.receipts[id]}`]),
      score, policy: 'task-items-v2', stage, items, passedItems, totalItems: state.tasks.length, reviewer,
      assessedTaskIds, currentTaskId: items.find(item => !item.passed)?.id ?? null, repairAnalysis: state.repairAnalysis,
      ...(progressKey === undefined ? {} : { progressKey }), stalled, ...(arbitration ? { arbitration: true } : {}) }
    const receipt = `[Claude loop ${arbitration ? 'primary-model borderline arbitration' : reviewer === 'primary' ? 'primary-model self review' : reviewer.toUpperCase()+' review'}] ${passedItems}/${items.length} items passed; `
      + `threshold >= ${review.threshold}%; overall ${score === null ? 'not assessed' : `${(score.rate * 100).toFixed(1)}%`}; ${outcome}.\n`
      + items.filter(item => assessedTaskIds.includes(item.id) || item.id === review.currentTaskId).map(item =>
        `${item.id} ${item.title}: ${item.score === null ? item.status : `${(item.score.rate * 100).toFixed(1)}%`}; ${item.reason}`).join('\n')
      + (score !== null && outcome !== 'passed' ? `\nOverall gap: ${gaps[score.gap ?? 'none']}` : '')
      + (error === null ? '' : `\nReview failure: ${error}`)
    agent.session.append('user/message', createUserMessage({ source: { kind: 'laya-completion-review', form: 'notice',
      summary: `${reviewer}: ${passedItems}/${items.length} · ${stage} · ${outcome}`, review },
    content: [{ type: 'text', text: receipt }] }), { surfaceOp: 'append' })
    return review
  }
  /**
   * Run the plan-declared deterministic checks before scoring. A failure marks the item
   * for repair without consuming an assessment; infrastructure problems throw instead.
   * @returns check output lines for the reviewer, or null when a check failed.
   */
  /** Shell/approval-backed runner; direct execution remains only when the composition has no shell service. */
  private checkRunner(agent: Agent): CheckRunner {
    const shell = this.ctx.get('shell')
    if (shell === undefined) return directCheckRunner
    const approval = this.ctx.get('approval')
    const jobId = this.ctx.longTasks.state(agent.session).jobId ?? ''
    let cached = this.approvedChecks.get(agent)
    if (cached?.jobId !== jobId) { cached = { jobId, commands: new Set() }; this.approvedChecks.set(agent, cached) }
    const approved = cached.commands
    return async (command, cwd, signal) => {
      if (approval === undefined) return { command, exitCode: null, output: '[check denied: approval service unavailable]', timedOut: false, denied: 'unavailable' }
      const policy = approval.overrideOf(agent.session) ?? approval.config?.policy ?? 'ask'
      const sandboxMode = this.ctx.get('sandboxPolicy')?.resolve({ session: agent.session }).mode
      const plan = checkApprovalPlan(sandboxMode, policy)
      // A stricter policy takes effect immediately; it does not reuse an earlier confirmation.
      if (plan === 'denied') return { command, exitCode: null, output: '[check denied: approval policy is never outside danger-full-access]', timedOut: false, denied: 'never' }
      if (plan === 'ask' && !approved.has(command)) {
        const outcome = await approval.request({ agent, toolName: 'bash', reason: `Long-task plan check: ${command}`, signal })
        if (outcome !== 'allowed-once') return { command, exitCode: null, output: `[check denied: ${String(outcome)}]`, timedOut: false, denied: String(outcome) }
        approved.add(command)
      }
      const execution = await shell.execute(shell.resolve({ command, workdir: cwd, timeoutMs: 60000, signal, env: checkEnvironment(), stdoutMaxBytes: 1024 * 1024, onExpiry: 'kill' }))
      const result = await execution.result()
      const raw = (result.stdout?.text ?? '') + (result.stderr?.text ?? '')
      return { command, exitCode: result.exitCode ?? null,
        output: raw.slice(0, CHECK_OUTPUT_LIMIT) + (raw.length > CHECK_OUTPUT_LIMIT ? '\n[output truncated]' : ''), timedOut: result.timedOut }
    }
  }
  private async runItemChecks(agent: Agent, item: LayaTaskAssessment, signal: AbortSignal): Promise<string[] | null> {
    const commands = item.checks ?? []
    if (commands.length === 0) return []
    const cwd = agent.session.header.cwd
    if (!cwd) throw new Error('任务缺少工作目录，无法运行 plan.md 声明的确定性检查。')
    const results = await runChecks(cwd, commands, signal, this.checkRunner(agent))
    const label = (result: { command: string; exitCode: number | null; timedOut: boolean; denied?: string }) => result.denied !== undefined ? `denied (${result.denied})` : `exit ${result.exitCode ?? (result.timedOut ? 'timeout' : 'signal')}`
    const lines = results.map(result => `[check] ${result.command} → ${label(result)}\n${result.output}`)
    const denied = results.filter(result => result.denied !== undefined)
    if (denied.length > 0) throw new Error('Plan checks cannot run under the current approval policy ('
      + denied.map(result => `${result.command}: ${label(result)}`).join('; ')
      + '). Switch this session to a preset that allows approval, such as sandbox-auto, or to danger-full-access, then resubmit ' + item.id + '.')
    const failed = results.filter(result => result.exitCode !== 0)
    if (failed.length === 0) return lines
    const state = this.state(agent), items = displayedItems(state, state.threshold)
    const index = items.findIndex(value => value.id === item.id)
    const reason = 'Deterministic check failed: ' + failed.map(result => `${result.command} (${label(result)})`).join('; ') + '. Repair the deliverable and resubmit.'
    if (index >= 0) {
      items[index] = { ...items[index]!, passed: false, reason }
      this.ctx.longTasks.verdict(agent, false)
      this.record(agent, 'tasks', items, null, 'repair', [item.id], reason)
    }
    return null
  }
  /** Receipts recorded after the cited ones, so later failures cannot hide behind an early pass. */
  private autoReceipts(state: ReviewState, cited: readonly string[]): string[] {
    const ids = Object.keys(state.receipts).sort((a, b) => Number(a) - Number(b))
    const used = new Set(cited), newest = Math.max(0, ...cited.map(Number))
    return ids.filter(id => !used.has(id) && (Number(id) > newest || ids.indexOf(id) >= ids.length - 3)).slice(-6)
      .map(id => `[receipt ${id} · recent, not cited] ${state.receipts[id] ?? ''}`)
  }
  /** Whether host-collected code evidence may reach the selected reviewer. */
  private codeAllowed(agent: Agent): boolean {
    const reviewer = this.ctx.longTasks.state(agent.session).reviewer
    return reviewer?.backend !== 'jev' || reviewer.codeEvidence === true
  }
  /** Cited receipts plus host-added recent receipts, check output and bounded deliverable evidence. */
  private async itemEvidence(agent: Agent, state: ReviewState, item: LayaTaskAssessment, checkEvidence: readonly string[], signal: AbortSignal): Promise<string[]> {
    if (item.taskType === 'opinion') return []
    const cited = item.evidenceIds.map(id => state.receipts[id] ?? '[unavailable]')
    const code = this.codeAllowed(agent) && (item.affectedPaths?.length ?? 0) > 0
      ? await codeEvidence(agent.session.header.cwd ?? '', item.affectedPaths ?? [], signal) : ''
    const checks = this.codeAllowed(agent) ? checkEvidence
      : checkEvidence.map(line => line.split('\n')[0] + '\n[check output withheld by code-evidence policy]')
    // Keep the cited execution results visible even when a large source excerpt fills the byte budget.
    return ['Self-reported completion is not independent evidence.', ...checks, ...cited.map(boundedReceipt),
      ...(code === '' ? [] : ['[Host-collected deliverable evidence]\n' + code]),
      ...this.autoReceipts(state, item.evidenceIds)]
  }
  /** Overall evidence: per-item summaries, uncited recent receipts and bounded deliverable evidence. */
  private async overallEvidence(agent: Agent, state: ReviewState, items: readonly LayaTaskAssessment[], signal: AbortSignal): Promise<string[]> {
    const cited = [...new Set(items.flatMap(item => item.evidenceIds))]
    const paths = [...new Set(items.flatMap(item => item.affectedPaths ?? []))]
    const code = this.codeAllowed(agent) && paths.length > 0
      ? await codeEvidence(agent.session.header.cwd ?? '', paths, signal) : ''
    const overview = items.map(item => `${item.id} ${item.title} [receipts: ${item.evidenceIds.join(', ')}]`).join('\n')
    return ['[Items submitted for overall review]\n' + overview,
      ...items.map(item => `${item.id} ${item.title}: ${item.requirement}\nDelivered: ${item.result}\n`
      + item.evidenceIds.map(id => `[receipt ${id}] ${state.receipts[id] ?? '[unavailable]'}`).join('\n')),
      ...this.autoReceipts(state, cited), ...(code === '' ? [] : ['[Host-collected deliverable evidence]\n' + code])]
  }
  private async assessItem(agent: Agent, id: string, signal: AbortSignal): Promise<void> {
    await this.ctx.longTasks.before(agent,signal)
    // Scoring must see the current bytes even when this turn was already verified at its first step.
    await this.ctx.longTasks.verifyChanges(agent,signal)
    this.ctx.longTasks.assertUnchanged(agent)
    const issue = await this.checkPlan(agent, signal)
    if (issue !== null) throw this.blocked(issue)
    const state = this.state(agent), items = displayedItems(state, state.threshold)
    const index = items.findIndex(item => item.id === id)
    const item = items[index]
    if (item === undefined || item.status !== 'completed' || item.passed) return
    const failed = state.reviews.filter(review => review.turn === state.turn && review.outcome === 'error'
      && review.requirement === this.judgingRequirement(state) && review.items?.some(value => value.id === id
        && value.fingerprint === item.fingerprint)).at(-1)
    if (failed !== undefined) throw this.blocked(failed.error ?? 'This unchanged assessment already failed; resolve the error before retrying.')
    signal.throwIfAborted()
    try {
      if (state.requirementIncomplete || state.requiresContextInterpretation && state.contextRequirement.trim() === '') {
        throw new Error('The original requirement is incomplete or its attached context has no explicit interpretation.')
      }
      const evaluator = this.ctx.longTasks
      agent.session.append('user/message', createUserMessage({ source: { kind: 'laya-assessment-start', form: 'notice',
        summary: `${this.ctx.longTasks.state(agent.session).reviewer?.backend??'laya'}: assessing ${id}`, turn: state.turn }, content: [{ type: 'text', text: `[Independent review] Assessing only ${id}: ${item.requirement}` }] }), { surfaceOp: 'append' })
      const prepared=await this.ctx.longTasks.prepare(agent,item,signal)
      const checkEvidence=await this.runItemChecks(agent,item,signal)
      if(checkEvidence===null)return
      this.ctx.longTasks.attempt(agent,hash({id,requirement:item.requirement,files:prepared.files,...item.taskType==='opinion'?{content:item.result}:{},receipts:item.evidenceIds.map(id=>state.receipts[id]??'')}))
      const score = await evaluator.evaluate(agent, { taskType:item.taskType, requirement: item.requirement, output: item.result,
        evidence: await this.itemEvidence(agent,state,item,checkEvidence,signal),
        critical: item.critical === true }, AbortSignal.any([signal, AbortSignal.timeout(this.config.layaReviewTimeoutMs.get())]))
      signal.throwIfAborted()
      const changed = await this.checkPlan(agent, signal)
      const latest = this.state(agent), submitted = latest.tasks.find(task => task.id === id)
      if (changed !== null || this.state(agent).plan?.hash !== state.plan?.hash
        || latest.turn !== state.turn || submitted === undefined || fingerprint(submitted, latest.receipts) !== item.fingerprint) {
        throw new Error(changed ?? 'The plan or submitted result changed during assessment; resubmit the current task.')
      }
      const passed = passes(score, state.threshold, item.critical === true)
      const weakDimension = !passed && score.rate * 100 >= state.threshold
        && (item.critical !== true || score.criticalSatisfied === true)
      if(passed)await this.ctx.longTasks.accept(agent,prepared,score.rate,signal)
      this.ctx.longTasks.verdict(agent,passed)
      items[index] = { ...item, checksHash: digest(item.checks ?? []), score, passed, reused: false,
        reason: passed ? 'Approved against this item and cited receipts.' : weakDimension
          ? `A rubric dimension (coverage, constraints or evidence) is below the ${DIMENSION_FLOOR * 100}% floor. Repair that dimension and resubmit this item.`
          : item.critical === true && score.criticalSatisfied !== true
          ? 'A mandatory acceptance criterion is not substantiated. Repair it and resubmit this item.' : gaps[score.gap ?? 'none'] }
      this.record(agent, 'tasks', items, null, 'progress', [id])
    } catch (error) {
      signal.throwIfAborted()
      if(this.state(agent).jobId!==state.jobId)throw this.blocked('任务实例已改变，旧评审结果未发布。')
      if(error instanceof Error && error.name==='NoEffectiveProgress')throw error
      const message = `Task ${id}: ${error instanceof Error ? error.message : String(error)}`
      this.record(agent, 'tasks', items, null, 'error', [id], message)
      this.ctx.longTasks.pause(agent,message)
      throw this.blocked(message)
    }
  }
  private selfAssess(agent: Agent, self: z.infer<typeof selfReviewSchema>): void {
    const state = this.state(agent), items = displayedItems(state, state.threshold)
    const current = items.find(item => !item.passed)
    const score: LayaCompletionScore = { rate: self.rate / 100, dimensions: [], confidence: null, model: null,
      device: null, elapsedMs: 0, json: JSON.stringify(self), criticalSatisfied: self.criticalSatisfied === true,
      gap: self.rate >= state.threshold ? 'none' : 'partial' }
    if (self.stage === 'tasks') {
      if (current === undefined || self.taskId !== current.id || current.status !== 'completed') throw new Error('Self-review the completed current task only.')
      const passed = passes(score, state.threshold, current.critical)
      this.ctx.longTasks.verdict(agent,passed)
      const updated = items.map(item => item.id === current.id ? { ...item, score, passed, reason: self.reason, reused: false } : item)
      this.record(agent, 'tasks', updated, null, 'progress', [current.id])
    } else {
      if (current !== undefined || items.length === 0 || state.overallRepair) throw new Error('Approve each item and resolve overall repair before overall self review.')
      if (self.candidate === undefined) throw new Error('Overall self review requires the actual final candidate.')
      if (state.requirementIncomplete) throw new Error('The original requirement is incomplete.')
      const passed = passes(score, state.threshold, true)
      this.ctx.longTasks.verdict(agent,passed)
      agent.session.append('user/message', this.planMessage(state, state.tasks, { repairAnalysis: self.reason }), { surfaceOp: 'append' })
      this.record(agent, 'overall', items, score, passed ? 'passed' : 'repair', [], null, self.candidate,
        digest({ items: items.map(item => item.fingerprint), candidate: self.candidate }))
    }
  }
  /** Candidate/evidence key shared by the borderline record and its one-shot arbitration. */
  private arbitrationKey(state: ReviewState): string {
    return digest({ stage: 'overall', items: displayedItems(state, state.threshold).map(item => item.fingerprint), candidate: state.output })
  }
  /** The current turn's borderable candidate that has not been arbitrated yet. */
  private pendingArbitration(state: ReviewState): Borderline | null {
    if (state.reviewMode !== 'laya' || state.borderline === null) return null
    return canArbitrate({ borderline: state.borderline, turn: state.turn,
      fingerprint: this.arbitrationKey(state), arbitrated: state.arbitrated }) ? state.borderline : null
  }
  /**
   * One primary-model qualitative review of a borderline overall candidate. It never
   * replaces the independent threshold: the rate must still reach the threshold and
   * every mandatory criterion must be explicitly confirmed; otherwise the candidate
   * is recorded as a failure and returns to the normal repair path.
   */
  private async arbitrate(agent: Agent, state: ReviewState, self: z.infer<typeof selfReviewSchema>, signal: AbortSignal): Promise<void> {
    const borderline = this.pendingArbitration(state)
    if (borderline === null) throw new Error('There is no pending borderline assessment for this candidate; repair the gap through overallRepair instead.')
    if (self.stage !== 'overall') throw new Error('Arbitration applies only to the overall final candidate.')
    if (self.arbitration !== true) throw new Error('Set arbitration:true to submit a primary-model borderline arbitration.')
    if (self.candidate === undefined || self.candidate !== state.output) throw new Error('The arbitration candidate must match the current final answer exactly.')
    const reason = self.reason.trim()
    if (reason === '' || reason.length > 1000) throw new Error('Arbitration requires a specific reason of at most 1000 characters.')
    const items = displayedItems(state, state.threshold)
    if (items.some(item => !item.passed)) throw new Error('All task items must pass before the overall candidate can be arbitrated.')
    const passed = arbitrationPassed({ rate: self.rate, threshold: state.threshold, criticalSatisfied: self.criticalSatisfied })
    const score: LayaCompletionScore = { rate: self.rate / 100, dimensions: [], confidence: null, model: 'primary', device: null,
      elapsedMs: 0, json: JSON.stringify({ arbitration: true, rate: self.rate, criticalSatisfied: self.criticalSatisfied === true, reason }),
      gap: passed ? 'none' : 'partial', criticalSatisfied: self.criticalSatisfied === true }
    if (passed) {
      // Accepted bytes are re-hashed before any overall pass, including an arbitration.
      await this.ctx.longTasks.verifyChanges(agent, signal)
      this.ctx.longTasks.assertUnchanged(agent)
      this.record(agent, 'overall', items, score, 'passed', [], null, self.candidate, borderline.fingerprint, false, true)
      this.ctx.longTasks.completed(agent)
      return
    }
    this.ctx.longTasks.verdict(agent, false)
    this.continueTask(agent, 'overall', items, score,
      `Primary-model arbitration did not confirm completion: ${self.rate.toFixed(1)}% against the ${state.threshold}% threshold`
      + `${self.criticalSatisfied === true ? '' : ' with mandatory criteria unconfirmed'}. `
      + 'Treat this candidate as failed for this evidence set and repair the actual gap; each candidate/evidence set can be arbitrated only once.',
      null, true)
  }
  private continueTask(agent: Agent, stage: 'tasks' | 'overall', items: LayaTaskAssessment[], score: LayaCompletionScore | null,
    message: string, error: string | null = null, arbitration = false): boolean {
    const state = this.state(agent), key = digest({ stage, items: items.map(item => item.fingerprint),
      ...(stage === 'overall' ? { candidate: state.output } : {}) })
    const limit = this.config.layaReviewMaxRepairs.get(), stallLimit = this.config.layaReviewStallRounds.get()
    const stalls = key === state.lastRepairKey ? state.stalls + 1 : 0
    const stalled = stallLimit > 0 && stalls >= stallLimit
    const failureCandidate = score !== null || error !== null || state.overallRepair
      || items.some(item => !item.passed && item.score !== null)
    const blocked = stalled || failureCandidate && limit > 0 && state.repairs >= limit
    const failure = stalled ? 'Repair stalled: the same submitted work and evidence were repeated without progress.'
      : blocked ? 'The configured repair limit was reached.' : error
    this.record(agent, stage, items, score, blocked ? 'blocked' : failureCandidate ? 'repair' : 'progress', [], failure, undefined, key, stalled, arbitration)
    if (blocked) throw this.blocked(failure ?? 'Completion review was blocked.')
    agent.steer(createUserMessage({ source: { kind: 'claude-loop-alignment' }, content: [{ type: 'text', text:
      `[Claude loop next action] ${message}\n`
      + 'Preserve the original human requirement. Read loop_tasks for the current item and recent evidence; use view=full after context loss to recover all retained requirements, tasks, scores and receipts. Preserve unrelated approved work. '
      + 'Explain specific gaps before repair; do not invent verification or exceed user authorization.' }] }))
    return true
  }
  /**
   * Review the final candidate only after every task item is approved; direct incomplete work back to its current item.
   * @param agent - primary task owner.
   * @param turn - durable turn number.
   * @param signal - execution cancellation.
   * @returns whether continuation requires a fresh tool budget.
   */
  private readonly remindedFeedback=new WeakMap<Agent,string>()
  async assess(agent: Agent, turn: number, signal: AbortSignal): Promise<boolean> {
    if(agent.session.header.origin!=='subagent' && !agent.session.header.delegationDepth && this.ctx.longTasks.state(agent.session).mode==='long'){
      const {feedback,discussing,revisionPending}=this.state(agent)
      if(feedback){
        if(this.remindedFeedback.get(agent)===feedback.id)throw this.blocked('模型尚未判定这条反馈，原任务及验收记录已保留。')
        this.remindedFeedback.set(agent,feedback.id)
        agent.steer(createUserMessage({source:{kind:'laya-task-protocol',form:'notice',summary:'Decide the pending feedback'},
          content:[{type:'text',text:'Before finishing, submit the decision via loop_tasks.feedback for '+feedback.id+'.'}]}))
        return true
      }
      if(discussing)return false
      if(revisionPending && this.primary(agent)) {
        const state=this.state(agent)
        if(state.stalls>=PROTOCOL_ROUND_LIMIT)throw this.blocked('用户的修改尚未写入当前任务计划。')
        return this.continueTask(agent,'tasks',displayedItems(state,state.threshold),null,'Apply the requested revision to the current plan before execution or acceptance.')
      }
    }
    if (!this.primary(agent)) return false
    signal.throwIfAborted()
    await this.ctx.longTasks.before(agent,signal)
    // Scoring must see the current bytes even when this turn was already verified at its first step.
    await this.ctx.longTasks.verifyChanges(agent,signal)
    let state = this.reconcile(agent)
    if (state.turn !== turn) throw this.blocked('Task state does not match this turn.')
    if (state.taskKind === 'non_coding' && state.reviewMode === 'skip'){this.ctx.longTasks.completed(agent);return false}
    if (state.exception?.kind === 'blocked') throw this.blocked(`Task ${state.exception.taskId}: ${state.exception.summary}`)
    const changes = this.ctx.longTasks.unresolvedChanges(agent)
    if (changes.length > 0) {
      return this.continueTask(agent, 'tasks', displayedItems(state, state.threshold), null,
        'Inspect these changed accepted deliverables and submit revalidateTaskIds and repairAnalysis in a separate loop_tasks call before further acceptance: ' + JSON.stringify(changes))
    }
    const planIssue = state.reviewMode==='laya'?await this.checkPlan(agent, signal):null
    state = this.state(agent)
    if (planIssue !== null) {
      if (state.stalls >= PROTOCOL_ROUND_LIMIT) throw this.blocked(planIssue)
      return this.continueTask(agent, 'tasks', displayedItems(state, state.threshold), null,
        `${planIssue} Read loop_tasks for planTemplate and the required exception rules. Fix and import the file before continuing.`)
    }
    const failure = state.reviews.filter(review => review.turn === turn && review.outcome === 'error'
      && review.requirement === this.judgingRequirement(state)).at(-1)
    if (failure?.stage === 'overall' && failure.output === state.output) throw this.blocked(failure.error ?? 'Overall assessment failed.')
    let items = displayedItems(state, state.threshold)
    if (state.taskKind === null || items.length === 0) {
      if (state.stalls >= PROTOCOL_ROUND_LIMIT) throw this.blocked('The model did not declare a route and coding plan through loop_tasks.')
      return this.continueTask(agent, 'tasks', items, null, 'Declare coding/non_coding with loop_tasks. Code tasks need a complete ordered plan; non-code answers need no Laya review.')
    }
    if (state.overallRepair) return this.continueTask(agent, 'overall', items, null,
      'Map the failed overall judgment to affected task IDs or missing tasks using overallRepair. Repair and individually reapprove them before resubmitting.')
    let current = items.find(item => !item.passed)
    // A recorded verdict needs a repaired submission. Stopping to report a gap is not another submission.
    if (current?.status === 'completed' && current.score === null && state.reviewMode === 'laya') {
      await this.assessItem(agent, current.id, signal)
      state = this.state(agent); items = displayedItems(state, state.threshold)
      current = items.find(item => !item.passed)
    }
    if (current !== undefined) return this.continueTask(agent, 'tasks', items, null,
      `Continue current task ${current.id}: ${current.requirement}. Gap: ${current.reason}. `
      + (state.reviewMode === 'self' ? 'Submit an explicit item selfReview after delivery.' : 'Repair and resubmit this item; other approved items keep their scores.'))
    if (state.output.trim() === '' || state.outputIncomplete) return this.continueTask(agent, 'overall', items, null,
      'Provide a complete concise final delivery candidate for overall assessment.')
    if (state.reviewMode === 'self') {
      const overall = state.reviews.filter(review => review.turn === turn && review.stage === 'overall' && review.reviewer === 'primary').at(-1)
      if (overall?.outcome === 'passed' && overall.output.trim() === state.output.trim()){this.ctx.longTasks.completed(agent);return false}
      return this.continueTask(agent, 'overall', items, null,
        'Submit an overall selfReview against the original request, with criticalSatisfied and candidate matching your final answer exactly. Then output that approved candidate.')
    }
    let score: LayaCompletionScore
    try {
      if (state.requirementIncomplete || state.requiresContextInterpretation && state.contextRequirement.trim() === '') {
        throw new Error('The original requirement is incomplete or its attached context has no explicit interpretation.')
      }
      const evaluator = this.ctx.longTasks
      agent.session.append('user/message', createUserMessage({ source: { kind: 'laya-assessment-start', form: 'notice',
        summary: 'Independent model: overall assessment', turn }, content: [{ type: 'text', text: '[Independent review] All items passed. Assessing the whole original human requirement.' }] }), { surfaceOp: 'append' })
      this.ctx.longTasks.attempt(agent,hash({stage:'overall',items:items.map(x=>x.fingerprint),output:state.output}))
      score = await evaluator.evaluate(agent, {taskType:items.every(item=>item.taskType==='opinion')?'opinion':'execution',requirement: this.judgingRequirement(state), output: state.output, critical: true,
        evidence: items.every(item=>item.taskType==='opinion')?[]:await this.overallEvidence(agent,state,items,signal) },
      AbortSignal.any([signal, AbortSignal.timeout(this.config.layaReviewTimeoutMs.get())]))
    } catch (error) {
      signal.throwIfAborted()
      const message = error instanceof Error ? error.message : String(error)
      if (error instanceof Error && error.name === 'LayaCandidateBudgetExceeded') return this.continueTask(agent, 'overall', items, null,
        'Shorten the final summary while preserving requirements and evidence. Resolve this candidate-budget repair with overallRepair.summaryOnly.', message)
      this.record(agent, 'overall', items, null, 'error', [], message)
      this.ctx.longTasks.pause(agent,message)
      throw this.blocked(message)
    }
    signal.throwIfAborted()
    const changed = await this.checkPlan(agent, signal)
    const latest = this.state(agent), currentItems = displayedItems(latest, state.threshold)
    if (changed !== null || latest.plan?.hash !== state.plan?.hash || latest.turn !== state.turn
      || latest.overallRepair || latest.exception?.kind === 'blocked' || latest.output !== state.output
      || currentItems.length !== items.length || currentItems.some((item, index) => !item.passed || item.fingerprint !== items[index]?.fingerprint)) {
      throw this.blocked(changed ?? 'The accepted plan changed during overall assessment; reapprove affected tasks first.')
    }
    if (passes(score, state.threshold, true)) {
      await this.ctx.longTasks.before(agent,signal)
      // Re-hash accepted deliverables immediately before publishing the pass; the turn-level
      // check may be stale by the time the judge returns.
      await this.ctx.longTasks.verifyChanges(agent,signal)
      this.ctx.longTasks.assertUnchanged(agent)
      this.record(agent, 'overall', items, score, 'passed', [])
      this.ctx.longTasks.completed(agent)
      return false
    }
    // Optional, per-job boundary arbitration: the independent verdict stands in general, but a
    // failed overall rate inside the configured band may be re-examined once by the primary model.
    const job = this.ctx.longTasks.state(agent.session), margin = job.reviewerArbitration ? job.reviewerArbitrationMargin : 0
    const rate = score.rate * 100, boundaryFailure = score.criticalSatisfied !== true || rate < state.threshold
    if (boundaryFailure && inBorderlineBand({ rate, threshold: state.threshold, margin })) {
      this.record(agent, 'overall', items, score, 'borderline', [], null, state.output, this.arbitrationKey(state))
      return this.continueTask(agent, 'overall', items, null,
        `Overall completion ${(score.rate * 100).toFixed(1)}% is inside the ±${margin} point boundary band around the ${state.threshold}% threshold. `
        + 'Before repairing, submit one primary-model arbitration through loop_tasks.selfReview: {stage:"overall", rate (0–100), criticalSatisfied, reason (at most 1000 characters, citing real verified evidence), candidate exactly equal to your final answer, arbitration:true}. '
        + 'It passes only when rate reaches the threshold and every mandatory criterion is confirmed; otherwise the candidate counts as failed and returns to the normal repair path. Each candidate/evidence set can be arbitrated only once.')
    }
    this.ctx.longTasks.verdict(agent,false)
    return this.continueTask(agent, 'overall', items, score,
      `Overall gap: ${gaps[score.gap ?? 'none']}. Analyze the original scope, identify affected task IDs or append missing tasks through overallRepair, then repair and reapprove those items.`)
  }
}
