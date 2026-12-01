import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDuration } from './parse.mjs';

test('one unit and zero', () => {
  assert.equal(parseDuration('0s'), 0);
  assert.equal(parseDuration('2d'), 172800);
});
test('adjacent tokens and whitespace', () => {
  assert.equal(parseDuration(' 1h30m 5s '), 5405);
});
test('mixed units in any order', () => {
  assert.equal(parseDuration('5s 1d 2m 1h'), 90125);
});
test('empty, unknown units, missing units and duplicates', () => {
  for (const value of ['', '  ', '3x', '5', '2m1m', '1m junk', '1h, 2m']) {
    assert.throws(() => parseDuration(value), RangeError);
  }
});
test('rejects fractions, negatives and unsafe results', () => {
  for (const value of ['1.5h', '-2s', '9007199254740992s', '9007199254740991d']) {
    assert.throws(() => parseDuration(value), RangeError);
  }
});
test('rejects non-strings', () => {
  for (const value of [null, 2, ['2h']]) assert.throws(() => parseDuration(value), TypeError);
});
