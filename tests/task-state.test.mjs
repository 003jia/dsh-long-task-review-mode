import assert from 'node:assert/strict'
import test from 'node:test'
import {expandAffected, fingerprint, reopen, displayedItems, DIMENSION_FLOOR, passes,
  progressKey, slimItems, reviewEvidence} from '../src/loop/task-state.ts'

const task = (id, dependsOn = [], extra = {}) => ({id, title: id, requirement: `Do ${id}`, status: 'pending', result: '', evidenceIds: [], dependsOn, affectedPaths: [`${id}.txt`], critical: true, ...extra})
const state = tasks => ({tasks, assessments: {}, receipts: {}, threshold: 70})

test('gates are frozen per job and evaluated on reuse without changing the fingerprint', () => {
  const score = {rate: 0.8, dimensions: [], criticalSatisfied: true, signals: [{name:'consistency',source:'laya',rate:0.2,confidence:null}]}
  assert.equal(passes(score, 70, true), true)
  assert.equal(passes(score, 70, true, DIMENSION_FLOOR, {consistency:0.5}), false)
  assert.equal(passes({...score, signals:undefined}, 70, true, DIMENSION_FLOOR, {consistency:0.5}), true)
  const t = task('T1'), old = {...t, fingerprint:fingerprint(t, {}), score, passed:true}
  assert.equal(displayedItems({...state([t]), signalGates:{consistency:0.5}, assessments:{T1:old}}, 70)[0].passed, false)
})

test('actual tool receipts change the stall key, and an identical idle stop leaves it unchanged', () => {
  const base = {stage:'tasks', fingerprints:['a','b'], lastReceipt:40}
  assert.equal(progressKey(base), progressKey({...base}))
  assert.notEqual(progressKey(base), progressKey({...base,lastReceipt:41}))
  assert.notEqual(progressKey(base), progressKey({...base,fingerprints:['b','a']}))
  assert.notEqual(progressKey({...base,stage:'overall',candidate:'x'}), progressKey({...base,stage:'overall',candidate:'y'}))
})

test('each review event contains raw scores and citations only for rows it just assessed', () => {
  const item = (id, evidenceIds) => ({...task(id, [], {evidenceIds}), score:{rate:0.8,json:'{"raw":true}'}})
  const items = [item('T1',['7']),item('T2',['9','7']),{...item('T3',[]),score:null}]
  const [first, second, third] = slimItems(items, ['T2'])
  assert.equal(first.score.json, '')
  assert.equal(first.score.rate, 0.8)
  assert.equal(second.score.json, '{"raw":true}')
  assert.equal(third.score, null)
  assert.equal(items[0].score.json, '{"raw":true}')
  assert.deepEqual(reviewEvidence(items, {7:'a',9:'b'}, ['T2']), ['[9] b','[7] a'])
  assert.deepEqual(reviewEvidence(items, {7:'a',9:'b'}, []), [])
  assert.deepEqual(slimItems(items, []).map(row => row.score?.json ?? null), ['', '', null])
})

test('revalidation reopens only the explicitly named items', () => {
  const tasks = [task('T1'), task('T2', ['T1']), task('T3', ['T2']), task('T4')]
  assert.deepEqual([...expandAffected(tasks, ['T1'])].sort(), ['T1'])
  assert.deepEqual([...expandAffected(tasks, ['T2'])].sort(), ['T2'])
  assert.deepEqual([...expandAffected(tasks, [])], [])
})

test('reopen resets only the named items', () => {
  const tasks = [task('T1', [], {status: 'completed', result: 'done', evidenceIds: ['7']}), task('T2', [], {status: 'completed', result: 'done', evidenceIds: ['8']})]
  const next = reopen(tasks, new Set(['T1']))
  assert.deepEqual(next[0], {...tasks[0], status: 'pending', result: '', evidenceIds: []})
  assert.deepEqual(next[1], tasks[1])
})

test('displayedItems reuses a cached judgment only for the same fingerprint', () => {
  const tasks = [task('T1', [], {status: 'completed', result: 'delivered', evidenceIds: ['7']})]
  const receipts = {7: 'receipt text'}
  const key = fingerprint(tasks[0], receipts)
  const cached = {tasks, receipts, assessments: {T1: {id: 'T1', fingerprint: key, status: 'completed', result: 'delivered', evidenceIds: ['7'], score: {rate: 0.8, criticalSatisfied: true}, passed: false, reused: false}}, threshold: 70}
  const reused = displayedItems(cached, 70)
  assert.equal(reused[0].reused, true)
  assert.equal(reused[0].passed, true)
  const changed = {...cached, receipts: {7: 'different receipt'}}
  assert.equal(displayedItems(changed, 70)[0].reused, false)
  assert.equal(displayedItems(changed, 70)[0].passed, false)
})

test('a critical item needs an explicit critical-satisfied judgment to pass', () => {
  const tasks = [task('T1', [], {status: 'completed', result: 'delivered', evidenceIds: []})]
  const key = fingerprint(tasks[0], {})
  const cached = {tasks, receipts: {}, assessments: {T1: {id: 'T1', fingerprint: key, status: 'completed', result: 'delivered', evidenceIds: [], score: {rate: 0.95, criticalSatisfied: false}, passed: false, reused: false}}, threshold: 70}
  assert.equal(displayedItems(cached, 70)[0].passed, false)
})
