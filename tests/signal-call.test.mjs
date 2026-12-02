import assert from 'node:assert/strict'
import test from 'node:test'
import {collectSignals} from '../src/laya/signal-call.ts'

test('one additional Laya request collects the questions for this task type', async () => {
  const sent = []
  const signals = await collectSignals('observe', 'execution', async questions => {
    sent.push(Object.keys(questions))
    return {correctness: {type: 'noul', noul: 0.9}}
  }, assert.fail)
  assert.deepEqual(sent, [['correctness', 'verification', 'consistency', 'closure', 'scope']])
  assert.deepEqual(signals, [{name: 'correctness', source: 'laya', rate: 0.9, confidence: null}])
})

test('a timed-out auxiliary call leaves observation best effort and propagates in gate mode', async () => {
  const warnings = []
  const fail = async () => { throw new Error('signal call timed out') }
  assert.equal(await collectSignals('observe', 'execution', fail, message => warnings.push(message)), undefined)
  assert.equal(warnings.length, 1)
  assert.match(warnings[0], /timed out/)
  await assert.rejects(collectSignals('gate', 'execution', fail, () => {}), /timed out/)
})

test('frozen exclusions omit only the retired questions and can avoid the signal call', async () => {
  const received = await collectSignals('observe','execution',async questions=>{
    assert.ok(questions.consistency)
    assert.equal(questions.correctness,undefined)
    return {consistency:{type:'noul',noul:0.25},correctness:{type:'noul',noul:0.7}}
  },()=>{},['correctness'])
  assert.deepEqual(received?.map(signal=>signal.name),['consistency'])
  assert.deepEqual(await collectSignals('observe','opinion',()=>assert.fail('signal call is unnecessary'),()=>{},
    ['consistency','closure','accuracy','actionability']),[])
})
