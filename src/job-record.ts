import {z} from 'zod'
import {signalSchema} from './reviewer-signals.ts'
import {testGuardSummarySchema} from './loop/test-guard.ts'
import {hostFindingSchema} from './loop/host-findings.ts'
import {criterionResultSchema} from './laya/criterion-results.ts'
import {reviewerSelectionSchema} from './reviewer-wire.ts'
import {pluginRecordOf,type SessionEvent} from '@deepseek-ai/dsh-session'
import {decisionBasisSchema,reviewerRoleSchema,signalGatesSchema,signalModeSchema,type JobState,type JobDelta} from './wire.ts'
const fileSchema=z.object({path:z.string(),type:z.enum(['file','directory','symlink']),hash:z.string(),bytes:z.number()})
const acceptanceSchema=z.object({jobId:z.string(),taskId:z.string(),at:z.number(),fingerprint:z.string(),result:z.string(),evidenceIds:z.array(z.string()),score:z.number().nullable(),hostFindings:z.array(hostFindingSchema).optional(),basis:decisionBasisSchema.optional(),concerns:z.array(z.string()).optional(),criterionResults:z.array(criterionResultSchema).optional(),signals:z.array(signalSchema).optional(),testGuard:testGuardSummarySchema.optional(),paths:z.array(z.string()),files:z.array(fileSchema),manifestVersion:z.literal(2).optional()})
const budgetLimitsSchema=z.object({toolCalls:z.number(),minutes:z.number(),modelTokens:z.number(),cost:z.number(),assessments:z.number(),noProgress:z.number()})
const budgetSchema=z.object({limits:budgetLimitsSchema,extra:budgetLimitsSchema.partial(),warned80:z.boolean()})
export const jobSchema=z.object({hostDetectors:signalModeSchema.default('off'),reviewerRole:reviewerRoleSchema.default('gate'),testGuardVersion:z.literal(1).optional(),baselineTree:z.string().nullable().default(null),baselineUntracked:z.record(z.string(),z.string()).default({}),baselineComplete:z.boolean().default(false),behaviorContractVersion:z.literal(1).optional(),evidenceFormat:z.union([z.literal(1),z.literal(2)]).default(1),reviewerSignalExclusions:z.array(z.string()).default([]),signalMode:signalModeSchema.default('off'),signalGates:signalGatesSchema.default({}),testGuard:signalModeSchema.default('off'),baselineCommit:z.string().nullable().default(null),inputPerMillion:z.number().min(0).default(0),outputPerMillion:z.number().min(0).default(0),route:z.enum(['pending','coding','non_coding']).default('coding'),planConfirmed:z.boolean().default(true),planAwaitingConfirmation:z.boolean().default(false),routingReason:z.string().default(''),reviewEnabled:z.boolean().default(true),nonCodingMode:z.enum(['direct','selfCheck','independent']).default('direct'),reviewerArbitration:z.boolean().default(false),reviewerArbitrationMargin:z.number().min(0).max(20).default(5),autoDelegate:z.boolean().default(false),maxDelegates:z.number().min(1).max(8).default(3),inputTurn:z.number().int().nullable().default(null),implementation:z.object({planPath:z.string(),analysisScopeHash:z.string().nullable(),kind:z.enum(['pending','coding','non_coding']).optional(),feedbackId:z.string().optional()}).nullable().default(null),reviewer:reviewerSelectionSchema.nullable().default(null),resolvedReviewerModel:z.string().nullable().default(null),resumeRequested:z.boolean().default(false),mode:z.enum(['ordinary','long']),jobId:z.string().nullable(),cwd:z.string(),phase:z.enum(['idle','active','paused','blocked','done','ended']),reason:z.string(),startedAt:z.number(),elapsedMs:z.number(),activeSince:z.number(),threshold:z.number(),inputTokens:z.number().default(0),outputTokens:z.number().default(0),usageUnknown:z.boolean().default(false),toolCalls:z.number(),assessments:z.number(),noProgress:z.number(),lastProgress:z.string(),acceptances:z.array(acceptanceSchema),changes:z.array(z.object({taskId:z.string(),paths:z.array(z.string()),reason:z.string()})),revalidating:z.array(z.string()),pendingCalls:z.array(z.string()),history:z.array(z.object({jobId:z.string(),phase:z.string(),at:z.number()})),budget:budgetSchema.nullable().default(null)})

const deltaSchema=z.object({v:z.literal(2),delta:z.record(z.string(),z.unknown())})
export interface JobRecord {job?:JobState;delta?:Partial<JobState>}
export function readJobRecord(event:SessionEvent):JobRecord|undefined{
 const r=pluginRecordOf(event);if(r?.type!=='plugin:long-task/state')return
 const delta=deltaSchema.safeParse(r.data)
 if(delta.success)return {delta:delta.data.delta as Partial<JobState>}
 const parsed=jobSchema.safeParse(r.data);return parsed.success?{job:parsed.data}:undefined
}
/** Merge one record into the projection state; a snapshot replaces it. */
export function mergeJobRecord(state:JobState,record:JobRecord):JobState|undefined{
 return record.job??(record.delta?{...state,...record.delta}:undefined)
}
