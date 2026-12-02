/** Real installed Loader captures the bound test, its result and the exact original clause. Model scores are controlled. */
import assert from 'node:assert/strict'
import {createHash, randomUUID} from 'node:crypto'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {behaviorHost} from './support/behavior-contract-host.mjs'
import {plan, points, repository, runNodeTests, write} from './support/behavior-contract-cases.mjs'

const clauses = [
  {id:'positive', requirement:'对正整数，返回输入的三倍。', input:2, expected:6},
  {id:'negative', requirement:'对负整数，返回输入的三倍。', input:-3, expected:-9},
  {id:'zero', requirement:'输入零时返回零。', input:0, expected:0},
].map(entry => ({...entry, file:'acceptance/' + entry.id + '.test.mjs'}))
const original = '修改 points(n) 积分换算，保留接口。' + clauses.map(entry => entry.requirement).join('') + '可以同步更新两个已有的正数样例。'
const implementation = "import {factor} from './factor.mjs'\nexport const points = n => n < 0 ? n * factor : n * 3\n"
const files = clauses.map(entry => entry.file)
const host = await behaviorHost(files)
const score = host.ctx.layaController.evaluateCompletion.bind(host.ctx.layaController)
host.ctx.layaController.evaluateCompletion = async req => ({...await score(req),
  criterionResults:[...req.criteria.map(requirement => ({requirement,status:'satisfied',source:'laya'})), {requirement:'unsolicited',status:'satisfied'}]})
const artifact = process.env.DSH_LONG_TASK_TEST_HOST ?? resolve(import.meta.dirname,'../lib/index.js')
const hash = () => createHash('sha256').update(readFileSync(artifact)).digest('hex')
const before = hash()
const cases = []

