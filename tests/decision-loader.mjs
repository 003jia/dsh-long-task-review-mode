/** Real Loader: host checks decide execution items, the model advises, and retired arbitration never finalizes. */
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { behaviorHost } from './support/behavior-contract-host.mjs'
import { duration, plan, points, repository, runNodeTests, write } from './support/behavior-contract-cases.mjs'

const results = []

async function scenario(id, options, exercise) {
  const host = await behaviorHost(undefined, options)
  try {
    await exercise(host)
    results.push({ id, ok: true })
  } catch (error) {
    results.push({ id, ok: false, error: String(error.message).slice(0, 700) })
    throw error
  } finally { await host.close() }
}

async function openJob(host, id, spec) {
  const directory = join(host.root, id)
  mkdirSync(directory)
  repository(directory, spec)
  const agent = await host.start(id, directory, spec.request, () => runNodeTests(directory, spec.publicPath).output)
  const route = async doc => {
    write(directory, 'plan.md', '```json\n' + JSON.stringify(doc) + '\n```\n')
    return host.tool(agent, 'loop_tasks', { kind: 'coding', reason: 'Implement the requested calculation', planPath: 'plan.md' })
  }
  const implement = code => { write(directory, spec.main, code); write(directory, spec.publicPath, spec.newPublic) }
  const submit = async () => {
    const receipt = await host.tool(agent, 'run_public_suite')
    assert.equal(receipt.error, false, receipt.text)
    return host.tool(agent, 'loop_tasks', { view: 'full', taskUpdate: { id: 'T1', status: 'completed',
      result: 'Implemented the requested calculation and ran the original suite.', evidenceIds: [receipt.seq] } })
  }
  const item = () => host.ctx.sessionProjections.stateOf(agent.session, 'claudeCompletionReview').assessments.T1
  return { directory, agent, route, implement, submit, item }
}

const advisory = { reviewerRole: 'advisory', hostDetectors: 'gate' }

await scenario('advisory-low-model-score-still-passes', { config: advisory, score: () => 0.4 }, async host => {
  const job = await openJob(host, 'adv-low', points)
  assert.equal((await job.route(plan(points))).error, false)
  job.implement(points.good)
  const submitted = await job.submit()
  assert.equal(submitted.error, false, submitted.text)
  const accepted = job.item()
  assert.equal(accepted?.passed, true)
  assert.equal(accepted?.basis, 'deterministic')
  assert.ok(accepted?.concerns?.some(text => text.includes('40.0%')), JSON.stringify(accepted?.concerns))
  await host.finalize(job.agent)
  assert.equal(host.state(job.agent).phase, 'done')
  assert.match(host.state(job.agent).reason, /复核意见/)
})

await scenario('advisory-survives-a-model-error', { config: advisory, score: () => { throw new Error('Laya timeout') } }, async host => {
  const job = await openJob(host, 'adv-error', points)
  assert.equal((await job.route(plan(points))).error, false)
  job.implement(points.good)
  assert.equal((await job.submit()).error, false)
  assert.equal(job.item()?.passed, true)
  assert.ok(job.item()?.concerns?.length)
  await host.finalize(job.agent)
  assert.equal(host.state(job.agent).phase, 'done')
})

let calls = 0
await scenario('retired-arbitration-keeps-68-percent-as-repair', { config: { reviewerRole: 'gate', hostDetectors: 'off' },
  score: () => (calls++ === 0 ? 0.99 : 0.68) }, async host => {
  const job = await openJob(host, 'gate-68', points)
  assert.equal((await job.route(plan(points))).error, false)
  job.implement(points.good)
  assert.equal((await job.submit()).error, false)
  await host.finalize(job.agent)
  const review = host.ctx.claudeCompletionReviews.reviewOf(job.agent.session).reviews.at(-1)
  assert.equal(review?.stage, 'overall')
  assert.equal(review?.outcome, 'repair')
  assert.notEqual(host.state(job.agent).phase, 'done')
})

const coverageSpec = { ...duration, request: duration.request + ' 另外 `8h0m3s` 返回 `28803`。', clause: '另外 `8h0m3s` 返回 `28803`' }

await scenario('clause coverage blocks the first submission, then becomes a review note', { config: advisory }, async host => {
  const job = await openJob(host, 'coverage-rounds', coverageSpec)
  assert.equal((await job.route(plan(coverageSpec))).error, false)
  job.implement(duration.good)
  const first = await job.submit()
  assert.match(first.text, /clause-literals/)
  assert.notEqual(job.item()?.passed, true)
  const second = await job.submit()
  assert.equal(second.error, false, second.text)
  assert.equal(job.item()?.passed, true)
})

await scenario('a declared coverage exemption is accepted and reported', { config: advisory }, async host => {
  const doc = plan(coverageSpec, { coverageExemptions: [
    { literal: '8h0m3s', reason: 'The public suite covers this input outside the frozen check.' },
    { literal: '28803', reason: 'Expected value of the public suite input.' },
  ] })
  const job = await openJob(host, 'coverage-exempt', coverageSpec)
  assert.equal((await job.route(doc)).error, false)
  job.implement(duration.good)
  assert.equal((await job.submit()).error, false)
  assert.equal(job.item()?.passed, true)
  assert.ok(JSON.stringify(host.reviews.at(-1)?.evidence ?? []).includes('coverage-exemption'))
})

await scenario('the cost budget uses the job snapshot prices', { config: advisory }, async host => {
  const job = await openJob(host, 'cost', points)
  const state = host.state(job.agent)
  const limits = { toolCalls: 1, minutes: 1, modelTokens: 1e9, cost: 1, assessments: 1, noProgress: 1 }
  const message = host.ctx.longTasks.budgetIssue({ ...state, inputTokens: 120000, outputTokens: 0, inputPerMillion: 10,
    outputPerMillion: 10, usageUnknown: false, budget: { limits, extra: {}, warned80: false } })
  assert.match(String(message), /按配置单价估算的费用达到预算/)
})

for (const result of results) console.log(JSON.stringify(result))
if (results.some(result => !result.ok)) process.exitCode = 1
