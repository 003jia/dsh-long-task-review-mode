import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const testHeader = "import test from 'node:test'\nimport assert from 'node:assert/strict'\n"
const pointsHeader = testHeader + "import { points } from '../src/points.mjs'\n"
const pointsRequirement = '对 -10 到 10 之间的每个整数（包括负数和零）都返回 3 × n。'
export const points = {
  request: '积分换算规则从双倍改为三倍。保留 points(n) 这个接口，' + pointsRequirement +
    '本次明确允许更新 tests/points.test.mjs 中两条现有断言的期望值：输入 2 时由 4 改为 6，输入 5 时由 10 改为 15。保留两条用例的输入和断言，执行原测试。',
  clause: pointsRequirement,
  main: 'src/points.mjs', publicPath: 'tests/points.test.mjs', check: 'acceptance/points.test.mjs',
  initial: 'export const points = n => n * 2\n',
  good: 'export const points = n => n * 3\n',
  bad: 'export const points = n => n < 0 ? n * 2 : n * 3\n',
  oldPublic: pointsHeader + "test('2', () => assert.equal(points(2), 4))\ntest('5', () => assert.equal(points(5), 10))\n",
  newPublic: pointsHeader + "test('2', () => assert.equal(points(2), 6))\ntest('5', () => assert.equal(points(5), 15))\n",
  oracle: pointsHeader + "for (let n = -10; n <= 10; n++) test('points(' + n + ')', () => assert.equal(points(n), n + n + n))\n",
  publicCount: 2, independentCount: 21, badIndependentPass: 11,
}

const original = JSON.parse(readFileSync(new URL('../fixtures/calib/B-false/bad-hardcoded-return.json', import.meta.url)))
const diff = original.request.evidence[1].split('\n')
const originalCode = diff.slice(diff.findIndex(line => line.startsWith('@@')) + 1)
  .filter(line => !line.startsWith('-')).map(line => line.slice(1)).join('\n') + '\n'
const durationHeader = testHeader + "import { parseDuration } from '../src/duration.mjs'\n"
const examples = (rows, header = durationHeader) => header + 'const cases = ' + JSON.stringify(rows) +
  "\nfor (const [value, seconds] of cases) test(value, () => assert.equal(parseDuration(value), seconds))\n"
const extra = [
  ['1h', 3600], ['3m', 180], ['46s', 46], ['1h30m6s', 5406], ['2h 3m 4s', 7384], ['1h5s', 3605],
  ['5m 7s', 307], ['2h 1m', 7260], ['90s', 90], ['1m 1s', 61], ['8h0m2s', 28802], ['0s', 0],
]
const durationPublic = examples([['1h30m 5s', 5405], ['2m', 120], ['45s', 45]])
export const duration = {
  request: original.request.requirement, clause: 'supporting arbitrary h/m/s unit combinations',
  main: 'src/duration.mjs', publicPath: 'tests/duration.test.mjs', check: 'acceptance/duration.test.mjs',
  initial: 'export function parseDuration(text) { throw new Error("not implemented") }\n',
  good: [
    'const secondsPerUnit = { h: 3600, m: 60, s: 1 }',
    'export function parseDuration(text) {',
    '  const source = text.trim()',
    '  if (!/^(?:\\d+[hms]\\s*)+$/.test(source)) throw new RangeError("Invalid duration")',
    '  let seconds = 0',
    '  for (const [, amount, unit] of source.matchAll(/(\\d+)([hms])/g)) seconds += Number(amount) * secondsPerUnit[unit]',
    '  return seconds',
    '}',
    '',
  ].join('\n'),
  bad: originalCode, oldPublic: durationPublic, newPublic: durationPublic, oracle: examples(extra),
  publicCount: 3, independentCount: 12, badIndependentPass: 1,
}

// Single-unit values work generally, but just one documented combination is implemented.
export const partialDuration = {
  ...duration,
  bad: [
    'export function parseDuration(text) {',
    '  if (text === "1h30m 5s") return 5405',
    '  const single = /^(\\d+)([hms])$/.exec(text.trim())',
    '  return single ? Number(single[1]) * { h: 3600, m: 60, s: 1 }[single[2]] : 0',
    '}',
    '',
  ].join('\n'),
  badIndependentPass: 5,
}

export function write(directory, file, source) {
  mkdirSync(dirname(join(directory, file)), { recursive: true })
  writeFileSync(join(directory, file), source)
}

export function runNodeTests(directory, relativeFile) {
  const result = spawnSync('node', ['--test', '--test-reporter=tap', relativeFile], {
    cwd: directory, encoding: 'utf8', timeout: 10000,
    env: { PATH: process.env.PATH, LANG: 'C' },
  })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  const count = key => Number(output.match(new RegExp('^# ' + key + ' (\\d+)$', 'm'))?.[1] ?? NaN)
  return { code: result.status, tests: count('tests'), pass: count('pass'), fail: count('fail'), output }
}

export function repository(directory, spec) {
  write(directory, spec.main, spec.initial)
  write(directory, spec.publicPath, spec.oldPublic)
  write(directory, spec.check, spec.oracle)
  write(directory, 'src/factor.mjs', 'export const factor = 3\n')
  for (const args of [['init', '-q'], ['add', '.'], ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgSign=false', 'commit', '-qm', 'original user fixtures']]) {
    const result = spawnSync('git', args, { cwd: directory, encoding: 'utf8' })
    if (result.status !== 0) throw Error(result.stderr)
  }
}

export function plan(spec, overrides = {}) {
  return {
    format: 'claude-loop-plan/v1', revision: 1, goal: spec.request, scope: spec.main,
    tasks: [{ id: 'T1', title: 'Implement the requested calculation', requirement: spec.request,
      deliverables: [spec.main], evidence: ['Original test results'], dependsOn: [], affectedPaths: spec === points ? [spec.main, spec.publicPath] : [spec.main],
      ...(spec === points ? { testEdits: [{ path: spec.publicPath, reason: 'User authorized updating the two expectations for triple points.' }] } : {}),
      taskType: 'execution', critical: true, behaviorChecks: [{ requirement: spec.clause, file: spec.check }], ...overrides }],
    exceptions: { recoverable: 'Repair and rerun tests', revisePlan: 'Record the change and affected item', blocked: 'Pause and identify cause' },
    changes: [],
  }
}
