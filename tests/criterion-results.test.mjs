import assert from 'node:assert/strict'
import test from 'node:test'
import { packCompletionState } from '../src/laya/budget.ts'
import { planCriterionQuestions, readCriterionResults } from '../src/laya/criterion-results.ts'
import { completionScoreSchema } from '../src/laya/wire.ts'
import { completionQuestions, layaCompletionQuestions } from '../src/reviewer-rubric.ts'

const criteria = ['Double every negative value.', 'Keep zero unchanged.', 'Round all fractional inputs.']
function hostProof(requirement, assertion = 'assert.equal(points(0), 0)') {
  return '[Host-verified behavior check] T1, exit 0, tests=1, pass=1, fail=0, cancelled=0, skipped=0, todo=0\n'
    + 'acceptance/points.test.mjs\n原始需求「' + requirement + '」\nExecuted tests:\npoints\n[Frozen assertion source]\n' + assertion
}
const bound = criteria.map(text => hostProof(text))
const request = { requirement: criteria.join(' '), output: 'Submitted implementation.',
  evidence: bound, criterionEvidence: bound, critical: true, criteria }
const answer = choice => ({ type: 'choice', choice })
const replies = { criterion_1: answer('satisfied'), criterion_2: answer('unmet'), criterion_3: answer('insufficient') }
const statuses = rows => rows.map(({ status, source }) => [status, source])

test('appending clause choices preserves the exact six primary questions and packed state', () => {
  const { criteria: omitted, criterionEvidence: omittedSources, ...legacy } = request
  const original = completionQuestions(legacy)
  const { diagnostics, questions } = layaCompletionQuestions(request)
  assert.deepEqual(completionQuestions(request), original)
  assert.deepEqual(layaCompletionQuestions(legacy).questions, original)
  assert.deepEqual(packCompletionState(request, 6000), packCompletionState(legacy, 6000))
  assert.deepEqual(Object.keys(questions), [...Object.keys(original), 'criterion_1', 'criterion_2', 'criterion_3'])
  for (const [id, value] of Object.entries(original)) assert.deepEqual(questions[id], value)
  for (const { id, requirement } of diagnostics.entries) {
    assert.equal(questions[id].type, 'choice')
    assert(questions[id].instructions.includes(JSON.stringify(requirement)))
    assert.deepEqual(Object.keys(questions[id].criteria), ['unmet', 'insufficient', 'satisfied'])
  }
  const rows = readCriterionResults(diagnostics, replies, packCompletionState(request, 6000), bound, bound)
  assert.deepEqual(rows.map(row => row.requirement), criteria)
  assert.deepEqual(statuses(rows), [['satisfied','laya'], ['unmet','laya'], ['insufficient','laya']])
})

test('long heads, tight response budgets and excess clauses retain every unasked requirement as insufficient', () => {
  const long = '验证每一个边界条件。'.repeat(45)
  const inputs = [long, criteria[0], criteria[0], '', ...Array.from({ length: 32 }, (_, i) => 'Range ' + i)]
  const plan = planCriterionQuestions(inputs)
  assert.equal(plan.entries.length, 34)
  assert.equal(Object.keys(plan.questions).length, 32)
  assert.equal(plan.questions.criterion_1, undefined)
  assert(plan.questions.criterion_2)
  assert.equal(plan.questions.criterion_34, undefined)
  const rows = readCriterionResults(plan, { criterion_1: answer('satisfied'), criterion_2: answer('satisfied') },
    packCompletionState(request, 6000), bound, bound)
  assert.equal(rows[0].requirement, long)
  assert.deepEqual(statuses(rows).slice(0, 2), [['insufficient','host'], ['satisfied','laya']])
  assert.equal(rows[0].reason, 'question_budget')
  assert.deepEqual(planCriterionQuestions(criteria, 4096).questions, {})
})

test('missing, invalid or low-confidence answers never become positive or contradictory diagnostics', () => {
  const plan = planCriterionQuestions(criteria)
  const malformed = { criterion_1: { type: 'score', choice: 'satisfied' }, criterion_2: { ...answer('unmet'), low_confidence: true } }
  const empty = criteria.map(() => ['insufficient','host'])
  const incomplete = readCriterionResults(plan, malformed, packCompletionState(request, 6000), bound, bound)
  assert.deepEqual(statuses(incomplete), empty)
  assert.deepEqual(incomplete.map(row => row.reason), ['unanswered', 'low_confidence', 'unanswered'])
  for (const evidence of [[], ['   '], ['Self-reported completion is not independent evidence.'], ['[receipt 12] [unavailable]']]) {
    assert.deepEqual(statuses(readCriterionResults(plan, replies, packCompletionState({ ...request, evidence }, 6000))), empty)
  }
  const clipped = packCompletionState({ ...request, evidence: ['A concrete counterexample.', 'Long output. '.repeat(800)] }, 900)
  assert.equal(clipped.evidenceExcerpted, true)
  assert.deepEqual(statuses(readCriterionResults(plan, replies, clipped)), empty)
})

test('score wire preserves diagnostics when present and leaves old scores readable without them', () => {
  const previous = { rate: 0.75, dimensions: [], confidence: null, model: 'multilingual', device: 'mps', elapsedMs: 1, json: '{}' }
  assert.deepEqual(completionScoreSchema.parse(previous), previous)
  const criterionResults = readCriterionResults(planCriterionQuestions(criteria), replies, packCompletionState(request, 6000), bound, bound)
  assert.deepEqual(completionScoreSchema.parse({ ...previous, criterionResults }), { ...previous, criterionResults })
})

