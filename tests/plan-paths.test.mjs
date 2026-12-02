import assert from 'node:assert/strict'
import test from 'node:test'
import { assertCodingPlan } from '../src/loop/plan-file.ts'

const task = (id, affectedPaths) => ({ id, taskType: 'execution', affectedPaths, critical: true })
const two = (first, second) => ({ tasks: [task('T1', first), task('T2', second)] })

test('an earlier task cannot own the ancestor of a later deliverable', () => {
  assert.throws(() => assertCodingPlan(two(['app/'], ['app/src/a.ts'])), /T1.*app\/.*T2/)
  assert.throws(() => assertCodingPlan(two(['./app'], ['app/src/a.ts'])), /T1.*T2/)
  assert.throws(() => assertCodingPlan(two(['.'], ['./app/file'])), /T1.*T2/)
  assert.doesNotThrow(() => assertCodingPlan(two(['app/src/a.ts'], ['app/src/a.ts', 'app/src/b.ts'])))
  assert.doesNotThrow(() => assertCodingPlan(two(['src/a.ts'], ['src2/b.ts'])))
  assert.doesNotThrow(() => assertCodingPlan(two(['app/src/a.ts'], ['app/'])))
})

test('new plans require declared test edits to be among the item deliverables', () => {
  const plan = two(['app'], ['tests/new.test.mjs'])
  plan.tasks[0].testEdits = [{path:'tests/new.test.mjs', reason:'Expand behavior coverage'}]
  assert.throws(() => assertCodingPlan(plan), /Task T1 declares testEdits .* outside its affectedPaths/)
  assert.doesNotThrow(() => assertCodingPlan(plan, false))
})
