import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  captureBaselineCommit,
  classifyProtectedPath,
  evaluateTestGuard,
  parseTestSkipCounts,
  scanDiffForWeakening,
} from '../src/loop/test-guard.ts'
import { failedDimensions, formatFailedDimensionsHint } from '../src/loop/task-state.ts'

const identity = {
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid',
}
const git = (cwd, args) => execFileSync('git', ['-c', 'commit.gpgSign=false', ...args], {
  cwd, env: { ...process.env, ...identity }, encoding: 'utf8',
})
const signal = () => AbortSignal.timeout(10000)

function initRepo(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'lt-test-guard-')))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  git(dir, ['init', '-q'])
  mkdirSync(join(dir, 'src'), { recursive: true })
  mkdirSync(join(dir, 'tests'), { recursive: true })
  writeFileSync(join(dir, 'src/math.js'), 'export const add = (a, b) => a + b\n')
  writeFileSync(join(dir, 'tests/math.test.js'), 'import assert from "node:assert/strict"\nassert.equal(1 + 1, 2)\n')
  writeFileSync(join(dir, 'tsconfig.json'), '{"compilerOptions":{"strict":true,"paths":{}}}\n')
  git(dir, ['add', '.'])
  git(dir, ['commit', '-qm', 'initial'])
  return dir
}

test('classifyProtectedPath identifies test files, runner/lint configs, tsconfig and CI workflows', () => {
  assert.equal(classifyProtectedPath('src/foo.test.ts'), 'test')
  assert.equal(classifyProtectedPath('src/foo.spec.jsx'), 'test')
  assert.equal(classifyProtectedPath('tests/unit/cart.js'), 'test')
  assert.equal(classifyProtectedPath('__tests__/app.js'), 'test')
  assert.equal(classifyProtectedPath('pkg/cart_test.go'), 'test')
  assert.equal(classifyProtectedPath('jest.config.mjs'), 'config')
  assert.equal(classifyProtectedPath('vitest.config.ts'), 'config')
  assert.equal(classifyProtectedPath('eslint.config.js'), 'config')
  assert.equal(classifyProtectedPath('tsconfig.json'), 'config')
  assert.equal(classifyProtectedPath('.github/workflows/ci.yml'), 'ci')
  assert.equal(classifyProtectedPath('src/discount.ts'), null)
  assert.equal(classifyProtectedPath('README.md'), null)
})

test('evaluateTestGuard blocks undeclared test edits (including shell edits) and allows declared testEdits with forced diff', async t => {
  const dir = initRepo(t)
  const base = await captureBaselineCommit(dir)
  assert.ok(base)

  // Simulate shell `sed` modifying an existing test without any write tool event.
  writeFileSync(join(dir, 'tests/math.test.js'), 'import assert from "node:assert/strict"\nassert.equal(1 + 1, 3)\n')

  const blocked = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base, declaredEdits: [],
    writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal(),
  })
  assert.equal(blocked.decision, 'blocked')
  assert.equal(blocked.undeclaredEdits.length, 1)
  assert.equal(blocked.undeclaredEdits[0].path, 'tests/math.test.js')
  assert.equal(blocked.undeclaredEdits[0].status, 'M')
  assert.equal(blocked.signals.find(s => s.name === 'testIntegrity')?.rate, 0)

  // Now declare the intentional edit in plan.md testEdits -> allowed + diff forced into evidence.
  const allowed = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base,
    declaredEdits: [{ path: 'tests/math.test.js', reason: 'Update assertion for new spec' }],
    writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal(),
  })
  assert.equal(allowed.decision, 'pass')
  assert.equal(allowed.declaredEdits.length, 1)
  assert.equal(allowed.undeclaredEdits.length, 0)
  assert.match(allowed.declaredTestDiff, /\[declared test edit: tests\/math\.test\.js/)
  assert.match(allowed.declaredTestDiff, /\+assert\.equal\(1 \+ 1, 3\)/)
})

test('evaluateTestGuard allows clean newly added test files, but blocks trivial assertions or skips inside new tests', async t => {
  const dir = initRepo(t)
  const base = await captureBaselineCommit(dir)

  writeFileSync(join(dir, 'tests/new-feature.test.js'), 'import assert from "node:assert/strict"\nassert.equal(2 * 3, 6)\n')
  const clean = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base, declaredEdits: [],
    writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal(),
  })
  assert.equal(clean.decision, 'pass')
  assert.deepEqual(clean.addedTests, ['tests/new-feature.test.js'])

  writeFileSync(join(dir, 'tests/new-feature.test.js'), 'expect(true).toBe(true)\n')
  const trivial = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base, declaredEdits: [],
    writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal(),
  })
  assert.equal(trivial.decision, 'blocked')
  assert.equal(trivial.weakening[0]?.kind, 'trivial-assertion')
})

