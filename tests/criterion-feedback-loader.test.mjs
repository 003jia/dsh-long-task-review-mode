import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import test from 'node:test'

test('native Loader returns only attributable item and overall criterion findings', () => {
  const env = {...process.env,ELECTRON_RUN_AS_NODE:'1'}
  delete env.NODE_TEST_CONTEXT
  const app = process.env.DSH_TEST_APP ?? '/Applications/DeepSeek Harness.app'
  const result = spawnSync(app + '/Contents/MacOS/DeepSeek Harness', [resolve(import.meta.dirname,'criterion-feedback-loader.mjs')], {env,encoding:'utf8',timeout:90000})
  assert.equal(result.status,0,result.error?.message ?? result.stdout + result.stderr)
})
