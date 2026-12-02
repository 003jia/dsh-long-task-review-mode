/** Shared, strict operator contract. Mode changes never originate from model tools. */
import { z } from 'zod'
import type {ReviewSignal} from './reviewer-signals.ts'
import type {TestGuardSummary} from './loop/test-guard.ts'
import {reviewerPatchSchema,reviewerSettingsSchema,type ReviewerView,type ReviewerSelection} from './reviewer-wire.ts'
import type { RemoteResult, TypertRemoteContribution, TypertRemoteNamespace } from '@deepseek-ai/dsh-typert-protocol'
export const PACKAGE='@deepseek-ai/dsh-long-task'
/** Existing Claude Loop controls, independent of long-task acceptance history. */
export const loopSettingsSchema=z.object({
 deferMcpTools:z.boolean(),confirmPlan:z.boolean(),maxToolTurns:z.number().int().min(0).max(100000),
 snipAtRatio:z.number().min(0).max(1),compactAtRatio:z.number().min(0).max(1),
 turnTokenBudget:z.number().int().min(0).max(1000000000),budgetCompletionRatio:z.number().min(0).max(1),
 budgetDiminishingDelta:z.number().int().min(0).max(1000000000),maxTokensRecoveryLimit:z.number().int().min(0).max(1000),
 planAgentModel:z.string().trim().max(200).nullable(),scope:z.enum(['all','long']),
 disciplineMode:z.enum(['off','observe','advisory','guard']),disciplineScope:z.enum(['all','ordinary']),
 disciplineReadMemory:z.boolean(),disciplineReplyStats:z.boolean(),
 disciplineCallLimit:z.number().int().min(0).max(10000),disciplineTurnTokens:z.number().int().min(0).max(1000000000),
 disciplineMinRounds:z.number().int().min(1).max(100),disciplineContextWarn:z.number().int().min(0).max(10000000),
 disciplineReviewAt:z.number().int().min(0).max(100000),disciplineSessionStop:z.number().int().min(0).max(100000),
 disciplineStopAfter:z.number().int().min(0).max(20),
 disciplineStickyEnabled:z.boolean(),disciplineStickyTtlMinutes:z.number().int().min(1).max(240),
 layaReviewMaxRepairs:z.number().int().min(0).max(10),layaReviewTimeoutMs:z.number().int().min(1000).max(3600000),
 layaReviewStallRounds:z.number().int().min(0).max(100),
}).strict()
export type LoopSettings=z.infer<typeof loopSettingsSchema>
import type {DecisionBasis, ReviewerRole} from './loop/decision.ts'
export const reviewerRoleSchema=z.enum(['gate','advisory'])
export const decisionBasisSchema=z.enum(['deterministic','model','self'])
export const signalModeSchema=z.enum(['off','observe','gate'])
export type SignalMode=z.infer<typeof signalModeSchema>
export const signalGatesSchema=z.record(z.string().min(1).max(40),z.number().min(0).max(1))
export const requestSchema=z.discriminatedUnion('op',[
  z.object({op:z.literal('status'),sessionId:z.string().min(1).max(200)}).strict(),
  z.object({op:z.literal('resumeTurn'),sessionId:z.string().min(1).max(200),jobId:z.string().min(1).max(200)}).strict(),
  z.object({op:z.enum(['long','ordinary','pause','resume','end','new','acknowledge']),sessionId:z.string().min(1).max(200)}).strict(),
  z.object({op:z.literal('settings')}).strict(),
  z.object({op:z.literal('saveReviewPolicy'),reviewerRole:reviewerRoleSchema.optional(),enabled:z.boolean().optional(),reviewerSignals:signalModeSchema.optional(),reviewerSignalGates:signalGatesSchema.optional(),testGuard:signalModeSchema.optional(),nonCodingMode:z.enum(['direct','selfCheck','independent']).optional(),confirmPlan:z.boolean().optional(),reviewerArbitration:z.boolean().optional(),reviewerArbitrationMargin:z.number().min(0).max(20).optional(),autoDelegate:z.boolean().optional(),maxDelegates:z.number().int().min(1).max(8).optional()}).strict(),
  z.object({op:z.literal('supplement'),sessionId:z.string(),text:z.string().trim().min(1).max(4000)}).strict(),
  z.object({op:z.literal('setSticky'),sessionId:z.string().min(1).max(200),current:z.string().max(240).optional(),next:z.string().max(240).optional(),blocked:z.string().max(240).optional()}).strict(),
  z.object({op:z.literal('clearSticky'),sessionId:z.string().min(1).max(200)}).strict(),
  z.object({op:z.literal('saveReviewer'),reviewer:reviewerSettingsSchema,apiKey:z.string().trim().min(1).max(4096).optional()}).strict(),
  z.object({op:z.literal('patchReviewer'),reviewer:reviewerPatchSchema,apiKey:z.string().trim().min(1).max(4096).optional()}).strict(),
  z.object({op:z.literal('testReviewer'),backend:z.enum(['laya','jev','subagent'])}).strict(),
  z.object({op:z.literal('cancelReviewerTest')}).strict(),
  z.object({op:z.literal('saveLoop'),loop:loopSettingsSchema.partial()}).strict(),
  z.object({op:z.literal('extend'),sessionId:z.string().min(1).max(200),toolCalls:z.number().int().min(0).max(100000).optional(),minutes:z.number().min(0).max(10080).optional(),modelTokens:z.number().min(0).max(1000000000).optional(),cost:z.number().min(0).max(1000000).optional(),assessments:z.number().int().min(0).max(10000).optional()}).strict(),
  z.object({op:z.literal('save'),maxModelTokens:z.number().min(1000).max(1000000000).optional(),maxCost:z.number().min(0).max(1000000).optional(),inputPerMillion:z.number().min(0).max(1000000).optional(),outputPerMillion:z.number().min(0).max(1000000).optional(),threshold:z.number().min(0).max(100).optional(),noProgressLimit:z.number().int().min(1).max(20).optional(),maxToolCalls:z.number().int().min(1).max(100000).optional(),maxAssessments:z.number().int().min(1).max(10000).optional(),maxMinutes:z.number().min(1).max(10080).optional(),nonCodingMode:z.enum(['direct','selfCheck','independent']).optional()}).strict(),
])
export type Request=z.infer<typeof requestSchema>
export interface FileRecord {path:string;type:'file'|'directory'|'symlink';hash:string;bytes:number}
export interface Acceptance {hostFindings?:import('./loop/host-findings.ts').HostFinding[]|undefined;basis?:DecisionBasis|undefined;concerns?:string[]|undefined;criterionResults?:import('./laya/criterion-results.ts').CriterionResult[] | undefined;signals?:ReviewSignal[] | undefined;testGuard?:TestGuardSummary | undefined;jobId:string;taskId:string;at:number;fingerprint:string;result:string;evidenceIds:string[];score:number|null;paths:string[];files:FileRecord[];manifestVersion?:2}
/** Budget ceilings captured when a job starts; later global setting changes do not move them. */
export interface BudgetLimits{toolCalls:number;minutes:number;modelTokens:number;cost:number;assessments:number;noProgress:number}
/** Per-job budget: creation snapshot plus operator extensions. Null means a legacy job that follows live settings. */
export interface JobBudget{limits:BudgetLimits;extra:Partial<BudgetLimits>;warned80:boolean}
export interface JobState {hostDetectors:SignalMode;reviewerRole:ReviewerRole;testGuardVersion?:1|undefined;baselineTree:string|null;baselineUntracked:Record<string,string>;baselineComplete:boolean;behaviorContractVersion?:1|undefined;evidenceFormat:1|2;reviewerSignalExclusions:string[];signalMode:SignalMode;signalGates:Record<string,number>;testGuard:SignalMode;baselineCommit:string|null;inputPerMillion:number;outputPerMillion:number;route:'pending'|'coding'|'non_coding';planConfirmed:boolean;planAwaitingConfirmation:boolean;routingReason:string;reviewEnabled:boolean;nonCodingMode:'direct'|'selfCheck'|'independent';reviewerArbitration:boolean;reviewerArbitrationMargin:number;autoDelegate:boolean;maxDelegates:number;inputTurn:number|null;implementation:{planPath:string;analysisScopeHash:string|null;kind?:'pending'|'coding'|'non_coding';feedbackId?:string}|null;reviewer:ReviewerSelection|null;resolvedReviewerModel:string|null;resumeRequested:boolean;mode:'ordinary'|'long';jobId:string|null;cwd:string;phase:'idle'|'active'|'paused'|'blocked'|'done'|'ended';reason:string;startedAt:number;elapsedMs:number;activeSince:number;threshold:number;inputTokens:number;outputTokens:number;usageUnknown:boolean;toolCalls:number;assessments:number;noProgress:number;lastProgress:string;acceptances:Acceptance[];changes:{taskId:string;paths:string[];reason:string}[];revalidating:string[];pendingCalls:string[];history:{jobId:string;phase:string;at:number}[];budget:JobBudget|null}
/** Incremental job-record envelope; a plain JobState remains a full snapshot. */
export interface JobDelta {v:2;delta:Partial<JobState>}
export interface Snapshot {reviewer:ReviewerView;loop:LoopSettings;job:JobState|null;laya:{phase:string;error:string|null};settings:{reviewerRole:ReviewerRole;reviewerSignals:SignalMode;reviewerSignalGates:Record<string,number>;testGuard:SignalMode;independentReview:boolean;confirmPlan:boolean;nonCodingMode:'direct'|'selfCheck'|'independent';reviewerArbitration:boolean;reviewerArbitrationMargin:number;autoDelegate:boolean;maxDelegates:number;maxModelTokens:number;maxCost:number;inputPerMillion:number;outputPerMillion:number;threshold:number;noProgressLimit:number;maxToolCalls:number;maxAssessments:number;maxMinutes:number};planPath:string|null;currentTaskId:string|null;tasks:{id:string;title:string;passed:boolean}[]}
export const remoteContribution:TypertRemoteContribution={package:PACKAGE,descriptors:[{
 id:`${PACKAGE}#longTasks/request`,service:'longTasks',namespace:'longTasks',method:'request',invocation:{kind:'direct'},
 parameters:[{name:'request',wire:'request',source:'json',codec:{mode:'strict',typeSymbol:`${PACKAGE}#Request`,create:()=>requestSchema}}],result:{mode:'src-json'},
}]}
declare module '@deepseek-ai/dsh-typert-protocol' {
 interface TypertRemoteMap {'longTasks/request':(request:Request)=>Promise<RemoteResult<Snapshot>>}
 interface TypertRemoteNamespaceMap {longTasks:TypertRemoteNamespace<'longTasks'>}
}
