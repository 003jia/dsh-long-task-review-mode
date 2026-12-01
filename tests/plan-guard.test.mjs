import assert from 'node:assert/strict'
import test from 'node:test'
import {isPlanningProgram, isPlanPathArgument} from '../src/loop/planning-program.ts'

const plan = (tool, args) => `await tools.${tool}(${JSON.stringify(args)})`

test('planning programs accept write/edit with the DSH file_path key', () => {
  assert.equal(isPlanningProgram(plan('write', {file_path: 'plan.md', content: '# plan'}), 5000), true)
  assert.equal(isPlanningProgram(plan('edit', {file_path: 'plan.md', old_string: 'a', new_string: 'b'}), 5000), true)
  assert.equal(isPlanningProgram(`const result = ${plan('write', {file_path: 'docs/plan.md', content: 'x'})}; console.log(result)`, 5000), true)
})

test('planning programs keep accepting the legacy path key', () => {
  assert.equal(isPlanningProgram(plan('write', {path: 'plan.md', content: 'x'}), 5000), true)
  assert.equal(isPlanningProgram(plan('edit', {path: 'plans/plan.md', old_string: 'a', new_string: 'b'}), 5000), true)
})

test('planning programs reject writes to any other file', () => {
  assert.equal(isPlanningProgram(plan('write', {file_path: 'src/index.ts', content: 'x'}), 5000), false)
  assert.equal(isPlanningProgram(plan('edit', {file_path: 'plan.md.bak', old_string: 'a', new_string: 'b'}), 5000), false)
  assert.equal(isPlanningProgram(plan('write', {path: 'notes/plan.md.txt', content: 'x'}), 5000), false)
  assert.equal(isPlanningProgram(plan('write', {content: 'x'}), 5000), false)
  assert.equal(isPlanningProgram(plan('bash', {command: 'cat plan.md'}), 5000), false)
})

test('file_path wins over the legacy path key when both are present', () => {
  assert.equal(isPlanningProgram(plan('write', {path: 'plan.md', file_path: 'src/index.ts', content: 'x'}), 5000), false)
  assert.equal(isPlanningProgram(plan('write', {file_path: 'src/index.ts', path: 'plan.md', content: 'x'}), 5000), false)
  assert.equal(isPlanPathArgument({path: 'plan.md', file_path: 'src/index.ts'}), false)
  assert.equal(isPlanPathArgument({file_path: 'plan.md', path: 'src/index.ts'}), true)
})

test('the plan path argument accepts file_path and path but nothing else', () => {
  assert.equal(isPlanPathArgument({file_path: 'plan.md', content: ''}), true)
  assert.equal(isPlanPathArgument({file_path: 'docs/plan.md', content: ''}), true)
  assert.equal(isPlanPathArgument({path: 'plan.md', content: ''}), true)
  assert.equal(isPlanPathArgument({file_path: 'plan.md.backup'}), false)
  assert.equal(isPlanPathArgument({file_path: 42, path: 'plan.md'}), true)
  assert.equal(isPlanPathArgument({path: 42}), false)
  assert.equal(isPlanPathArgument(null), false)
  assert.equal(isPlanPathArgument({}), false)
})
