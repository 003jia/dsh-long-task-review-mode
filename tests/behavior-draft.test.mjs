import test from 'node:test'
import assert from 'node:assert/strict'
import {linkSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {behaviorCheckDirectory, isBehaviorCheckDraftPath} from '../src/loop/behavior-draft.ts'

test('pre-plan writes are scoped to ordinary verification files in the current job', t => {
  const root = mkdtempSync(join(tmpdir(),'long-task-checks-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const directory = behaviorCheckDirectory('job-1')
  const file = join(directory, 'bounds.test.mjs')
  const accepts = candidate => isBehaviorCheckDraftPath(root, 'job-1', candidate)
  assert.equal(accepts(file),true)
  assert.equal(accepts(join(directory, 'app.json')),false)
  assert.equal(accepts(join(behaviorCheckDirectory('job-2'),'bounds.test.mjs')),false)
  mkdirSync(join(root,directory),{recursive:true})
  writeFileSync(join(root,'deliverable.mjs'),'original')
  symlinkSync(join(root,'deliverable.mjs'),join(root,file))
  assert.equal(accepts(file),false)
  linkSync(join(root,'deliverable.mjs'),join(root,directory,'linked.test.mjs'))
  assert.equal(accepts(join(directory,'linked.test.mjs')),false)
})
