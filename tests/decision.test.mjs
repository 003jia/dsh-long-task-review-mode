import assert from 'node:assert/strict'
import test from 'node:test'
import {itemDecision, overallDecision, NO_EXECUTED_CHECK} from '../src/loop/decision.ts'

const okay = {passed: true, reason: ''}
const low = {passed: false, reason: 'Laya 40.0%'}
const error = {error: 'Laya timeout'}
const item = {role: 'advisory', taskType: 'execution', executedChecks: 1, hostBlocked: null, hostReview: null}
const overall = {role: 'advisory', allOpinion: false, finalRerunPassed: true, hostBlocked: null}

test('executed host checks decide execution and retain Laya disagreements or failures', () => {
  assert.deepEqual(itemDecision({...item, model: low}),
    {passed: true, basis: 'deterministic', reason: '', concerns: [low.reason]})
  assert.deepEqual(itemDecision({...item, model: error}).concerns, [error.error])
  assert.equal(itemDecision({...item, executedChecks:0, model:okay}).reason, NO_EXECUTED_CHECK)
  assert.equal(itemDecision({...item, hostBlocked:'failed test', model:okay}).passed, false)
  assert.equal(itemDecision({...item, hostReview:'missing proof', model:okay}).passed, false)
})

test('the model decides gate and opinion items, and execution overall needs a passing host rerun', () => {
  assert.equal(itemDecision({...item, role:'gate', model:low}).basis, 'model')
  assert.equal(itemDecision({...item, taskType:'opinion', model:low}).passed, false)
  assert.equal(overallDecision({...overall, model:low}).passed, true)
  assert.equal(overallDecision({...overall, finalRerunPassed:false, model:okay}).passed, false)
  assert.equal(overallDecision({...overall, allOpinion:true, model:error}).passed, false)
  assert.equal(overallDecision({...overall, role:'gate', model:low}).passed, false)
})
