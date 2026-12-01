import assert from 'node:assert/strict'
import test from 'node:test'
import {checkApprovalPlan} from '../src/loop/checks.ts'

test('plan checks run directly only when the session already has full access',()=>{
 assert.equal(checkApprovalPlan('danger-full-access','never'),'direct')
 assert.equal(checkApprovalPlan('danger-full-access','ask'),'direct')
 assert.equal(checkApprovalPlan('workspace-write','never'),'denied')
 assert.equal(checkApprovalPlan('workspace-write','ask'),'ask')
 assert.equal(checkApprovalPlan('read-only','ask'),'ask')
 assert.equal(checkApprovalPlan(undefined,'never'),'denied')
 assert.equal(checkApprovalPlan(undefined,'ask'),'ask')
})
