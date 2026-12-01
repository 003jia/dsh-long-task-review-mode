import assert from 'node:assert/strict'
import test from 'node:test'
import {protocolKey, protocolText, PROTOCOL_REMINDER} from '../src/loop/protocol-notice.ts'

const base = {jobId: 'j1', route: 'coding', nonCodingMode: 'direct', reviewEnabled: true,
  implementationPlanPath: null, fresh: false, revisionPending: false, delegation: {enabled: false, maxDelegates: 3}}

test('the protocol signature is stable across object property ordering and changes with branch and job', () => {
  assert.equal(protocolKey(base), protocolKey({...base, delegation: {maxDelegates: 3, enabled: false}}))
  for (const change of [{jobId: 'j2'}, {route: 'pending'}, {reviewEnabled: false}, {revisionPending: true},
    {fresh: true, implementationPlanPath: 'plan-2.md'}, {delegation: {enabled: true, maxDelegates: 2}}]) {
    assert.notEqual(protocolKey(base), protocolKey({...base, ...change}))
  }
  assert.ok(PROTOCOL_REMINDER.length < 200)
  assert.match(PROTOCOL_REMINDER, /loop_tasks/)
})

test('protocol text keeps the appropriate branch, implementation path and revision instructions', () => {
  assert.match(protocolText(base), /plan\.md/)
  assert.match(protocolText({...base, route: 'pending'}), /coding" or "non_coding/)
  assert.match(protocolText({...base, route: 'non_coding', nonCodingMode: 'selfCheck'}), /non-code work with primary self-review/)
  assert.match(protocolText({...base, fresh: true, implementationPlanPath: 'example/plan.md'}), /revision 1 at example\/plan\.md/)
  assert.match(protocolText({...base, revisionPending: true}), /Update the existing plan/)
  assert.match(protocolText({...base, delegation: {enabled: true, maxDelegates: 2}}), /Delegate at most 2/)
})

test('new independent coding plans explain where to prepare checks and how to quote the request', () => {
  const input = {...base, behaviorCheckDirectory: '.dsh/long-task/abc/checks'}
  assert.notEqual(protocolKey(input), protocolKey(base))
  assert.match(protocolText(input), /\.dsh\/long-task\/abc\/checks/)
  assert.match(protocolText(input), /behaviorChecks/)
  assert.doesNotMatch(protocolText({...input, reviewEnabled:false}), /behaviorChecks/)
})
