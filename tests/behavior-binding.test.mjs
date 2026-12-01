import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { dshSource } from '../scripts/dsh-source.mjs'
import { bindBehaviorContract, verifyBehaviorContract } from '../src/loop/behavior-contract.ts'
import { behaviorPlanTemplate, parsePlan } from '../src/loop/plan-file.ts'

const sdk = createRequire(join(dshSource, 'packages/fs/fs-local/package.json'))
const { Context } = await import(sdk.resolve('@deepseek-ai/cordis'))
const { default: localFileSystem } = await import(sdk.resolve('@deepseek-ai/dsh-fs-local'))

async function workspace(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'dsh-frozen-contract-'))
  const ctx = new Context()
  t.after(async () => {
    await ctx.fiber.dispose()
    rmSync(cwd, { recursive: true, force: true })
  })
  await ctx.plugin(localFileSystem, { cwd }).await()
  function write(file, source) {
    mkdirSync(join(cwd, dirname(file)), { recursive: true })
    writeFileSync(join(cwd, file), source)
  }
  return { cwd, fs: ctx.fs, write, signal: AbortSignal.timeout(15000) }
}

test('a wrong-depth static import is corrected before freezing, including when implementation has not started', async t => {
  const { cwd, fs, write, signal } = await workspace(t)
  const job = 'points-job'
  const file = '.dsh/long-task/' + job + '/checks/points.test.mjs'
  const requirement = 'Triple every integer from -10 to 10.'
  const doc = parsePlan(behaviorPlanTemplate, 5)
  Object.assign(doc.tasks[0], { affectedPaths: ['src/points.mjs'], behaviorChecks: [{ requirement, file }] })
  const bind = () => bindBehaviorContract(fs, cwd, doc, requirement, signal, undefined, undefined, job)
  const source = path => "import test from 'node:test'\nimport assert from 'node:assert/strict'\n"
    + "import {points} from '" + path + "'\ntest('negative',()=>assert.equal(points(-3),-9))\n"
  write(file, source('../../../src/points.mjs'))
  await assert.rejects(bind(), error => error.message.includes("../../../src/points.mjs")
    && error.message.includes("is ../../../../src/points.mjs"))
  write(file, "import {points from '../../../../src/points.mjs'\n")
  await assert.rejects(bind(), /Fix JavaScript syntax/)
  write(file, source('../../../../src/points.mjs'))
  assert.equal(await fs.stat(await fs.resolve('src/points.mjs', { cwd }), signal), undefined)
  const frozen = await bind()
  assert.equal(frozen.tasks[0].checks[0].sha256, createHash('sha256').update(readFileSync(join(cwd, file))).digest('hex'))
  doc.tasks[0].affectedPaths = ['.']
  await assert.rejects(bind(), /must resolve to a workspace file or a declared future deliverable/)
})

test('a real feedback revision can replace only its named unfinished clause and keeps the original file hash', async t => {
  const { cwd, fs, write, signal } = await workspace(t)
  const template = parsePlan(behaviorPlanTemplate, 5)
  const approved = 'Keep zero points at zero.', unfinished = 'Double negative points.', feedback = 'Triple negative points.'
  const request = approved + ' ' + unfinished
  const makeTask = (id, requirement, file) => ({
    ...template.tasks[0], id, title: id, requirement, affectedPaths: ['src/points.mjs'], behaviorChecks: [{ file, requirement }],
  })
  const stable = 'acceptance/zero.test.mjs', oldFile = 'acceptance/double.test.mjs', newFile = 'acceptance/triple.test.mjs'
  const suite = (n, value) => "import test from 'node:test'\nimport assert from 'node:assert/strict'\n"
    + "import {points} from '../src/points.mjs'\ntest('points',()=>assert.equal(points(" + n + ")," + value + "))\n"
  write(stable, suite(0, 0))
  write(oldFile, suite(-2, -4))
  write(newFile, suite(-2, -6))
  const initial = { ...template, tasks: [makeTask('T1', approved, stable), makeTask('T2', unfinished, oldFile)] }
  const original = await bindBehaviorContract(fs, cwd, initial, request, signal)
  const stored = JSON.parse(JSON.stringify(original))
  const revision = { ...initial, revision: 2, changes: [{ revision: 2, reason: feedback, affectedTaskIds: ['T2'] }],
    tasks: [initial.tasks[0], makeTask('T2', feedback, newFile)] }
  const permission = { feedback, approvedTaskIds: new Set(['T1']) }
  const apply = (doc, authority) => bindBehaviorContract(fs, cwd, doc, request + ' ' + feedback, signal, stored, authority)
  await assert.rejects(apply(revision), /only be replaced/)
  await assert.rejects(apply(revision, { ...permission, feedback: 'Change its presentation.' }), /only be replaced/)
  await assert.rejects(apply(revision, { ...permission, approvedTaskIds: new Set(['T1','T2']) }), /only be replaced/)
  await assert.rejects(apply({ ...revision, changes: [{ ...revision.changes[0], affectedTaskIds: ['T1'] }] }, permission), /only be replaced/)
  await assert.rejects(apply({ ...revision, tasks: [revision.tasks[0], makeTask('T2', feedback, oldFile)] }, permission), /only be replaced/)
  const after = await apply(revision, permission)
  assert.deepEqual(after.tasks[0], original.tasks[0])
  assert.deepEqual(after.tasks[1].retiredChecks, original.tasks[1].checks)
  assert.notEqual(after.tasks[1].checks[0].sha256, original.tasks[1].checks[0].sha256)
  assert.deepEqual(Object.keys(await verifyBehaviorContract(fs, cwd, after, signal, 'T2')), [newFile])
  write(oldFile, suite(-2, -6))
  await assert.rejects(verifyBehaviorContract(fs, cwd, after, signal), /Frozen behavior check changed/)
  await assert.rejects(apply(revision, permission), /Restore the original frozen/)
})
