import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import test from 'node:test'

test('host checks decide execution items, the model advises and arbitration stays retired', () => {
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
  delete env.NODE_TEST_CONTEXT
  const result = spawnSync('/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness',
    [resolve(import.meta.dirname, 'decision-loader.mjs')], { env, encoding: 'utf8', timeout: 120000 })
  assert.equal(result.status, 0, result.error?.message ?? result.stdout + '\n' + result.stderr)
})
