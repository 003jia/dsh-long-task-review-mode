import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
import test from 'node:test'
test('live parallel calls do not become unresolved historical actions',()=>{
 const app=process.env.DSH_TEST_APP??'/Applications/DeepSeek Harness.app'
 const r=spawnSync(resolve(app,'Contents/MacOS/DeepSeek Harness'),[resolve(import.meta.dirname,'parallel-calls.mjs')],{env:{...process.env,ELECTRON_RUN_AS_NODE:'1'},encoding:'utf8',timeout:30000})
 assert.equal(r.status,0,[r.error,r.stdout,r.stderr].filter(Boolean).join('\n'))
})
