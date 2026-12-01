import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { resolve } from 'node:path'

test('Claude Loop global tool & context discipline (1.11.0 port) enforces budgets, read memory, stats and long-task coexistence', () => {
  const r = spawnSync(
    '/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness',
    [resolve(import.meta.dirname, 'discipline-loop.mjs')],
    { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, encoding: 'utf8', timeout: 45000 },
  )
  assert.equal(r.status, 0, r.stdout + '\n' + r.stderr)
  console.log(r.stdout)
})
