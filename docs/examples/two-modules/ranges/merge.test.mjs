import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeRanges } from './merge.mjs';

test('empty list', () => assert.deepEqual(mergeRanges([]), []));
test('sorts unordered ranges, merges intersections and integer neighbours', () => {
  assert.deepEqual(mergeRanges([[8, 11], [1, 3], [3, 6], [7, 7], [15, 16]]), [[1, 11], [15, 16]]);
});
test('orders reversed bounds and handles negative values', () => {
  assert.deepEqual(mergeRanges([[2, -1], [-6, -3], [-2, -2], [6, 5]]), [[-6, 2], [5, 6]]);
});
test('drops duplicates and nested ranges', () => {
  assert.deepEqual(mergeRanges([[1, 4], [2, 2], [1, 4]]), [[1, 4]]);
});
test('preserves inputs, returns fresh pairs', () => {
  const a = Object.freeze([4, 2]), b = Object.freeze([8, 9]);
  const input = Object.freeze([b, a]);
  const out = mergeRanges(input);
  assert.deepEqual(out, [[2, 4], [8, 9]]);
  assert.notEqual(out[1], b);
  assert.deepEqual(input, [[8, 9], [4, 2]]);
});
test('rejects malformed ranges', () => {
  for (const value of [null, {}, [[1]], [[0, 1, 2]], [[1.5, 2]], [[Infinity, 2]], [['2', 4]]]) {
    assert.throws(() => mergeRanges(value), TypeError);
  }
});
