import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import test from 'node:test'

test('real DSH Loader enforces testGuard gate, skip borderline review, declared test diffs and failedDimensions', () => {
  const result = spawnSync('/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness', [resolve(import.meta.dirname, 'test-guard-loader.mjs')], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    encoding: 'utf8',
    timeout: 30000,
  })
  assert.equal(result.status, 0, result.stdout + '\n' + result.stderr)
})
