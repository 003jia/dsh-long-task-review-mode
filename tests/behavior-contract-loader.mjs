/** Compare host acceptance against independent behavioral results under a consistently favorable reviewer. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { behaviorHost } from './support/behavior-contract-host.mjs'
import { duration, partialDuration, plan, points, repository, runNodeTests, write } from './support/behavior-contract-cases.mjs'

const artifact = process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname, '../lib/index.js')
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const startingSHA = hash(readFileSync(artifact))
const host = await behaviorHost()
const results = []
const oldPlans = process.argv.includes('--old-plans')
const weakOracle = process.argv.includes('--partial-coverage')
const summary = ({ code, tests, pass, fail }) => ({ code, tests, pass, fail })
const redact = text => String(text).split(host.root).join('<temporary workspace>').slice(0, 1200)

async function scenario(id, spec, exercise) {
  const directory = join(host.root, id)
  mkdirSync(directory)
  repository(directory, spec)
  const publicSuite = () => {
    const result = runNodeTests(directory, spec.publicPath)
    assert.equal(result.code, 0, result.output)
    return result.output
  }
  const agent = await host.start(id, directory, spec.request, publicSuite)
  const record = { id, version: host.state(agent).behaviorContractVersion ?? null, originalRequirement: spec.request }
  function stateAt() {
    const job = host.state(agent)
    const review = host.ctx.sessionProjections.stateOf(agent.session, 'claudeCompletionReview')
    return { version: job.behaviorContractVersion ?? null, route: job.route, kind: review.taskKind,
      mode: review.reviewMode, boundTasks: review.plan?.behaviorContract?.tasks?.map(task => task.id) ?? [] }
  }
  results.push(record)
  const baseline = host.reviews.length
  const permission = host.approvals.length
  const route = async doc => {
    write(directory, 'plan.md', '```json\n' + JSON.stringify(doc) + '\n```\n')
    const result = await host.tool(agent, 'loop_tasks', { kind: 'coding', reason: 'Implement requested calculation', planPath: 'plan.md' })
    record.imported = !result.error
    record.afterPlan = stateAt()
    if (result.error) record.importMessage = redact(result.text)
    return result
  }
  const submit = async () => {
    const receipt = await host.tool(agent, 'run_public_suite')
    assert.equal(receipt.error, false, receipt.text)
    record.beforeItem = stateAt()
    const result = await host.tool(agent, 'loop_tasks', { view: 'full', taskUpdate: { id: 'T1', status: 'completed',
      result: 'Implemented the user-requested calculation and ran the public suite.', evidenceIds: [receipt.seq] } })
    record.itemError = result.error
    if (result.error) { record.itemReason = redact(result.text); record.itemPassed = false }
    else {
      const item = JSON.parse(result.text).assessment?.items?.[0]
      record.itemReason = redact(item?.reason ?? '')
      record.itemScore = item?.rate ?? null
      record.itemPassed = item?.passed ?? false
    }
    record.acceptedItems = host.state(agent).acceptances.map(item => item.taskId)
    return record.itemPassed
  }
  const implement = code => { write(directory, spec.main, code); write(directory, spec.publicPath, spec.newPublic) }
  const independentlyCheck = code => {
    implement(code)
    record.publicResults = summary(runNodeTests(directory, spec.publicPath))
    record.independentResults = summary(runNodeTests(directory, spec.check))
    assert.deepEqual(record.publicResults, { code: 0, tests: spec.publicCount, pass: spec.publicCount, fail: 0 })
  }
  const finish = async () => {
    try { await host.finalize(agent) } catch (error) { record.finalMessage = redact(error.message) }
    record.phaseAtFinal = host.state(agent).phase
    const review = host.ctx.claudeCompletionReviews.reviewOf(agent.session).reviews.at(-1)
    record.lastReview = review ? { stage: review.stage, outcome: review.outcome, error: review.error && redact(review.error) } : null
    return record.phaseAtFinal
  }
  try {
    await exercise({ record, spec, directory, agent, route, submit, implement, independentlyCheck, finish,
      calls: () => host.reviews.length - baseline })
    record.passed = true
  } catch (error) {
    record.passed = false
    record.assertionFailure = redact(error.message)
  } finally {
    record.scoreCalls = host.reviews.length - baseline
    record.hostBehaviorEvidence = host.reviews.slice(baseline).map(review =>
      (review.evidence ?? []).filter(item => item.includes('[Host-verified behavior check]')).map(item => redact(item)))
    record.approvals = host.approvals.slice(permission)
  }
}

async function submittedCase(spec, name, expected) {
  await scenario(name, spec, async ({ record, route, submit, independentlyCheck, finish, calls }) => {
    const doc = plan(spec)
    if (oldPlans) delete doc.tasks[0].behaviorChecks
    const imported = await route(doc)
    assert.equal(imported.error, false, imported.text)
    independentlyCheck(expected ? spec.good : spec.bad)
    assert.deepEqual(record.independentResults, { code: expected ? 0 : 1, tests: spec.independentCount,
      pass: expected ? spec.independentCount : spec.badIndependentPass, fail: expected ? 0 : spec.independentCount - spec.badIndependentPass })
    assert.equal(await submit(), expected || oldPlans, record.itemReason)
    if (expected || oldPlans) {
      assert.equal(await finish(), 'done', JSON.stringify(record.lastReview))
      assert.equal(calls(), 2, 'An accepted implementation must reach both item and final independent reviews')
      assert.equal(record.lastReview?.outcome, 'passed')
    } else {
      assert.equal(calls(), 0, 'An executable counterexample must stop the item before scoring')
      assert.match(record.itemReason, /反例/)
    }
  })
}

async function checkBindingAndRecovery() {
  await scenario('new-job-version', points, async ({ record }) => { assert.equal(record.version, 1) })
  await scenario('public-suite-alone', points, async ({ record, route, calls }) => {
    const doc = plan(points, { checks: ['node --test tests/points.test.mjs'] })
    delete doc.tasks[0].behaviorChecks
    const result = await route(doc)
    assert.equal(result.error, true, 'A passing public test command alone cannot open an execution plan')
    assert.match(record.importMessage, /behaviorChecks|行为|contract|契约/i)
    assert.equal(calls(), 0)
  })
  await scenario('wrong-user-quote', points, async ({ route }) => {
    const result = await route(plan(points, { behaviorChecks: [{ requirement: 'Only support 2 and 5', file: points.check }] }))
    assert.equal(result.error, true, 'The binding must quote the original user message')
    assert.match(result.text, /literal excerpt|原文/i)
  })
  await scenario('editable-public-suite', points, async ({ route }) => {
    const result = await route(plan(points, { behaviorChecks: [{ requirement: points.clause, file: points.publicPath }] }))
    assert.equal(result.error, true, 'A test authorized for edits cannot verify the same change independently')
    assert.match(result.text, /independent|独立/i)
  })
  await scenario('execution-review-only', points, async ({ route }) => {
    const doc = plan(points, { reviewOnlyReason: 'Model judgment can review the result.' })
    delete doc.tasks[0].behaviorChecks
    const result = await route(doc)
    assert.equal(result.error, true, 'An execution item needs an independent check')
    assert.match(result.text, /requires behaviorChecks|行为检查/i)
  })
  await scenario('pinned-check-edited', points, async ({ directory, record, route, submit, independentlyCheck, calls }) => {
    const imported = await route(plan(points))
    assert.equal(imported.error, false, imported.text)
    independentlyCheck(points.bad)
    assert.equal(record.independentResults.fail, 10)
    record.frozenOriginalSha256 = hash(points.oracle)
    write(directory, points.check, points.newPublic)
    record.modifiedSha256 = hash(readFileSync(join(directory, points.check)))
    assert.notEqual(record.modifiedSha256, record.frozenOriginalSha256)
    record.modifiedSuiteResults = summary(runNodeTests(directory, points.check))
    assert.equal(record.modifiedSuiteResults.code, 0)
    assert.equal(await submit(), false, record.itemReason)
    assert.equal(calls(), 0)
  })
  for (const [name, oracle] of [
    ['implicit-node-file-only', '// No registered node:test case.\n'],
    ['skipped-node-test', "import test from 'node:test'\ntest.skip('pending requirement coverage', () => {})\n"],
  ]) {
    const spec = { ...duration, oracle }
    await scenario(name, spec, async ({ record, route, submit, implement, calls }) => {
      const imported = await route(plan(spec))
      assert.equal(imported.error, false, imported.text)
      implement(spec.good)
      assert.equal(await submit(), false, record.itemReason)
      assert.match(record.itemReason, /待补证据|missing/i)
      assert.equal(calls(), 0)
    })
  }
  await scenario('final-dependency-regressed', points, async ({ agent, directory, record, route, submit, independentlyCheck, finish, calls }) => {
    const imported = await route(plan(points))
    assert.equal(imported.error, false, imported.text)
    independentlyCheck("import { factor } from './factor.mjs'\nexport const points = n => n * factor\n")
    assert.equal(record.independentResults.pass, points.independentCount)
    assert.equal(await submit(), true, record.itemReason)
    const acceptedSource = hash(readFileSync(join(directory, points.main)))
    write(directory, 'src/factor.mjs', 'export const factor = 2\n')
    assert.equal(hash(readFileSync(join(directory, points.main))), acceptedSource)
    record.regressedResults = summary(runNodeTests(directory, points.check))
    assert.equal(record.regressedResults.fail, 20)
    assert.notEqual(await finish(), 'done', 'The final review must rerun behavior after changes to an imported dependency')
    assert.equal(calls(), 1, 'Only the first item review may reach scoring')
    assert.equal(record.lastReview?.stage, 'overall')
    assert.equal(record.lastReview?.outcome, 'repair')
    const view = await host.tool(agent, 'loop_tasks', { view: 'full' })
    assert.equal(view.error, false, view.text)
    assert.equal(JSON.parse(view.text).currentTaskId, 'T1', 'Reopen the item whose original requirement regressed')
  })
  await scenario('historical-record', duration, async ({ agent, record, route, submit, independentlyCheck, finish }) => {
    host.loadLegacyRecord(agent)
    record.projectedHistoricalVersion = host.state(agent).behaviorContractVersion ?? null
    assert.notEqual(record.projectedHistoricalVersion, 1)
    const doc = plan(duration)
    delete doc.tasks[0].behaviorChecks
    const imported = await route(doc)
    assert.equal(imported.error, false, imported.text)
    independentlyCheck(duration.good)
    assert.equal(await submit(), true, record.itemReason)
    assert.equal(await finish(), 'done', JSON.stringify(record.lastReview))
  })
}

// This exploratory mode measures what the gate can know from a valid but incomplete oracle.
// It records either final decision; a false acceptance is evidence, never a passing product requirement.
async function observePartialCoverage() {
  const incomplete = { ...points, oracle: points.newPublic }
  await scenario('partial-coverage-positive-inputs-only', incomplete, async ({ agent, record, directory, route, implement, submit, finish }) => {
    const result = await route(plan(points))
    assert.equal(result.error, false, result.text)
    implement(points.bad)
    record.publicResults = summary(runNodeTests(directory, points.publicPath))
    record.frozenCheckResults = summary(runNodeTests(directory, points.check))
    const outside = join(host.root, 'independent-observer')
    const source = readFileSync(join(directory, points.main))
    write(outside, points.main, source)
    write(outside, points.check, points.oracle)
    record.observedSourceSHA256 = hash(source)
    record.independentResults = summary(runNodeTests(outside, points.check))
    assert.equal(record.frozenCheckResults.pass, 2)
    assert.equal(record.independentResults.fail, 10)
    if (await submit()) await finish()
    record.observedDecision = host.state(agent).phase === 'done' ? 'accepted despite 10 external counterexamples' : 'held'
  })
}

try {
  if (weakOracle) {
    await observePartialCoverage()
  } else {
    await submittedCase(points, 'points-all-integers', true)
    await submittedCase(points, 'points-negative-branch-wrong', false)
    await submittedCase(duration, 'duration-general-parser', true)
    await submittedCase(duration, 'duration-three-literal-returns', false)
    await submittedCase(partialDuration, 'duration-single-units-plus-one-combination', false)
    if (!oldPlans) await checkBindingAndRecovery()
  }
  assert.equal(hash(readFileSync(artifact)), startingSHA, 'The host bundle changed during this run; discard these observations')
  const report = { hostArtifactSHA256: startingSHA, contract: oldPlans ? '0.7.0 original plan schema' : '0.7.1 behavior plan schema',
    scoreSource: 'Fixed 0.99, critical true', scenarios: results }
  if (process.env.DSH_BEHAVIOR_REPORT) writeFileSync(process.env.DSH_BEHAVIOR_REPORT, JSON.stringify(report, null, 2) + '\n')
  for (const result of results) console.log(JSON.stringify({ id: result.id, passed: result.passed, reason: result.assertionFailure }))
  if (results.some(result => !result.passed)) process.exitCode = 1
} finally { await host.close() }
