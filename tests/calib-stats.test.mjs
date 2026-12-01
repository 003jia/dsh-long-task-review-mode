import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {summarize} from './support/calib-stats.mjs'

test('separation and repeat spread count candidates, not model calls',()=>{
  const rows=[{label:'good',values:{critical:[.9,.8]}},{label:'good',values:{critical:[.7,.7]}},{label:'bad',values:{critical:[.3,.5]}}]
  const [stat]=summarize(rows)
  const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9)
  assert.equal(stat.name,'critical')
  assert.equal(stat.auc,1)
  assert.equal(stat.good.n,2);near(stat.good.mean,.775)
  assert.equal(stat.bad.n,1);near(stat.bad.mean,.4)
  near(stat.spread,.1)
})

test('ties count half, absent classes and missing readings remain unknown',()=>{
  const rows=[{label:'good',values:{a:[1],b:[.5]}},{label:'bad',values:{a:[1],b:[null,NaN]}},{label:null,values:{b:[0]}}]
  const [a,b]=summarize(rows)
  assert.equal(a.auc,.5);assert.equal(b.bad.mean,null);assert.equal(b.bad.n,0)
  assert.equal(b.auc,null);assert.deepEqual(summarize([]),[])
})

test('the public stress cohort has twelve independent bilingual cases in the required input range',()=>{
  const cases=JSON.parse(readFileSync(new URL('./fixtures/review-signals.json',import.meta.url),'utf8'))
  assert.equal(cases.length,12)
  assert.equal(new Set(cases.map(row=>row.id)).size,12)
  for(const language of ['en','zh']) assert.equal(cases.filter(row=>row.language===language).length,6)
  assert.equal(cases.filter(row=>row.label==='good' && row.request.taskType==='execution').length,4)
  for(const row of cases){
    assert.ok(['good','bad'].includes(row.label))
    const bytes=Buffer.byteLength(JSON.stringify(row.request))
    assert.ok(bytes>=2048 && bytes<=5120,row.id+' '+bytes)
    assert.ok(row.request.evidence.length>=3 && row.request.evidence.length<=6,row.id)
  }
})
