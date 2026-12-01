import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import test from 'node:test'

test('per-turn steps checkpoint a long task and still stop an ordinary conversation', () => {
  const app = process.env.DSH_TEST_APP ?? '/Applications/DeepSeek Harness.app'
  const run = spawnSync(resolve(app, 'Contents/MacOS/DeepSeek Harness'), [resolve(import.meta.dirname, 'turn-cap.mjs')], {
    env: {...process.env, ELECTRON_RUN_AS_NODE: '1'}, encoding: 'utf8', timeout: 30_000,
  })
  assert.equal(run.status, 0, [run.error, run.stdout, run.stderr].filter(Boolean).join('\n'))
})
