/** Per-clause diagnostics share the original completion input and do not participate in its score. */
import { z } from 'zod'
import type { PackedCompletionState } from './budget.ts'

const statusSchema = z.enum(['satisfied', 'unmet', 'insufficient'])
export const criterionReasonSchema = z.enum(['unbound_evidence', 'incomplete_evidence', 'unanswered', 'question_budget', 'low_confidence'])
export type CriterionReason = z.infer<typeof criterionReasonSchema>
export const criterionResultSchema = z.object({
  requirement: z.string().min(1), status: statusSchema, source: z.enum(['laya', 'host']).optional(),
  reason: criterionReasonSchema.optional(),
  checks: z.array(z.object({file: z.string().min(1), tests: z.array(z.string().min(1))})).optional(),
})
export type CriterionResult = z.infer<typeof criterionResultSchema>
export const COMPLETION_HEAD_TOKENS = 512
const maxModelQuestions = 32
const choices = {
  unmet: 'A recorded result directly contradicts a required behavior.',
  insufficient: 'Evidence is missing, covers only part, or only repeats a claim.',
  satisfied: 'Recorded results directly establish the entire requirement.',
}
type ClauseQuestion = { type: 'choice'; instructions: string; criteria: typeof choices }
interface Clause { id: string; requirement: string }
export interface CriterionQuestions { entries: Clause[]; questions: Record<string, ClauseQuestion> }

// The deployed tokenizer caps each rendered choice at 48 tokens and inserts one option marker.
// A UTF-8 byte budget is conservative for its byte tokenizer, including mixed scripts and emoji.
const optionBudget = 3 * (48 + 1)

/**
 * Keep whole original clauses in the per-question head. Every unasked clause keeps an entry and
 * produces an explicit insufficient result. The shared packed state is never rewritten.
 */
export function planCriterionQuestions(criteria: readonly string[] | undefined, maxResponseCharacters = Infinity): CriterionQuestions {
  const entries: Clause[] = [], questions: Record<string, ClauseQuestion> = {}
  const seen = new Set<string>()
  // Leave room on deployments with a tight preview limit for the existing six formatted answers.
  const limit = Math.min(maxModelQuestions, Math.max(0, Math.floor((maxResponseCharacters - 8192) / 1024)))
  let asked = 0
  for (const text of criteria ?? []) {
    const requirement = typeof text === 'string' ? text.trim() : ''
    if (!requirement || seen.has(requirement)) continue
    seen.add(requirement)
    const id = 'criterion_' + (entries.length + 1)
    entries.push({ id, requirement })
    const instructions = 'Judge this exact user requirement using execution_evidence: ' + JSON.stringify(requirement) + '. Which result is supported?'
    if (asked >= limit || Buffer.byteLength('choice question: ' + instructions, 'utf8') + optionBudget + 4 > COMPLETION_HEAD_TOKENS) continue
    questions[id] = { type: 'choice', instructions, criteria: choices }
    asked++
  }
  return { entries, questions }
}

const answerSchema = z.object({ type: z.literal('choice'), choice: statusSchema, low_confidence: z.boolean().optional() })

// These are the truncation markers emitted by the Host's evidence, TAP, and packed-state formatters.
const omittedLine = /(?:^|\n)\[(?:…(?: \d+ characters omitted …)?|excerpt: omitted evidence is not verified|excerpt; full receipt not included|(?:diff|receipt|output) truncated)\](?:\n|$)/
const clausePrefix = '\n原始需求'
const testsHeader = '\nExecuted tests:\n'
const sourceHeader = '\n[Frozen assertion source]\n'

/** Extract complete names only. The lines immediately next to an excerpt marker may be partial names. */
function executedNames(details: string): string[] {
  const lines = details.split('\n').map(line => line.trim())
  const cut = lines.map(line => omittedLine.test(line))
  return lines.filter((line, i) => line && !cut[i] && !cut[i - 1] && !cut[i + 1])
}

/** Decode the Host's quoted list against known original clauses. References nested inside a clause do not bind it. */
function receiptRequirements(label: string, clauses: readonly Clause[]): Set<string> {
  const found = new Set<string>()
  let offset = 0
  while (offset < label.length) {
    const matches = clauses.filter(({requirement}) => {
      const quoted = '「' + requirement + '」', end = offset + quoted.length
      return label.startsWith(quoted, offset) && (end === label.length || label[end] === '、')
    })
    if (matches.length !== 1) return new Set()
    const requirement = matches[0]!.requirement
    found.add(requirement)
    offset += requirement.length + 2
    if (offset < label.length) offset++
  }
  return found
}

/** Resolve only the Host's own receipts, never a lookalike printed by the candidate or its tools. */
function boundReceipts(evidence: readonly string[], trusted: readonly string[], packed: PackedCompletionState, clauses: readonly Clause[]) {
  const submitted = new Set(evidence)
  const retained = new Set(Array.isArray(packed.state.execution_evidence) ? packed.state.execution_evidence : [])
  return trusted.flatMap(receipt => {
    if (!receipt.startsWith('[Host-verified behavior check] ')) return []
    const label = receipt.indexOf(clausePrefix)
    if (label < 0) return []
    const tests = receipt.indexOf(testsHeader, label), source = receipt.indexOf(sourceHeader, tests)
    const requirements = receiptRequirements(receipt.slice(label + clausePrefix.length, tests < 0 ? undefined : tests), clauses)
    const details = tests >= 0 && source >= 0 ? receipt.slice(tests + testsHeader.length, source) : ''
    const file = receipt.slice(receipt.indexOf('\n') + 1, label)
    const names = submitted.has(receipt) && file && !file.includes('\n') ? executedNames(details) : []
    const complete = names.length > 0 && retained.has(receipt) && !omittedLine.test(receipt)
      && receipt.slice(source + sourceHeader.length).trim() !== ''
    return [{ requirements, complete, file, names }]
  })
}

/** Read the actual model labels, then make only defensible, clause-attributable diagnostics visible. */
export function readCriterionResults(plan: CriterionQuestions, answers: unknown, packed: PackedCompletionState,
  originalEvidence: readonly string[] = [], trustedBehaviorEvidence: readonly string[] = []): CriterionResult[] {
  const values = typeof answers === 'object' && answers !== null && !Array.isArray(answers) ? answers as Record<string, unknown> : {}
  const receipts = boundReceipts(originalEvidence, trustedBehaviorEvidence, packed, plan.entries)
  return plan.entries.map(({ id, requirement }) => {
    const related = receipts.filter(receipt => receipt.requirements.has(requirement))
    const byFile = new Map<string, Set<string>>()
    for (const {file, names} of related) {
      if (!names.length) continue
      const recorded = byFile.get(file) ?? new Set<string>()
      for (const name of names) recorded.add(name)
      byFile.set(file, recorded)
    }
    const evidence = byFile.size ? {checks: [...byFile].map(([file, names]) => ({file, tests: [...names]}))} : {}
    const missing = (reason: CriterionReason): CriterionResult => ({ requirement, status: 'insufficient', source: 'host', reason, ...evidence })
    if (!Object.hasOwn(plan.questions, id)) return missing('question_budget')
    if (!related.length) return missing('unbound_evidence')
    if (!related.some(receipt => receipt.complete)) return missing('incomplete_evidence')
    const answer = answerSchema.safeParse(values[id])
    if (!answer.success) return missing('unanswered')
    if (answer.data.low_confidence) return missing('low_confidence')
    if (answer.data.choice === 'satisfied' && related.some(receipt => !receipt.complete)) return missing('incomplete_evidence')
    return { requirement, status: answer.data.choice, source: 'laya', ...evidence }
  })
}
