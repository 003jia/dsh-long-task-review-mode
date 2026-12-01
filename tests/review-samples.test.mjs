import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {zstdCompressSync} from 'node:zlib'
import {samplesFromJournal} from './support/review-samples.mjs'

const score = {rate:.8, dimensions:[], gap:'none', criticalSatisfied:true, inputBytes:900, evidenceIncluded:2, evidenceTotal:2,
  json:JSON.stringify({answers:{critical:{probabilities:{satisfied:.9}},gap:{probabilities:{defect:.05}}}})}
const item = {id:'T1',taskType:'execution',requirement:'Fix it',result:'Fixed',evidenceIds:['7'],critical:true,passed:true,score}
const event = (review,seq=12) => JSON.stringify({type:'user/message',seq,data:{source:{kind:'laya-completion-review',review}}})
const review = {turn:3,assessedTaskIds:['T1'],evidence:['[7] bash: OK\n6 passing','[9] write: OK\nfile'],
  items:[item,{...item,id:'T2',evidenceIds:['9']}]}

test('one sample per assessed item with only its cited receipts',()=>{
  const [sample,...rest]=samplesFromJournal(['not json','null',event(review)],'session-12345678-example')
  assert.equal(rest.length,0)
  assert.equal(sample.id,'12345678-12-T1')
  assert.equal(sample.turn,3)
  assert.deepEqual(sample.request,{taskType:'execution',requirement:'Fix it',output:'Fixed',evidence:['bash: OK\n6 passing'],critical:true})
  assert.equal(sample.observed.criticalProbability,.9)
  assert.equal(sample.observed.defectProbability,.05)
  assert.equal(sample.label,null)
})

test('overall events, unscored items and malformed lines cannot manufacture labeled examples',()=>{
  const lines=[event({...review,assessedTaskIds:[]}),event({...review,items:[{...item,score:null}]}),event(null),'{}']
  assert.deepEqual(samplesFromJournal(lines,'12345678'),[])
})

test('missing or invalid model probabilities remain unknown and new signals are recoverable',()=>{
  const signals=[{name:'closure',source:'laya',rate:.6,confidence:.9}]
  const [sample]=samplesFromJournal([event({...review,items:[{...item,score:{...score,json:'bad',signals}}]})],'12345678')
  assert.equal(sample.observed.criticalProbability,null)
  assert.equal(sample.observed.defectProbability,null)
  assert.deepEqual(sample.observed.signals,signals)
})

test('the CLI reads concatenated journal frames and preserves independent labels on re-export',t=>{
  const root=mkdtempSync(join(tmpdir(),'review-export-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const path=join(root,'session.v4.jsonl.zstd'), out=join(root,'samples.json')
  const frames=[JSON.stringify({type:'session',id:'session-12345678-example'}),event(review)]
  writeFileSync(path,Buffer.concat(frames.map(line=>zstdCompressSync(Buffer.from(line+'\n')))))
  const run=()=>execFileSync(process.execPath,[join(import.meta.dirname,'../scripts/export-review-samples.mjs'),path,'--out',out])
  run()
  const [sample]=JSON.parse(readFileSync(out))
  assert.equal(sample.id,'12345678-12-T1')
  writeFileSync(out,JSON.stringify([{...sample,label:'bad',labelSource:'fixture annotation'}]))
  run()
  assert.equal(JSON.parse(readFileSync(out))[0].labelSource,'fixture annotation')
})