try {
  for (const mode of ['item-negative', 'overall-negative', 'correct', 'shared', 'unrelated', 'startup']) {
    const directory = join(host.root, mode)
    mkdirSync(directory)
    repository(directory, points)
    const checks = clauses.map(({requirement,file})=>({requirement,file}))
    if (mode === 'shared') checks[0].file = clauses[1].file
    for (const {id,file,input,expected} of clauses) {
      let code = "import {test} from 'node:test'\nimport assert from 'node:assert/strict'\nimport {points} from '../src/points.mjs'\n"
      code += id === 'negative' && mode === 'unrelated' ? "test('unrelated fixture',()=>assert.equal(1,2))\n"
        : "test('points(" + input + ")',()=>assert.equal(points(" + input + "), " + expected + "))\n"
      write(directory,file,id === 'negative' && mode === 'startup' ? 'const wrong = \n' : code)
    }
    const doc = plan(points, {requirement:original, behaviorChecks:checks})
    doc.goal = original
    write(directory,'plan.md','\x60\x60\x60json\n'+JSON.stringify(doc)+'\n\x60\x60\x60')
    const agent = await host.start(randomUUID(),directory,original,()=>runNodeTests(directory,points.publicPath).output)
    const begin = host.reviews.length
    const call = async (args) => {
      const reply = await host.tool(agent,'loop_tasks',args)
      assert.equal(reply.error,false,reply.text)
      return JSON.parse(reply.text)
    }
    await call({kind:'coding',reason:'Implement all three user clauses',planPath:'plan.md'})
    write(directory,points.main,implementation)
    write(directory,points.publicPath,points.newPublic)
    if (mode === 'item-negative' || mode === 'shared') write(directory,'src/factor.mjs','export const factor = 2\n')
    const receipt = await host.tool(agent,'run_public_suite')
    const first = await call({view:'full',taskUpdate:{id:'T1',status:'completed',result:'Implemented the points calculation and ran the existing suite.',evidenceIds:[receipt.seq]}})
    const item = first.assessment.items[0]
    const result = {mode, item:{passed:item.passed,criteria:item.criterionResults}}
    if (!['correct','overall-negative'].includes(mode)) {
      assert.equal(item.passed,false)
      assert.equal(host.reviews.length,begin)
      assert.deepEqual(item.criterionResults.map(row => row.requirement),clauses.map(entry=>entry.requirement))
      assert.ok(item.criterionResults.every(row => row.source === 'host' && row.status === (mode === 'item-negative' && row.requirement === clauses[1].requirement ? 'unmet' : 'insufficient')))
      assert.ok(item.criterionResults[1].detail.includes(clauses[1].file))
      assert.match(item.criterionResults[2].detail,/尚未单独判定/)
      if (mode === 'shared') assert.ok(item.criterionResults[0].detail.includes(clauses[1].file))
      else assert.match(item.criterionResults[0].detail,/已运行 acceptance\/positive/)
      if (mode === 'item-negative') assert.match(item.criterionResults[1].detail,/expected: -9[\s\S]*actual: -6/)
    } else {
      assert.equal(item.passed,true)
      assert.deepEqual(item.criterionResults.map(row => row.requirement),clauses.map(entry=>entry.requirement))
      assert.deepEqual(host.state(agent).acceptances.at(-1).criterionResults,item.criterionResults)
      if (mode === 'overall-negative') write(directory,'src/factor.mjs','export const factor = 2\n')
      await host.finalize(agent)
      const projection = host.ctx.sessionProjections.stateOf(agent.session,'claudeCompletionReview')
      const last = projection.reviews.at(-1)
      const full = mode === 'overall-negative' ? await call({view:'full'}) : null
      result.overall = {phase:host.state(agent).phase, outcome:last.outcome, currentTaskId:full?.currentTaskId ?? null, criteria:last.hostCriterionResults ?? last.score?.criterionResults}
      if (mode === 'overall-negative') {
        assert.equal(last.outcome,'repair')
        assert.equal(full.currentTaskId,'T1')
        assert.equal(host.reviews.length,begin+1)
        assert.deepEqual(result.overall.criteria.map(row=>row.requirement),clauses.map(entry=>entry.requirement))
        assert.deepEqual(result.overall.criteria.map(row=>row.status),['insufficient','unmet','insufficient'])
        assert.match(result.overall.criteria[1].detail,/expected: -9[\s\S]*actual: -6/)
        assert.match(result.overall.criteria[2].detail,/尚未单独判定/)
        assert.deepEqual(full.assessment.overall.criterionResults,result.overall.criteria)
        const updated = await call({view:'full',taskUpdate:{id:'T1',status:'in_progress',result:'Inspecting the recorded input -3',evidenceIds:[]}})
        assert.equal(updated.assessment.overall,undefined)
        assert.equal(updated.assessment.items[0].criterionResults,undefined)
        result.afterResubmission = {currentTaskId:updated.currentTaskId,oldOverallVisible:false,oldItemVisible:false}
      } else {
        assert.equal(result.overall.phase,'done')
        assert.equal(host.reviews.length,begin+2)
        assert.deepEqual(last.score.criterionResults,item.criterionResults)
      }
    }
    result.reviewerRequests = host.reviews.slice(begin).map(req => ({criteria:req.criteria,verifiedFiles:files.filter(file =>
      req.criterionEvidence?.some(value => req.evidence.includes(value) && value.includes('\n'+file+'\n')))}))
    for (const req of result.reviewerRequests) {
      assert.deepEqual(req.criteria, clauses.map(entry => entry.requirement))
      assert.deepEqual(req.verifiedFiles, files)
    }
    cases.push(result)
  }
  assert.equal(hash(), before)
  const report = {hostSHA256:before, scorer:'Controlled 99% positive scorer. The Loader, shell, approvals and Node tests are real.', cases}
  const json = JSON.stringify(report,null,2).replaceAll(host.root,'<temporary-workspace>') + '\n'
  if (process.argv[2]) writeFileSync(process.argv[2],json)
  console.log(cases.map(row=>row.mode+' passed').join('\n'))
} finally { await host.close() }
