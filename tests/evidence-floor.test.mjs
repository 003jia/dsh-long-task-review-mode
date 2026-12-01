import assert from 'node:assert/strict'
import test from 'node:test'
import { packCompletionState } from '../src/laya/budget.ts'

const request = evidence => ({ requirement: 'R', output: 'C', evidence, critical: true })

test('a floor preserves short lower-priority evidence while the first entry gets the surplus', () => {
  const data = request(['X'.repeat(5000), 'small-later-entry'])
  const packed = packCompletionState(data, 2000, 240)
  assert.equal(packed.evidenceIncluded, 2)
  assert.equal(packed.evidenceDropped, 0)
  assert.match(packed.state.execution_evidence[0], /^X{1500}/)
  assert.match(packed.state.execution_evidence[0], /omitted evidence is not verified/)
  assert.equal(packed.state.execution_evidence[1], 'small-later-entry')
  assert.equal(packed.state.mandatory, true)
  assert.ok(packed.inputBytes <= 2000)
  assert.deepEqual(packCompletionState(data, 2000, 0), packCompletionState(data, 2000))
})

test('JSON escaping and multibyte receipts still respect the total state limit', () => {
  const data = request(['"\n'.repeat(3000), '末'.repeat(2000), 'last'])
  const packed = packCompletionState(data, 1600, 240)
  assert.equal(packed.evidenceIncluded, 3)
  assert.equal(packed.state.execution_evidence[2], 'last')
  assert.match(packed.state.execution_evidence[1], /^末{80}/)
  assert.ok(!JSON.stringify(packed.state).includes('�'))
  assert.equal(packed.inputBytes, Buffer.byteLength(JSON.stringify(packed.state)))
  assert.ok(packed.inputBytes <= 1600)
  assert.ok(packCompletionState(data, 20000, 240).inputBytes <= 7000)
})

test('full evidence stays intact even when an excerpt marker would exceed its size', () => {
  const data = request(['a'.repeat(60), 'long enough', 'b'.repeat(35)])
  assert.deepEqual(packCompletionState(data, 500, 6).state.execution_evidence, data.evidence)
  assert.equal(packCompletionState(data, 500, 6).evidenceExcerpted, false)
})
