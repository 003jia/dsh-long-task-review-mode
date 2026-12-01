import assert from 'node:assert/strict'
import test from 'node:test'
import { excerpt, receiptText, tail } from '../src/loop/output-excerpt.ts'

test('legacy receipts are byte-for-byte identical to the old format', () => {
  assert.equal(receiptText('bash', false, 'x'.repeat(2000), 1600, 1),
    'bash: OK\n' + 'x'.repeat(1600) + '\n[excerpt; full receipt not included]')
  assert.equal(receiptText('bash', true, 'short', 1600, 1), 'bash: ERROR\nshort')
})

test('new receipts retain the beginning and final exit status within the configured limit', () => {
  const raw = 'START ' + 'a'.repeat(9000) + ' 50 passing, exit 0'
  const body = excerpt(raw, 1600)
  const [, head, omitted, end] = /^([\s\S]*)\n\[… (\d+) characters omitted …\]\n([\s\S]*)$/.exec(body)
  assert.ok(head.startsWith('START '))
  assert.ok(end.endsWith('50 passing, exit 0'))
  assert.equal(Number(omitted), raw.length - head.length - end.length)
  assert.ok(body.length <= 1600)
  assert.equal(receiptText('bash', false, raw, 1600, 2), 'bash: OK\n' + body)
  assert.equal(receiptText('bash', false, 'short', 1600, 2), 'bash: OK\nshort')
  assert.ok(excerpt(raw, 9).length <= 9)
  assert.equal(excerpt(raw, 0), '')
})

test('tail retains exactly the requested final characters', () => {
  assert.equal(tail('short', 10), 'short')
  assert.equal(tail('a'.repeat(500) + 'END', 10), '[…]\n' + 'a'.repeat(7) + 'END')
})