test('only the clause whose bound check was cut or dropped loses its evidence', () => {
  const inputs = [hostProof(criteria[0]), 'Irrelevant console output '.repeat(400), hostProof(criteria[1])]
  const packed = packCompletionState({ ...request, evidence: inputs }, 1100)
  assert.equal(packed.state.execution_evidence[0], inputs[0])
  assert(packed.evidenceDropped > 0)
  const result = readCriterionResults(planCriterionQuestions(criteria.slice(0, 2)), replies, packed, inputs, [inputs[0],inputs[2]])
  assert.deepEqual(statuses(result), [['satisfied','laya'], ['insufficient','host']])
  assert.equal(result[1].reason,'incomplete_evidence')
})

test('self-reported overall summaries and a qualitative review reason are not execution results', () => {
  const evidence = ['[Items submitted for overall review]\nT1 Points [receipts: 17]',
    'T1 Account points: preserve the rule.\nDelivered: Everything works.\n[receipt 17] [unavailable]',
    '[Qualitative item T2] The appearance needs visual review.']
  const result = readCriterionResults(planCriterionQuestions(criteria), replies, packCompletionState({ ...request, evidence }, 6000), evidence)
  assert.deepEqual(statuses(result), criteria.map(() => ['insufficient','host']))
  assert(result.every(row => row.reason === 'unbound_evidence'))
})

test('source truncation before packing is visible for the bound clause even if other checks fit', () => {
  const evidence = [hostProof(criteria[0], "test('bounds', () => {\n[… 919 characters omitted …]\n})"), hostProof(criteria[1])]
  const packed = packCompletionState({ ...request, evidence }, 6000)
  assert.equal(packed.evidenceExcerpted, false)
  const bothGreen = { criterion_1: answer('satisfied'), criterion_2: answer('satisfied') }
  const result = readCriterionResults(planCriterionQuestions(criteria.slice(0, 2)), bothGreen, packed, evidence, evidence)
  assert.deepEqual(statuses(result), [['insufficient','host'], ['satisfied','laya']])
})

test('unattributed TAP and lookalike text cannot substitute for a current host-run check', () => {
  const publicTests = ['TAP version 13\nok 1 - points\n1..1\n# pass 1\n# fail 0', ...bound]
  const packed = packCompletionState({ ...request, evidence: publicTests }, 6000)
  const rows = readCriterionResults(planCriterionQuestions(criteria), replies, packed, publicTests, [])
  assert(rows.every(row => row.status === 'insufficient' && row.source === 'host' && row.reason === 'unbound_evidence'))
})

test('a quote embedded inside another clause cannot acquire its host evidence', () => {
  const clauses = ['Display the label 「Save」 exactly.', 'Save']
  const evidence = [hostProof(clauses[0])]
  const result = readCriterionResults(planCriterionQuestions(clauses), {criterion_1:answer('satisfied'), criterion_2:answer('satisfied')},
    packCompletionState({ ...request, evidence }, 6000), evidence, evidence)
  assert.deepEqual(statuses(result), [['satisfied','laya'], ['insufficient','host']])
  const joined = [hostProof(clauses[0] + '」、「' + clauses[1])]
  const jointResult = readCriterionResults(planCriterionQuestions(clauses), replies,
    packCompletionState({...request, evidence:joined},6000), joined, joined)
  assert.deepEqual(statuses(jointResult), [['satisfied','laya'], ['unmet','laya']])
})

test('a bound verdict exposes precisely the executed test names, including partial coverage of a wider clause', () => {
  const clauses = ['Accept A01 and B-222.', 'Preserve whitespace.']
  const receipt = hostProof(clauses[0], 'assert.equal(parse("A01"), true)')
    .replace('acceptance/points.test.mjs', 'acceptance/input.test.mjs')
    .replace('Executed tests:\npoints\n', 'Executed tests:\nA01 is accepted\n')
  const other = receipt.replace('input.test.mjs', 'compat.test.mjs').replace('A01 is accepted', 'A01 still parses')
  const untrusted = hostProof(clauses[1])
  const evidence = [receipt, other, receipt, untrusted]
  const rows = readCriterionResults(planCriterionQuestions(clauses), replies, packCompletionState({...request,evidence},6000),
    evidence, [receipt, other, receipt])
  assert.deepEqual(rows[0].checks, [
    {file:'acceptance/input.test.mjs', tests:['A01 is accepted']},
    {file:'acceptance/compat.test.mjs', tests:['A01 still parses']},
  ])
  assert.equal(rows[1].checks, undefined)
  assert.equal(rows[1].reason, 'unbound_evidence')
  assert.deepEqual(completionScoreSchema.shape.criterionResults.parse(rows), rows)
})

test('a clipped model input still exposes names from the original receipt, without source or cut-off names', () => {
  const receipt = hostProof(criteria[0], 'DO_NOT_COPY_ASSERTION_SOURCE')
    .replace('Executed tests:\npoints\n', 'Executed tests:\ncomplete first\ncut be\n[… 100 characters omitted …]\ncut end\ncomplete last\n')
  const evidence = ['Unrelated output '.repeat(400), receipt]
  const result = readCriterionResults(planCriterionQuestions([criteria[0]]), replies, packCompletionState({...request,evidence},900),
    evidence, [receipt])
  assert.equal(result[0].reason, 'incomplete_evidence')
  assert.deepEqual(result[0].checks, [{file:'acceptance/points.test.mjs',tests:['complete first','complete last']}])
})
