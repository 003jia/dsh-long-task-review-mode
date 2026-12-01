/** Pure subagent-reviewer protocol: the requested JSON shape, tolerant parsing and the read-only prompt. */
import {z} from 'zod'
import type {LayaCompletionRequest} from './laya/types.ts'

const scalar=z.number().min(0).max(1)
/** The one JSON object a reviewer subagent must return; unknown fields are discarded. */
export const subagentVerdictSchema=z.object({rate:scalar,
 dimensions:z.object({coverage:scalar,constraints:scalar,evidence:scalar}),
 confidence:scalar.nullable(),
 gap:z.enum(['missing','partial','evidence','constraints','defect','none']),
 criticalSatisfied:z.boolean(),
 reason:z.string().max(2000),
})
export type SubagentVerdict=z.infer<typeof subagentVerdictSchema>

/** Read the verdict from model text, tolerating a Markdown fence or surrounding prose. */
export function parseSubagentVerdict(text:string):SubagentVerdict{
 const trimmed=text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim()
 let raw=trimmed
 if(!raw.startsWith('{')){const start=trimmed.indexOf('{'),end=trimmed.lastIndexOf('}');if(start>=0&&end>start)raw=trimmed.slice(start,end+1)}
 let value:unknown
 try{value=JSON.parse(raw)}catch{throw new Error('子智能体评审返回的内容不是有效 JSON；未记录通过。')}
 const parsed=subagentVerdictSchema.safeParse(value)
 if(!parsed.success)throw new Error('子智能体评审的 JSON 缺少 0–1 评分、三个维度、gap 或必选条件；未记录通过。')
 return parsed.data
}

/** Read-only review prompt; the child must verify evidence itself and may not change files. */
export function subagentReviewPrompt(request:LayaCompletionRequest):string{
 const evidence=request.evidence.length===0?'(no execution evidence supplied)':request.evidence.map((entry,index)=>`--- evidence ${index+1} ---\n${entry}`).join('\n\n')
 return [
  'You are an independent completion reviewer for a long-running task. Judge whether the candidate actually satisfies the original requirement, using the recorded evidence and the real files in the working directory.',
  '',
  'READ-ONLY: you may use read, glob, grep, ls and read_image to verify cited files and evidence. You MUST NOT create, modify, delete, move or copy any file, and MUST NOT run commands that change system state. Self-reported completion is not evidence; verify it yourself.',
  '',
  `Task type: ${request.taskType??'execution'}`,
  `Mandatory criteria must be explicitly confirmed: ${request.critical===true?'yes':'no'}`,
  '',
  '=== Original requirement ===',
  request.requirement,
  '',
  '=== Candidate completion ===',
  request.output,
  '',
  '=== Execution evidence ===',
  evidence,
  '',
  'Scoring guidance: rate is overall completion (0–1). Dimensions cover requirement coverage, user/plan constraints and evidence sufficiency. confidence is 0–1 or null. gap names the dominant remaining problem. criticalSatisfied must be true only when you verified every mandatory criterion; a percentage alone cannot confirm it.',
  '',
  'Output exactly one JSON object and nothing else (no prose outside the object, no extra fields). gap must be exactly one of missing, partial, evidence, constraints, defect, none:',
  '{"rate":0.0,"dimensions":{"coverage":0.0,"constraints":0.0,"evidence":0.0},"confidence":null,"gap":"evidence","criticalSatisfied":false,"reason":"<=300 characters"}',
 ].join('\n')
}