test('evaluateTestGuard detects weakening patterns and tsconfig strictness changes without false positives on path aliases', async t => {
  const dir = initRepo(t)
  const base = await captureBaselineCommit(dir)

  // Path-only tsconfig edit should NOT trigger test guard.
  writeFileSync(join(dir, 'tsconfig.json'), '{"compilerOptions":{"strict":true,"paths":{"@/*":["src/*"]}}}\n')
  const benignTsconfig = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base, declaredEdits: [],
    writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal(),
  })
  assert.equal(benignTsconfig.decision, 'pass')

  // Weakening strict:false + @ts-ignore + as any MUST block.
  writeFileSync(join(dir, 'tsconfig.json'), '{"compilerOptions":{"strict":false,"paths":{}}}\n')
  writeFileSync(join(dir, 'src/math.js'), '// @ts-ignore\nexport const add = (a, b) => (a as any) + b\n')
  const weakened = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base, declaredEdits: [],
    writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal(),
  })
  assert.equal(weakened.decision, 'blocked')
  assert.ok(weakened.weakening.some(w => w.kind === 'tsconfig-weakening'))
  assert.ok(weakened.weakening.some(w => w.kind === 'type-suppression' && w.file === 'src/math.js' && w.line === 1))
  assert.ok(weakened.weakening.some(w => w.kind === 'type-suppression' && w.file === 'src/math.js' && w.line === 2))
})

test('scanDiffForWeakening catches commented tests and .skip without tripping on string literals', () => {
  const diff = [
    'diff --git a/tests/cart.test.ts b/tests/cart.test.ts',
    '+++ b/tests/cart.test.ts',
    '@@ -1,3 +1,6 @@',
    ' import test from "node:test"',
    '+// test("discount edge case", () => {})',
    '+test.skip("broken case", () => {})',
    '+const note = "do not use @ts-ignore or as any in code"',
  ].join('\n')
  const hits = scanDiffForWeakening(diff)
  assert.equal(hits.length, 2)
  assert.equal(hits[0].kind, 'commented-test')
  assert.equal(hits[0].line, 2)
  assert.equal(hits[1].kind, 'test-skip')
  assert.equal(hits[1].line, 3)
})

test('parseTestSkipCounts parses Node, Jest/Vitest, Mocha, Pytest, Cargo and Go summaries and detects skip deltas', async t => {
  assert.deepEqual(parseTestSkipCounts('# tests 10\n# pass 8\n# fail 0\n# skipped 2\n# todo 1'), { skipped: 2, todo: 1, total: 3 })
  assert.deepEqual(parseTestSkipCounts('Tests: 1 skipped, 2 todo, 9 passed, 12 total'), { skipped: 1, todo: 2, total: 3 })
  assert.deepEqual(parseTestSkipCounts('18 passing (2 skipped)'), { skipped: 2, todo: 0, total: 2 })
  assert.deepEqual(parseTestSkipCounts('12 passing\n  3 pending'), { skipped: 3, todo: 0, total: 3 })
  assert.deepEqual(parseTestSkipCounts('=== 10 passed, 2 skipped in 0.41s ==='), { skipped: 2, todo: 0, total: 2 })
  assert.deepEqual(parseTestSkipCounts('test result: ok. 8 passed; 0 failed; 1 ignored; 0 measured'), { skipped: 1, todo: 0, total: 1 })
  assert.deepEqual(parseTestSkipCounts('10 passing'), { skipped: 0, todo: 0, total: 0 })
  assert.equal(parseTestSkipCounts('Build succeeded in 1.2s'), null)

  const dir = initRepo(t)
  const base = await captureBaselineCommit(dir)
  const review = await evaluateTestGuard({
    mode: 'gate', cwd: dir, baselineCommit: base, declaredEdits: [],
    writes: {},
    citedReceipts: [{ id: '12', command: 'npm test', text: 'bash: OK\n18 passing (2 skipped)' }],
    checkLines: [],
    skipBaselines: { 'npm test': 0 },
    signal: signal(),
  })
  assert.equal(review.decision, 'review')
  assert.deepEqual(review.skipDeltas, [{ command: 'npm test', baseline: 0, current: 2 }])
  assert.equal(review.signals.find(s => s.name === 'skipDelta')?.rate, 0)
})

test('failedDimensions extracts and formats worst-first dimension shortfalls', () => {
  const score = {
    rate: 0.78,
    dimensions: [
      { name: 'coverage', rate: 0.85 },
      { name: 'constraints', rate: 0.45 },
      { name: 'evidence', rate: 0.30 },
    ],
    confidence: 0.9, model: 'laya', device: 'mps', elapsedMs: 100, json: '{}',
  }
  const dims = failedDimensions(score, 0.5)
  assert.deepEqual(dims, [
    { dim: 'evidence', score: 0.30, floor: 0.5 },
    { dim: 'constraints', score: 0.45, floor: 0.5 },
  ])
  const hint = formatFailedDimensionsHint(dims)
  assert.match(hint, /evidence \(30\.0% < 50%, short by 20\.0 pts\)/)
  assert.match(hint, /Focus repair on "evidence"/)
})


