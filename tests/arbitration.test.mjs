import assert from 'node:assert/strict'
import test from 'node:test'
import {arbitrationPassed, canArbitrate, inBorderlineBand} from '../src/loop/arbitration.ts'

const band = (rate, margin = 5, threshold = 70) => inBorderlineBand({rate, threshold, margin})

test('the borderline band includes the lower edge and excludes the upper edge', () => {
  assert.equal(band(65), true)
  assert.equal(band(69.9), true)
  assert.equal(band(74.9), true)
  assert.equal(band(64.9), false)
  assert.equal(band(75), false)
})

test('a zero margin disables arbitration', () => {
  assert.equal(band(70, 0), false)
  assert.equal(band(69.9, 0), false)
})

test('out-of-range rates are never borderline', () => {
  assert.equal(band(-1), false)
  assert.equal(band(101), false)
})

test('one borderline is arbitrated once per exact candidate/evidence fingerprint', () => {
  const borderline = {turn: 4, fingerprint: 'fp-1', candidate: 'final answer', rate: 69, at: 1}
  assert.equal(canArbitrate({borderline, turn: 4, fingerprint: 'fp-1', arbitrated: []}), true)
  assert.equal(canArbitrate({borderline, turn: 4, fingerprint: 'fp-1', arbitrated: ['fp-1']}), false)
  assert.equal(canArbitrate({borderline, turn: 5, fingerprint: 'fp-1', arbitrated: []}), false)
  assert.equal(canArbitrate({borderline, turn: 4, fingerprint: 'fp-2', arbitrated: []}), false)
  assert.equal(canArbitrate({borderline: null, turn: 4, fingerprint: 'fp-1', arbitrated: []}), false)
})

test('arbitration only passes at the threshold with mandatory criteria confirmed', () => {
  assert.equal(arbitrationPassed({rate: 70, threshold: 70, criticalSatisfied: true}), true)
  assert.equal(arbitrationPassed({rate: 85, threshold: 70, criticalSatisfied: true}), true)
  assert.equal(arbitrationPassed({rate: 69.9, threshold: 70, criticalSatisfied: true}), false)
  assert.equal(arbitrationPassed({rate: 85, threshold: 70, criticalSatisfied: false}), false)
  assert.equal(arbitrationPassed({rate: 85, threshold: 70, criticalSatisfied: undefined}), false)
})
