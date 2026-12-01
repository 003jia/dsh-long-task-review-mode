import assert from 'node:assert/strict'
import test from 'node:test'
import {hostSignals} from '../src/loop/host-signals.ts'

const input = overrides => ({
  cwd: '/w', affectedPaths: ['app/'], evidenceIds: ['45'], planPaths: ['app/', 'lib/x.ts'],
  receipts: {45: 'bash: OK\n6 passing', 30: 'bash: ERROR\nboom'}, writes: {'app/src/a.ts': 40}, ...overrides,
})
const rates = overrides => Object.fromEntries(hostSignals(input(overrides)).map(signal => {
  assert.equal(signal.source, 'host')
  assert.equal(signal.confidence, null)
  return [signal.name, signal.rate]
}))

test('freshness compares receipt sequence numbers with writes below declared paths', () => {
  assert.equal(rates().freshness, 1)
  assert.equal(rates({evidenceIds: ['30']}).freshness, 0)
  assert.equal(rates({writes: {'/w/app/src/a.ts': 50}}).freshness, 0)
  assert.equal(rates({writes: {'app/src/a.ts': 45}}).freshness, 0)
  assert.equal(rates({writes: {'app2/x.ts': 42}}).freshness, undefined)
})

test('cited receipt health and out-of-scope writes use bounded, normalized paths', () => {
  assert.equal(rates({evidenceIds: ['45', '30']}).receiptHealth, 0.5)
  assert.equal(rates().outOfScope, 1)
  assert.equal(rates({writes: {'app/../app/src/a.ts': 40, '/w/lib/x.ts': 41}}).outOfScope, 1)
  assert.equal(rates({writes: {'app/src/a.ts': 40, 'other/z.ts': 41}}).outOfScope, 0)
})

test('missing facts do not create negative or successful signals', () => {
  assert.deepEqual(rates({writes: {}, evidenceIds: []}), {})
  assert.equal(rates({evidenceIds: ['999']}).receiptHealth, undefined)
  assert.equal(rates({evidenceIds: ['999']}).freshness, undefined)
})
