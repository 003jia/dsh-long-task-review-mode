import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewerSelectionSchema, reviewerSettingsSchema} from '../src/reviewer-wire.ts'
import {parseSubagentVerdict, subagentReviewPrompt} from '../src/subagent-review.ts'
import {PLAN_TOOL_ALLOW} from '../src/plan-tools.ts'
import {apply as applyPlanGuard} from '../src/plan-guard.ts'

test('the planning guard restricts only registered global inspection tools', () => {
  let restricted
  applyPlanGuard({tools:{schemas:() => [{name:'read'},{name:'ls'},{name:'write'}], restrict: scope => {restricted = scope}}})
  assert.deepEqual(restricted, {allow:['read','ls']})
})

test('all inspection tools named in the read-only reviewer prompt are available to the child', () => {
  const prompt = subagentReviewPrompt({requirement: 'verify', output: 'ok', evidence: []})
  const tools = /READ-ONLY: you may use (.*?) to verify/.exec(prompt)[1].split(/,\s*| and /)
  assert.deepEqual(tools, ['read','glob','grep','ls','read_image'])
  for (const tool of tools) assert.ok(PLAN_TOOL_ALLOW.includes(tool), tool)
})

const legacySettings = {
  backend: 'laya', endpoint: 'https://api.typesafe.ai/v1/systemone', model: 'jev-latest',
  timeoutMs: 120000, codeEvidence: false,
}
const verdict = {rate: 0.72, dimensions: {coverage: 0.8, constraints: 0.7, evidence: 0.6}, confidence: 0.5,
  gap: 'evidence', criticalSatisfied: false, reason: 'Only two of three cited checks were re-run.'}

test('legacy reviewer settings parse with empty subagent defaults', () => {
  const parsed = reviewerSettingsSchema.parse(legacySettings)
  assert.equal(parsed.backend, 'laya')
  assert.equal(parsed.subagentProvider, '')
  assert.equal(parsed.subagentModelProvider, '')
  assert.equal(parsed.subagentModel, '')
})

test('a persisted job reviewer selection predating subagent fields still parses', () => {
  const parsed = reviewerSelectionSchema.parse({...legacySettings, credentialRef: 'TYPESAFE_API_KEY', revision: 'local-v1'})
  assert.equal(parsed.backend, 'laya')
  assert.equal(parsed.subagentProvider, '')
  assert.equal(parsed.subagentModelProvider, '')
  assert.equal(parsed.subagentModel, '')
})

test('subagent reviewer settings keep explicit provider, model provider and model', () => {
  const parsed = reviewerSettingsSchema.parse({...legacySettings, backend: 'subagent', subagentProvider: 'spawn',
    subagentModelProvider: 'zai-coding-cn', subagentModel: 'glm-5.3'})
  assert.equal(parsed.backend, 'subagent')
  assert.equal(parsed.subagentProvider, 'spawn')
  assert.equal(parsed.subagentModelProvider, 'zai-coding-cn')
  assert.equal(parsed.subagentModel, 'glm-5.3')
})

test('unknown backends and unknown fields stay rejected', () => {
  assert.equal(reviewerSettingsSchema.safeParse({...legacySettings, backend: 'cloud'}).success, false)
  assert.equal(reviewerSettingsSchema.safeParse({...legacySettings, surprise: true}).success, false)
})

test('subagent verdict parsing accepts plain JSON', () => {
  assert.deepEqual(parseSubagentVerdict(JSON.stringify(verdict)), verdict)
})

test('subagent verdict parsing tolerates a Markdown fence and surrounding prose', () => {
  assert.deepEqual(parseSubagentVerdict('Here is the verdict:\n```json\n' + JSON.stringify(verdict) + '\n```\n'), verdict)
  assert.deepEqual(parseSubagentVerdict('```\n' + JSON.stringify({...verdict, confidence: null}) + '\n```'), {...verdict, confidence: null})
})

test('subagent verdict parsing rejects malformed or out-of-range output', () => {
  assert.throws(() => parseSubagentVerdict('not json'), /不是有效 JSON/)
  assert.throws(() => parseSubagentVerdict(JSON.stringify({...verdict, dimensions: {coverage: 0.8}})), /缺少/)
  assert.throws(() => parseSubagentVerdict(JSON.stringify({...verdict, rate: 1.4})), /缺少/)
  assert.throws(() => parseSubagentVerdict(JSON.stringify({...verdict, gap: 'unknown'})), /缺少/)
})
