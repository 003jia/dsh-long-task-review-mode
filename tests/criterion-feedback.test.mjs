import assert from 'node:assert/strict'
import test from 'node:test'
import {criteriaForPlan, hostCriterionFindings, retainRequestedCriteria} from '../src/loop/criterion-feedback.ts'
import {directProductAssertion} from '../src/loop/criterion-assertion.ts'

test('select literal active clauses in order, without inventing requirements for historical items', () => {
  const original = 'Support signed integers, including zero.\n\n- Keep the function signature.\n- Return three times the input.'
  const doc = {tasks:[{id:'T1',requirement:'Return three times the input.'},{id:'T2',requirement:'signed integers'}]}
  const contract = {tasks:[{id:'T1',checks:[{requirement:'including zero'},{requirement:'including zero'}]},
    {id:'T2',checks:[{requirement:'Keep the function signature.'}],retiredChecks:[{requirement:'old'}]}]}
  assert.deepEqual(criteriaForPlan({document:doc, behaviorContract:contract}, original), ['including zero','Keep the function signature.'])
  assert.deepEqual(criteriaForPlan({document:doc, behaviorContract:contract}, original, 'T2'), ['Keep the function signature.'])
  assert.deepEqual(criteriaForPlan({document:doc}, original), ['Return three times the input.'])
  assert.deepEqual(criteriaForPlan(null, original), [])
})

test('retain only the requested source text, preserving whether Laya could make the diagnosis', () => {
  const rows = [
    {requirement:'C', status:'unmet'}, {requirement:'A', status:'insufficient', source:'host'},
    {requirement:'B', status:'satisfied', source:'laya'}, {requirement:'C',status:'satisfied'},
    {requirement:'invented',status:'unmet'},
  ]
  assert.deepEqual(retainRequestedCriteria({rate:0.9,criterionResults:rows}, ['A','B','C']), {rate:0.9,criterionResults:[rows[1],rows[2],{requirement:'C',status:'insufficient',source:'host',reason:'unanswered'}]})
  assert.deepEqual(retainRequestedCriteria({rate:0.9,criterionResults:rows}, []), {rate:0.9})
})

test('only a scoped product assertion can attribute a specific unmet clause', () => {
  const source = `import assert from 'node:assert/strict'
import {points} from '../src/points.mjs'
assert.equal(points(-10), -30)
assert.equal(1, 2)
`
  const call = (line, code = 'ERR_ASSERTION') => `not ok 1 - counterexample\n  ---\n  code: '${code}'\n  expected: -30\n  actual: -20\n  stack: |-\n    TestContext.<anonymous> (file:///tmp/checkcase/test/points.test.mjs:${line}:8)\n  ...`
  const verify = output => directProductAssertion(source, '/tmp/checkcase', 'test/points.test.mjs', ['src/points.mjs'], output)
  assert.equal(verify(call(3)), true)
  assert.equal(verify(call(4)), false)
  assert.equal(verify(call(3, 'ERR_MODULE_NOT_FOUND')), false)
  assert.deepEqual(hostCriterionFindings(['A','B'], 'counterexample', true).map(row=>row.status), ['insufficient','insufficient'])
  assert.deepEqual(hostCriterionFindings(['A'], 'counterexample', true), [{requirement:'A',status:'unmet',source:'host',detail:'counterexample'}])
  assert.equal(hostCriterionFindings(['A'], 'startup error', false)[0].status,'insufficient')
})
