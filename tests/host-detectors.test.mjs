import assert from 'node:assert/strict'
import test from 'node:test'
import {failingReceipts, receiptFailed} from '../src/loop/receipt-check.ts'
import {stubFindings} from '../src/loop/stub-check.ts'
import {clauseLiterals, missingLiterals} from '../src/loop/clause-literals.ts'
import {orderItemEvidence} from '../src/loop/evidence-order.ts'
import {packCompletionState} from '../src/laya/budget.ts'

test('cited commands follow the latest outcome even when the cited run passed', () => {
  const receipts = {30:'bash: ERROR\n1 failing',45:'bash: OK\n13 passing',50:'bash: ERROR\nboom'}
  assert.deepEqual(failingReceipts({cited:['30'],receipts,commands:{30:'npm test',45:'npm test'}}), [])
  assert.deepEqual(failingReceipts({cited:['45'],receipts,commands:{45:'npm test',50:'npm  test'}}), [{id:'50',command:'npm test'}])
  assert.deepEqual(failingReceipts({cited:['30'],receipts,commands:{}}), [{id:'30',command:''}])
  assert.equal(receiptFailed('[check] npm test → exit 1\nerror'), true)
  assert.equal(receiptFailed('[check] npm test → exit 0'), false)
})

test('stub and deferral detection ignores deleted lines, test fixtures and completed wording', () => {
  assert.deepEqual(stubFindings({diff:`diff --git a/src/a.js b/src/a.js
+++ b/src/a.js
-// TODO: old
+function exportVcf() { throw new Error("未实现"); }
+// TODO: tune cache
+const html = '<input placeholder="搜索">';
diff --git a/tests/a.test.js b/tests/a.test.js
+++ b/tests/a.test.js
+throw new Error("not implemented")
`,result:'导出暂未实现，后续再补。'}).map(finding=>finding.kind), ['stub','todo','deferral'])
  assert.deepEqual(stubFindings({diff:'',result:'补上了之前未实现的导出'}),[])
  assert.equal(stubFindings({diff:'diff --git a/a.py b/a.py\n+++ b/a.py\n+raise NotImplementedError()',result:''})[0].kind,'stub')
})

test('named literals match complete inputs and ignore unspecified categories', () => {
  assert.deepEqual(clauseLiterals('0→"0:00"，59→"0:59"，60→"1:00"，3599→"59:59"').filter(x=>!x.includes(':')), ['0','59','60','3599'])
  assert.deepEqual(clauseLiterals('输入 `A01` 或 `B-222` 时均返回 `null`'),['A01','B-222','null'])
  assert.deepEqual(clauseLiterals('1900 年不是闰年，2000 年是闰年'),['1900','2000'])
  assert.deepEqual(clauseLiterals('正数、负数和零'),[])
  assert.deepEqual(clauseLiterals('导出文件以 UTF-8 BOM（EF BB BF）开头'),[])
  assert.deepEqual(missingLiterals(['0','59','60','3599'],['assert.equal(duration(60), "1:00")\nassert.equal(duration(120), "2:00")']),['0','59','3599'])
  assert.deepEqual(missingLiterals(['0','B-222'], ['60 + 1900; "B-222-extra"; 0.20']),['0','B-222'])
})

test('failed receipts and test diffs precede source under the reviewer input budget', () => {
  const testDiff = '[test diff]\n' + 'x'.repeat(300)
  const failures = ['[receipt 42] bash: ERROR']
  const evidence = orderItemEvidence({behavior:[],failures,checks:[],testDiffs:[testDiff],cited:[],code:'a'.repeat(9000),recent:[]})
  const result = packCompletionState({requirement:'Implement feature',output:'done',evidence},6000)
  assert.ok(JSON.stringify(result).includes('x'.repeat(300)))
  assert.ok(JSON.stringify(result).includes(failures[0]))
})
