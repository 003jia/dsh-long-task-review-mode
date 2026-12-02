import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { captureBaselineSnapshot } from '../src/loop/baseline-snapshot.ts'
import { evaluateTestGuard, scanAddedLine } from '../src/loop/test-guard.ts'

const identity = { GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid' }
const git = (cwd, args) => execFileSync('git', ['-c', 'commit.gpgSign=false', ...args], { cwd, env: { ...process.env, ...identity }, encoding: 'utf8' })
const guard = (input) => evaluateTestGuard({ mode: 'gate', writes: {}, editedPaths: [], citedReceipts: [], checkLines: [],
  skipBaselines: {}, ...input, signal: AbortSignal.timeout(15000) })

test('documentation quoting a compiler directive is not a suppression', () => {
  assert.equal(scanAddedLine('README.md', 1, '// @ts-ignore'), null)
  assert.equal(scanAddedLine('docs/guide.mdx', 4, '// eslint-disable-next-line'), null)
  assert.equal(scanAddedLine('src/app.ts', 9, '// @ts-ignore')?.kind, 'type-suppression')
})

test('the first observed run with skips and no baseline asks for review instead of passing', async () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'lt-fixes-')))
  try {
    const receipt = { id: '1', command: 'npm test', text: 'ℹ tests 10\nℹ pass 9\nℹ skipped 1' }
    const unknown = await guard({ cwd: dir, citedReceipts: [receipt], skipBaselines: {} })
    assert.equal(unknown.decision, 'review')
    assert.equal(unknown.skipDeltas[0]?.unknown, true)
    const known = await guard({ cwd: dir, citedReceipts: [receipt], skipBaselines: { 'npm test': 1 } })
    assert.equal(known.decision, 'pass')
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('overwriting an existing test in a non-git workspace is an undeclared modification', async () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'lt-fixes-nogit-')))
  try {
    mkdirSync(join(dir, 'tests'))
    writeFileSync(join(dir, 'tests/existing.test.mjs'), 'export const before = 1\n')
    const snapshot = await captureBaselineSnapshot(dir)
    assert.equal(snapshot.tree, null)
    assert.ok(Object.hasOwn(snapshot.untracked, 'tests/existing.test.mjs'))
    writeFileSync(join(dir, 'tests/existing.test.mjs'), 'export const after = 2\n')
    const result = await guard({ cwd: dir, baselineTree: null, baselineUntracked: snapshot.untracked,
      baselineComplete: snapshot.complete, writes: { 'tests/existing.test.mjs': 1 } })
    assert.equal(result.decision, 'blocked')
    assert.deepEqual(result.undeclaredEdits.map(entry => entry.path), ['tests/existing.test.mjs'])
    assert.match(result.reason, /during this job/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test('a new test file in a non-git workspace is still allowed, and the snapshot caps its list', async () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'lt-fixes-cap-')))
  try {
    mkdirSync(join(dir, 'tests'))
    for (const name of ['a', 'b', 'c']) writeFileSync(join(dir, 'tests/' + name + '.test.mjs'), 'export {}\n')
    const capped = await captureBaselineSnapshot(dir, undefined, 2)
    assert.equal(Object.keys(capped.untracked).length, 2)
    assert.equal(capped.complete, false)
    const added = await guard({ cwd: dir, baselineTree: null, baselineUntracked: {}, baselineComplete: false,
      writes: { 'tests/new.test.mjs': 1 } })
    writeFileSync(join(dir, 'tests/new.test.mjs'), 'export const value = 1\n')
    assert.deepEqual((await guard({ cwd: dir, baselineTree: null, baselineUntracked: {}, baselineComplete: false,
      writes: { 'tests/new.test.mjs': 1 } })).addedTests, ['tests/new.test.mjs'])
    assert.ok(added)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
