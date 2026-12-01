import assert from 'node:assert/strict'
import test from 'node:test'
import {packCompletionState} from '../src/laya/budget.ts'
import {passes, displayedItems, digest, fingerprint, DIMENSION_FLOOR} from '../src/loop/task-state.ts'
import {assertCodingPlan} from '../src/loop/plan-file.ts'
import {requestSchema} from '../src/wire.ts'

test('review policy accepts modes and bounds each configured signal threshold', () => {
  const request = {op:'saveReviewPolicy', reviewerSignals:'gate', reviewerSignalGates:{consistency:0.5}}
  assert.deepEqual(requestSchema.parse(request), request)
  assert.throws(() => requestSchema.parse({...request, reviewerSignalGates:{consistency:1.5}}))
  assert.throws(() => requestSchema.parse({...request, reviewerSignals:'auto'}))
})

const task = (extra = {}) => ({id: 'T1', title: 'T1', requirement: 'Do T1', status: 'completed', result: 'done',
  evidenceIds: [], affectedPaths: ['T1.ts'], critical: true, checks: ['npm test'], ...extra})
const dimensions = (coverage, constraints, evidence) => [
  {name: 'coverage', rate: coverage}, {name: 'constraints', rate: constraints}, {name: 'evidence', rate: evidence},
]
const plan = (tasks) => ({format: 'claude-loop-plan/v1', revision: 1, goal: 'g', scope: 's', tasks,
  exceptions: {recoverable: 'r', revisePlan: 'v', blocked: 'b'}, changes: []})
const planTask = (extra = {}) => ({id: 'T1', taskType: 'execution', title: 't', requirement: 'r',
  deliverables: ['d'], evidence: ['e'], dependsOn: [], affectedPaths: ['a.ts'], critical: true, checks: [], ...extra})

test('evidence packing keeps priority order and exact counts', () => {
  const request = {requirement: 'R'.repeat(200), output: 'C'.repeat(4000),
    evidence: ['CHECK-' + 'a'.repeat(2000), 'DIFF-' + 'b'.repeat(2000), 'RECEIPT'], taskType: 'execution'}
  const packed = packCompletionState(request, 4000)
  assert.ok(packed.inputBytes <= 4000)
  assert.equal(packed.evidenceTotal, 3)
  assert.equal(packed.evidenceIncluded + packed.evidenceDropped, packed.evidenceTotal)
  assert.equal(packed.evidenceIncluded, 2)
  assert.equal(packed.evidenceDropped, 1)
  assert.match(packed.state.execution_evidence[0], /^CHECK-/)
  assert.match(packed.state.completion_candidate, /candidate truncated/)
  assert.equal(packed.evidenceExcerpted, true)
})

test('a lower-priority entry never displaces a higher-priority one', () => {
  const request = {requirement: 'R', output: 'C', evidence: ['X'.repeat(5000), 'small-later-entry']}
  const packed = packCompletionState(request, 2000)
  assert.equal(packed.evidenceIncluded, 1)
  assert.equal(packed.evidenceDropped, 1)
  assert.doesNotMatch(JSON.stringify(packed.state), /small-later-entry/)
  assert.match(packed.state.execution_evidence[0], /excerpt: omitted evidence is not verified/)
})

test('a large source excerpt leaves room for a cited receipt and a multilingual result', () => {
  const receipt = 'Browser checks: 16 real extension pages passed.'
  const result = '已验证真实扩展的中英页面、明暗主题和只读操作。'.repeat(14)
  const packed = packCompletionState({requirement:'Verify the extension', output:result,
    evidence:[receipt, 'source excerpt '.repeat(900)], critical:true}, 6000)
  assert.equal(packed.state.execution_evidence[0],receipt)
  assert.equal(packed.state.completion_candidate,result)
  assert.ok(packed.inputBytes <= 6000)
})

test('an oversized requirement fails closed instead of being truncated', () => {
  assert.throws(() => packCompletionState({requirement: 'R'.repeat(3000), output: '', evidence: []}, 1000),
    error => error?.name === 'LayaRequirementBudgetExceeded')
})

test('critical items carry the mandatory marker into the judge input', () => {
  assert.equal(packCompletionState({requirement: 'R', output: 'C', evidence: [], critical: true}, 2000).state.mandatory, true)
  assert.equal('mandatory' in packCompletionState({requirement: 'R', output: 'C', evidence: [], critical: false}, 2000).state, false)
})

test('a weak rubric dimension fails even when completion is above the threshold', () => {
  assert.equal(passes({rate: 0.8, dimensions: dimensions(1, 0.25, 1), criticalSatisfied: true}, 70, true), false)
  assert.equal(passes({rate: 0.8, dimensions: dimensions(1, 1, 1), criticalSatisfied: true}, 70, true), true)
  assert.equal(passes({rate: 0.8, dimensions: dimensions(1, 0.25, 1), criticalSatisfied: false}, 70, true), false)
  // Legacy cached scores predate dimension recording and keep the old rate + critical decision.
  assert.equal(passes({rate: 0.8, criticalSatisfied: true}, 70, true), true)
  assert.equal(DIMENSION_FLOOR, 0.5)
})

test('changing declared checks invalidates a cached judgment; legacy caches still reuse', () => {
  const base = task()
  const checksHash = digest(base.checks)
  const cached = {tasks: [base], receipts: {}, threshold: 70,
    assessments: {T1: {...base, fingerprint: fingerprint(base, {}), checksHash,
      score: {rate: 0.9, dimensions: [], criticalSatisfied: true}, passed: true, reason: 'ok', reused: false}}}
  assert.equal(displayedItems(cached, 70)[0].reused, true)
  const changed = {...cached, tasks: [{...base, checks: ['npm run build']}]}
  assert.equal(displayedItems(changed, 70)[0].reused, false)
  const legacy = {...cached, assessments: {T1: {...cached.assessments.T1, checksHash: undefined}}}
  assert.equal(displayedItems(legacy, 70)[0].reused, true)
})

test('a first coding plan needs execution scope, a critical item and affected paths', () => {
  assert.doesNotThrow(() => assertCodingPlan(plan([planTask()])))
  assert.throws(() => assertCodingPlan(plan([planTask({taskType: 'opinion', affectedPaths: []})])), /execution task/)
  assert.throws(() => assertCodingPlan(plan([planTask({critical: false})])), /critical:true/)
  assert.throws(() => assertCodingPlan(plan([planTask({affectedPaths: []})])), /affectedPaths/)
})
