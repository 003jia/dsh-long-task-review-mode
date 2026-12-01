import {fileContentCheck} from './support/fixture-contract.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { feedbackCall } from './feedback-call.mjs'

const markdown = document => '# Task plan\n\n```json\n' + JSON.stringify(document) + '\n```\n'

/** Replay the two human requests from the SmartFav incident with an isolated workspace. */
export async function verifyImplementationHandoff({ctx, root, create, run, call, doc, stateOf, createUserMessage}) {
  const agent = await create('smartfav-analysis-to-implementation')
  const review = () => ctx.claudeCompletionReviews.reviewOf(agent.session)
  const userPlan = join(root, 'SmartFav-main/docs/plans/2026-11-28-development-plan.md')
  mkdirSync(dirname(userPlan), {recursive:true})
  writeFileSync(userPlan, '# 开发计划\nM1：为原收藏夹添加只读保护。\n')
  const old = {...doc, tasks:doc.tasks.map(task=>({...task,behaviorChecks:fileContentCheck(root,'分析','fixture.js','export const result = 42\n')})), goal:'分析 SmartFav 工程并输出整体结构构造', scope:'只读分析，不修改源码、配置、版本号或文档，不打包、不发布。'}
  const badRevision = markdown({...old, revision:2, changes:['转入下一轮']})
  const analysis = await run(agent, '分析一下当前项目，并给我输出架构图、功能图', [
    call('loop_tasks', {kind:'coding', reason:'只读分析项目架构'}),
    call('write', {file_path:'plan.md', content:markdown(old)}),
    call('loop_tasks', {planPath:'plan.md'}),
    call('write', {file_path:'plan.md', content:badRevision}),
    () => ({text:'已提交分析结果。'}),
  ], 'error')
  assert.equal(review().plan.document.goal, old.goal)
  assert.equal(analysis.phase, 'paused')
  await run(agent, '继续', [req=>feedbackCall(req,'continue','继续正在进行的分析。'),() => {
    assert.equal(ctx.longTasks.state(agent.session).jobId, analysis.jobId)
    assert.equal(review().plan.document.goal, old.goal)
    return {text:'请检查分析计划的修订记录。'}
  }], 'error')

  const request = '@' + userPlan + ' 选给当前版本打个 git 版本，然后按照这个开发计划执行下吧'
  const artifact = 'SmartFav-main/library-write-policy.js'
  const source = 'export const canWriteBookmark = owned => owned === true\n'
  const implementation = {...doc, goal:'建立 Git 基线并按开发计划执行 M1', scope:'实现原收藏夹只读保护',
    tasks:[{...doc.tasks[0], title:'实现 M1 写入策略', behaviorChecks:fileContentCheck(root,'按照这个开发计划执行',artifact,source), requirement:'交付并检查写入策略。', deliverables:[artifact], affectedPaths:[artifact]}]}
  let planPath, implementationId
  const result = await run(agent, request, [
    req=>feedbackCall(req,'new','现有任务交付架构分析，用户要求开始交付 M1 实现。','coding'),
    () => {
      const job = ctx.longTasks.state(agent.session)
      assert.notEqual(job.jobId, analysis.jobId, 'the development request must replace the analysis job without a manual end')
      implementationId = job.jobId
      assert.equal(review().requirement, request)
      assert.equal(review().plan, null)
      assert.deepEqual(review().receipts, {})
      return {name:'loop_tasks', args:{kind:'coding', reason:'执行用户引用的开发计划'}}
    },
    modelRequest => {
      const reply = stateOf(modelRequest)
      assert.ok(reply.implementationPlanPath, 'the model needs a fresh destination before its first write')
      planPath = reply.implementationPlanPath
      assert.notEqual(planPath, join(root, 'plan.md'))
      return {name:'loop_tasks', args:{planPath:'plan.md'}}
    },
    call('write', {file_path:'plan.md', content:'should never replace the analysis plan'}),
    () => ({name:'write', args:{file_path:planPath, content:markdown(old)}}),
    () => ({name:'loop_tasks', args:{planPath}}),
    () => ({name:'write', args:{file_path:planPath, content:markdown(implementation)}}),
    () => ({name:'loop_tasks', args:{planPath}}),
    () => {
      agent.steer(createUserMessage({source:{kind:'user'},content:[{type:'text',text:'请按开发计划执行'}]}))
      return {name:'write', args:{file_path:artifact, content:source}}
    },
    req=>feedbackCall(req,'continue','已经在实施该计划，同一任务继续。'),
    call('loop_tasks', {view:'full'}),
    modelRequest => {
      const receipt = stateOf(modelRequest).receipts.filter(item => item.text.includes('write: OK')).at(-1)
      assert.equal(ctx.longTasks.state(agent.session).jobId, implementationId)
      return {name:'loop_tasks', args:{taskUpdate:{id:'T01', status:'completed', result:'M1 策略已写入并核对。', evidenceIds:[receipt.id]}}}
    },
    () => ({text:'M1 策略已写入并核对。'}),
  ], 'completed', [/new implementation plan at/, /GUARD_DENIED.*loop_tasks.planPath/, /new revision 1 with the implementation goal/])
  assert.equal(result.phase, 'done')
  assert.equal(result.acceptances.length, 1)
  assert.ok(result.history.some(entry => entry.jobId === analysis.jobId && entry.phase === 'ended'))
  assert.equal(review().plan.document.revision, 1)
  assert.equal(review().plan.document.goal, implementation.goal)
  assert.equal(readFileSync(join(root, artifact), 'utf8'), source)
  assert.equal(readFileSync(join(root, 'plan.md'), 'utf8'), badRevision)
  assert.equal(readFileSync(userPlan, 'utf8'), '# 开发计划\nM1：为原收藏夹添加只读保护。\n')
  await ctx.sessions.flush(agent.session)
  const disk = await ctx.sessionPersistence.open(agent.id, 'read')
  try {
    const {events} = await disk.read()
    const plans = events.filter(e => e.type === 'user/message' && e.data.source.kind === 'laya-task-list' && e.data.source.plan)
    assert.deepEqual(plans.map(e => e.data.source.plan.document.goal), [old.goal, implementation.goal])
  } finally { await disk.close() }

  // Desktop can also deliver a human message as steering before the current turn ends.
  const running = await create('smartfav-steered-analysis')
  let runningId
  await run(running, '分析 SmartFav 的架构', [
    call('loop_tasks', {kind:'coding', reason:'只读分析代码'}),
    call('write', {file_path:'plan.md', content:markdown(old)}),
    call('loop_tasks', {planPath:'plan.md'}),
    () => {
      const current = ctx.longTasks.state(running.session)
      assert.equal(current.phase, 'active')
      runningId = current.jobId
      const paraphrase='结构梳理到这里就好，接下来把 M1 的原收藏夹写保护落到代码里。'
      running.steer(createUserMessage({source:{kind:'user'},content:[{type:'text',text:paraphrase}]}))
      return {name:'fixture_lookup',args:{}}
    },
    req=>feedbackCall(req,'new','架构梳理和交付代码是不同阶段。','coding'),
    () => {
      const current = ctx.longTasks.state(running.session)
      assert.notEqual(current.jobId, runningId)
      assert.equal(ctx.claudeCompletionReviews.reviewOf(running.session).requirement, '结构梳理到这里就好，接下来把 M1 的原收藏夹写保护落到代码里。')
      assert.equal(ctx.claudeCompletionReviews.reviewOf(running.session).plan, null)
      if (running.cancel) running.cancel({kind:'user'})
      else running.abort()
      return {text:'Checked the implementation handoff.'}
    },
  ], 'aborted')
}