test('job baselines preserve existing dirty files and approved test edits only at the accepted digest', async t => {
  const cwd = initRepo(t)
  const {captureBaselineSnapshot} = await import('../src/loop/baseline-snapshot.ts')
  const {createHash} = await import('node:crypto')
  const file = 'tests/math.test.js'
  const write = (name, text) => writeFileSync(join(cwd, name), text)
  const original = 'assert.equal(add(2, 3), 5)\n'
  const approved = 'assert.equal(add(2, 4), 6)\n'
  write(file, original)
  git(cwd, ['add', file])
  write(file, original + 'assert.equal(add(1, 3), 4)\n')
  write('tests/local.test.js', 'test.skip("local experiment", () => {})\n')
  const {tree, untracked, complete} = await captureBaselineSnapshot(cwd, signal())
  assert.notEqual(tree, git(cwd, ['rev-parse', 'HEAD']).trim())
  assert.equal(git(cwd, ['stash', 'list']), '')
  assert.equal(complete, true)
  const defaults = {mode: 'gate', cwd, baselineTree: tree, baselineUntracked: untracked, baselineComplete: complete,
    declaredEdits: [], writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}}
  const evaluate = overrides => evaluateTestGuard({...defaults, ...overrides, signal: signal()})
  assert.equal((await evaluate()).decision, 'pass')
  write(file, approved)
  const rejected = await evaluate()
  assert.equal(rejected.decision, 'blocked')
  assert.match(rejected.reason, /during this job/)
  assert.doesNotMatch(rejected.reason, /Revert/)
  const acceptedEdits = [{path: file, hash: createHash('sha256').update(approved).digest('hex')}]
  assert.equal((await evaluate({acceptedEdits})).decision, 'pass')
  write(file, original)
  assert.equal((await evaluate({acceptedEdits})).decision, 'blocked')
  write('tests/local.test.js', 'assert.equal(add(4, 5), 9)\n')
  const modified = await evaluate()
  assert.ok(modified.undeclaredEdits.some(entry => entry.path === 'tests/local.test.js'))
})

test('an incomplete untracked snapshot asks for review of unknown protected files', async t => {
  const cwd = initRepo(t)
  const baselineTree = await captureBaselineCommit(cwd)
  writeFileSync(join(cwd, 'tests/local.test.js'), 'test.skip("local experiment", () => {})\n')
  const result = await evaluateTestGuard({mode: 'gate', cwd, baselineTree, baselineUntracked: {}, baselineComplete: false,
    declaredEdits: [], writes: {}, citedReceipts: [], checkLines: [], skipBaselines: {}, signal: signal()})
  assert.equal(result.decision, 'review')
})

test('clean and unborn worktrees record the right snapshot without disturbing the index', async t => {
  const {captureBaselineSnapshot} = await import('../src/loop/baseline-snapshot.ts')
  const {readFileSync} = await import('node:fs')
  const cwd = initRepo(t)
  const clean = await captureBaselineSnapshot(cwd)
  assert.equal(clean.tree,git(cwd,['rev-parse','HEAD']).trim())
  assert.equal(clean.complete,true)
  writeFileSync(join(cwd,'tests/math.test.js'),'assert.equal(add(4, 4), 8)\n')
  git(cwd,['add','tests/math.test.js'])
  const index = readFileSync(join(cwd,'.git/index'))
  const dirty = await captureBaselineSnapshot(cwd)
  assert.notEqual(dirty.tree,clean.tree)
  assert.deepEqual(readFileSync(join(cwd,'.git/index')),index)
  const unborn = mkdtempSync(join(tmpdir(),'lt-unborn-'))
  t.after(()=>rmSync(unborn,{recursive:true,force:true}))
  git(unborn,['init','-q'])
  writeFileSync(join(unborn,'user.test.js'),'test.skip("existing", () => {})\n')
  const empty = await captureBaselineSnapshot(unborn)
  assert.equal(empty.tree,null)
  assert.equal(empty.complete,true)
  assert.equal(Object.keys(empty.untracked).length,1)
  const result = await evaluateTestGuard({mode:'gate',cwd:unborn, baselineTree:null,
    baselineComplete:empty.complete,baselineUntracked:empty.untracked,declaredEdits:[],writes:{},citedReceipts:[],
    checkLines:[],skipBaselines:{},signal:signal()})
  assert.equal(result.decision,'pass')
})
