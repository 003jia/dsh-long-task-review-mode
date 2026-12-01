import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { codeEvidence } from '../src/loop/evidence.ts'

const identity = {GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid'}
const before = {GIT_AUTHOR_DATE: '2020-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2020-01-01T00:00:00Z'}
const since = Date.parse('2021-01-01T00:00:00Z')
const signal = () => AbortSignal.timeout(10000)
const git = (cwd, args, extra = {}) => execFileSync('git', ['-c', 'commit.gpgSign=false', ...args], {
  cwd, env: {...process.env, ...identity, ...extra}, encoding: 'utf8',
})
function workdir(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'lt-evidence-')))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  return dir
}
function repo(root, name) {
  const dir = join(root, name)
  mkdirSync(dir)
  git(dir, ['init', '-q'])
  return dir
}

test('each nested repository gets a diff against the parent of its first relevant job commit', async t => {
  const root = workdir(t), app = repo(root, 'app'), other = repo(root, '中文 目录')
  writeFileSync(join(app, 'a.js'), 'export const v = 1\n')
  git(app, ['add', '.']); git(app, ['commit', '-qm', 'base'], before)
  const base = git(app, ['rev-parse', 'HEAD']).trim()
  writeFileSync(join(app, 'a.js'), 'export const v = 2\n')
  git(app, ['commit', '-qam', 'change'])
  writeFileSync(join(other, 'b.js'), 'export const first = 1\n')
  git(other, ['add', '.']); git(other, ['commit', '-qm', 'first'])
  const text = await codeEvidence(root, ['app/a.js','中文 目录/b.js'], signal(), since)
  assert.ok(text.includes('[git diff '+base.slice(0,7)+'..worktree]'))
  assert.match(text, /-export const v = 1/)
  assert.match(text, /\+export const v = 2/)
  assert.match(text, /\[git diff 4b825dc\.\.worktree\]/)
  assert.match(text, /\+export const first = 1/)
})

test('an uncommitted deletion after startup is diffed against HEAD', async t => {
  const root = workdir(t), dir = repo(root, 'app')
  writeFileSync(join(dir, 'a.js'), 'export const removed = 1\n')
  git(dir, ['add', '.']); git(dir, ['commit', '-qm', 'base'], before)
  unlinkSync(join(dir, 'a.js'))
  assert.match(await codeEvidence(root, ['app/a.js'], signal(), since), /-export const removed = 1/)
})

test('a path outside any repository still supplies file text; external paths are excluded', async t => {
  const root = workdir(t), outside = workdir(t)
  writeFileSync(join(root, 'a.js'), 'plain\n')
  writeFileSync(join(outside, 'b.js'), 'PRIVATE SENTINEL\n')
  symlinkSync(outside, join(root, 'other'))
  const text = await codeEvidence(root, ['a.js', 'other/b.js', join(outside,'b.js')], signal(), since)
  assert.match(text, /\[file a\.js\]\nplain/)
  assert.doesNotMatch(text, /PRIVATE SENTINEL/)
})
