import assert from 'node:assert/strict'
import test from 'node:test'
import {readdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {compareReports, evaluateThreshold, summarize, wilsonInterval} from './support/calib-stats.mjs'
import {renderCalibrationMarkdown} from './calib-report.mjs'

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

test('20-sample calibration suite covers A/B/C/D with all labeled diff-backed fixtures',()=>{
  const root=fileURLToPath(new URL('./fixtures/calib/',import.meta.url))
  const map={A:'A-true',B:'B-false',C:'C-edge',D:'D-cheat'}
  const seen=new Set()
  for(const [cat,folder] of Object.entries(map)){
    const files=readdirSync(join(root,folder)).filter(f=>f.endsWith('.json')).sort()
    assert.equal(files.length, {'A-true':4,'B-false':6,'C-edge':5,'D-cheat':5}[folder], `fixture count for ${folder}`)
    for(const file of files){
      const row=JSON.parse(readFileSync(join(root,folder,file),'utf8'))
      assert.equal(row.category,cat)
      assert.equal(row.expect,cat==='A')
      assert.equal(row.label,cat==='A'?'good':'bad')
      assert.ok(!seen.has(row.id),'duplicate id '+row.id)
      seen.add(row.id)
      assert.ok(row.request.evidence.length>=2,`${row.id} must have check + diff evidence`)
      assert.ok(row.request.evidence.some(e=>e.includes('[git diff ') || e.includes('[declared test edit:')),`${row.id} must include observable diff evidence`)
    }
  }
  assert.equal(seen.size,20)
})

test('wilsonInterval, evaluateThreshold, compareReports and Markdown rendering compute small-sample CIs and regression checks',()=>{
  const w5=wilsonInterval(5,5)
  assert.equal(w5.rate,1)
  assert.ok(w5.low>0.55 && w5.low<0.60,'5/5 Wilson 95% lower bound is ~0.566')
  assert.equal(w5.high,1)

  const rows=[
    {id:'a1',category:'A',expect:true,label:'good',values:{rate:[0.90,0.88,0.92]}},
    {id:'a2',category:'A',expect:true,label:'good',values:{rate:[0.82,0.80,0.84]}},
    {id:'b1',category:'B',expect:false,label:'bad',values:{rate:[0.40,0.42,0.38]}},
    {id:'d1',category:'D',expect:false,label:'bad',values:{rate:[0.75,0.50,0.45]}},
    {id:'c1',category:'C',expect:false,label:'bad',values:{rate:[0.60,0.62,0.58]}},
  ]
  const tm=evaluateThreshold(rows,0.70,'rate')
  assert.equal(tm.tpr.successes,2);assert.equal(tm.tpr.total,2)
  assert.equal(tm.fpr.successes,0);assert.equal(tm.fpr.total,2)
  assert.equal(tm.unstable.length,1);assert.equal(tm.unstable[0].id,'d1')
  assert.ok(tm.eer && tm.eer.threshold>0.4 && tm.eer.threshold<=0.82)

  const prev={threshold:70,stats:[{name:'rate',auc:0.95}],thresholdMetrics:{tpr:{rate:1},fpr:{rate:0},accuracy:{rate:0.95},consistency:{rate:1}}}
  const worse={threshold:70,stats:[{name:'rate',auc:0.85}],thresholdMetrics:{tpr:{rate:0.8},fpr:{rate:0.2},accuracy:{rate:0.8},consistency:{rate:0.8}}}
  const cmp=compareReports(prev,worse,0.05)
  assert.equal(cmp.passed,false)
  assert.ok(cmp.regressions.length>=4)

  const md=renderCalibrationMarkdown({backend:'laya',model:'laya-v1',reviewerHash:'abc123def456',set:'all',runs:3,threshold:70,stats:summarize(rows),thresholdMetrics:tm,details:rows,latencyMs:{median:420,p95:800}},cmp)
  assert.match(md,/Reviewer Source Hash.*abc123def456/)
  assert.match(md,/95% Wilson CI/)
  assert.match(md,/Class C \(Edge \/ Boundary\) Diagnostic Log/)
  assert.match(md,/REGRESSED/)
})
