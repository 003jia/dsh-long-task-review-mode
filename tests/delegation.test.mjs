import assert from 'node:assert/strict'
import test from 'node:test'
import {delegationGuidance} from '../src/loop/delegation.ts'
import {requestSchema} from '../src/wire.ts'

test('delegation guidance is empty while the user setting is off', () => {
  assert.equal(delegationGuidance({enabled: false, maxDelegates: 4}), '')
})

test('enabled guidance states the concurrency limit and the tool fallback order', () => {
  const text = delegationGuidance({enabled: true, maxDelegates: 5})
  assert.match(text, /explicit user request/)
  assert.match(text, /only after plan\.md has been imported/)
  assert.match(text, /at most 5/)
  assert.match(text, /spawn_teammate/)
  assert.match(text, /run_in_background: true/)
  assert.match(text, /job_output/)
  assert.match(text, /subagent_fork/)
  assert.match(text, /list_agents/)
  assert.match(text, /send_message/)
  assert.match(text, /must not call loop_tasks or laya_tasks/)
  assert.match(text, /opinion items/)
  assert.match(text, /never accept a child/i)
  assert.match(text, /not a filesystem lock/)
})

test('maxDelegates is clamped to the supported 1-8 range', () => {
  assert.match(delegationGuidance({enabled: true, maxDelegates: 99}), /at most 8/)
  assert.match(delegationGuidance({enabled: true, maxDelegates: 0}), /at most 1/)
  assert.match(delegationGuidance({enabled: true, maxDelegates: -3}), /at most 1/)
})

test('saveReviewPolicy accepts delegation fields and rejects out-of-range limits', () => {
  const parsed = requestSchema.parse({op: 'saveReviewPolicy', enabled: true, autoDelegate: true, maxDelegates: 4})
  assert.equal(parsed.autoDelegate, true)
  assert.equal(parsed.maxDelegates, 4)
  const minimal = requestSchema.parse({op: 'saveReviewPolicy', enabled: false})
  assert.equal(minimal.autoDelegate, undefined)
  assert.throws(() => requestSchema.parse({op: 'saveReviewPolicy', enabled: true, maxDelegates: 0}))
  assert.throws(() => requestSchema.parse({op: 'saveReviewPolicy', enabled: true, maxDelegates: 9}))
  assert.throws(() => requestSchema.parse({op: 'saveReviewPolicy', enabled: true, maxDelegates: 2.5}))
})
