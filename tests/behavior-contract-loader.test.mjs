import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import test from 'node:test'

test('native Loader binds original requirements and checks actual behavior at item and final acceptance', () => {
  const env = { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
  // The host starts independent Node test processes; they are not children of the wrapping test runner.
  delete env.NODE_TEST_CONTEXT
  const result = spawnSync('/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness',
    [resolve(import.meta.dirname, 'behavior-contract-loader.mjs')], {
      env, encoding: 'utf8', timeout: 90000,
    })
  assert.equal(result.status, 0, result.error?.message ?? result.stdout + '\n' + result.stderr)
})
