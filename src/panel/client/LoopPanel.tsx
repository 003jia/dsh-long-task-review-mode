/** Right-sidebar Long-Task cockpit: job-truth status, in-place controls, live budgets and focused task checklist. */
import { signalLabel } from '../../client/signal-labels.ts'
import type { CriterionResult } from '../../laya/criterion-results.ts'
import type { HostCriterionResult } from '../../loop/criterion-feedback.ts'
import type { ReviewSignal } from '../../reviewer-signals.ts'
import { useState } from 'react'
import { Button, Modal, StateDot, type StateDotState } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsLocale, PropsRuntime, InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import {
  buildAcceptanceReport, downloadMarkdown, effectiveJobLimits, estimatedCostUsed, formatCompactCount,
  formatCostAmount, formatElapsedClock, formatReviewerSummary, formatStepDuration, jobLiveElapsedMs, useLiveNow, hasUncertainActions,
} from '../../client/format.ts'
import type { JobState, Request, Snapshot } from '../../wire.ts'
import type { LoopFlow, LoopPhase, LoopReview, LoopTaskReview, StickyNote } from '../types.ts'
import type { LoopKey } from './locales.ts'
import css from './LoopPanel.module.css'
import { ToolUsage } from './ToolUsage.tsx'

export interface LoopOpenInjected {
  openLoop(): void
}

export interface LoopPanelInjected {
  act?: ((request: Request) => Promise<Snapshot>) | undefined
}

type PanelProps = PropsRuntime<'sidebar.right.pane.tab'> & PropsLocale<'loopFlow'> & InjectFace<LoopPanelInjected>
type ToggleProps = PropsRuntime<'conversation.session.header.utilities'> & PropsLocale<'loopFlow'> & InjectFace<LoopOpenInjected>

const terminalPhases: readonly LoopPhase[] = ['done', 'aborted', 'blocked', 'error', 'limited', 'interrupted']
const failedPhases: readonly LoopPhase[] = ['aborted', 'blocked', 'error', 'interrupted']

/** Retained export for standalone compatibility; no longer registered when Mode owns the header capsule. */
export function LoopToggle({ openLoop, t, useProjection }: ToggleProps) {
  const job = useProjection('long-task-job')
  if (!job?.jobId) return null
  return (
    <button className={css.toggle} type="button" onClick={openLoop} aria-label={t('toggle')} title={t('toggle')} data-loop-toggle>
      <span aria-hidden="true">↻</span><span>{t('loopLabel')}</span>
    </button>
  )
}

function percentage(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`
}

function outcomeKey(outcome: LoopReview['outcome']): LoopKey {
  if (outcome === 'progress') return 'reviewProgress'
  if (outcome === 'borderline') return 'reviewBorderline'
  return outcome === 'passed' ? 'reviewPassed' : outcome === 'repair' ? 'reviewRepair'
    : outcome === 'blocked' ? 'reviewBlocked' : 'reviewError'
}

function deriveCockpitStatus(
  job: JobState | undefined,
  flow: LoopFlow | undefined,
  waitingUser: boolean,
  t: PropsLocale<'loopFlow'>['t'],
): { dot: StateDotState; label: string; tone: 'active' | 'done' | 'warn' | 'error' | 'idle' } {
  if (job?.jobId) {
    if (job.planAwaitingConfirmation) return { dot: 'warning', label: t('awaitingPlanConfirm'), tone: 'warn' }
    if (job.phase === 'paused') return { dot: 'warning', label: t('jobPaused'), tone: 'warn' }
    if (job.phase === 'blocked') return { dot: 'error', label: t('blocked'), tone: 'error' }
    if (job.phase === 'done') {
      const accepted = job.route === 'coding' ? job.reviewEnabled : job.nonCodingMode === 'independent'
      return { dot: 'done', label: t(accepted ? 'jobAccepted' : 'done'), tone: 'done' }
    }
    if (job.phase === 'ended') return { dot: 'idle', label: t('jobEnded'), tone: 'idle' }
    if (job.phase === 'active') {
      if (waitingUser) return { dot: 'warning', label: t('waiting'), tone: 'warn' }
      if (flow?.phase === 'assessing') return { dot: 'ongoing', label: t('assessing'), tone: 'active' }
      if (flow?.phase === 'tools') return { dot: 'ongoing', label: t('tools'), tone: 'active' }
      if (flow?.phase === 'model') return { dot: 'ongoing', label: t('model'), tone: 'active' }
      return { dot: 'ongoing', label: t('jobRunning'), tone: 'active' }
    }
  }
  const terminal = flow !== undefined && terminalPhases.includes(flow.phase)
  if (waitingUser && !terminal) return { dot: 'warning', label: t('waiting'), tone: 'warn' }
  const phase = flow?.phase ?? 'idle'
  if (phase === 'done') return { dot: 'done', label: t('done'), tone: 'done' }
  if (phase === 'error' || phase === 'blocked') return { dot: 'error', label: t(phase), tone: 'error' }
  if (phase === 'limited') return { dot: 'warning', label: t('limited'), tone: 'warn' }
  if (phase === 'idle' || phase === 'aborted' || phase === 'interrupted') return { dot: 'idle', label: t(phase), tone: 'idle' }
  return { dot: 'ongoing', label: t(phase), tone: 'active' }
}

type TaskVisualState = 'passed' | 'repair' | 'awaiting' | 'working' | 'unstarted'

interface EnrichedTaskItem extends LoopTaskReview {
  criteria?: (CriterionResult | HostCriterionResult)[] | undefined
  visual: TaskVisualState
  staleScore: boolean
}

function mergeChecklistItems(
  flow: LoopFlow | undefined,
  job: JobState | undefined,
  latestReview: LoopReview | undefined,
  reviewCurrent: boolean,
): EnrichedTaskItem[] {
  const tasks = flow?.tasks ?? []
  const acceptedById = new Map((job?.acceptances ?? []).map(a => [a.taskId, a]))
  const invalidated = new Set([...(job?.revalidating ?? []), ...(job?.changes.map(c => c.taskId) ?? [])])
  return tasks.map(task => {
    const judged = latestReview?.items?.find(item =>
      item.id === task.id
      && item.status === task.status
      && item.title === task.title
      && item.requirement === task.requirement
      && item.result === task.result
      && JSON.stringify(item.evidenceIds) === JSON.stringify(task.evidenceIds))
    const durableAccepted = !invalidated.has(task.id) ? acceptedById.get(task.id) : undefined
    const passed = Boolean((judged?.passed && !invalidated.has(task.id)) || durableAccepted)
    const score = judged?.score ?? (durableAccepted?.score != null ? { rate: durableAccepted.score, signals: durableAccepted.signals } : null)
    const basis = durableAccepted?.basis ?? judged?.basis
    const concerns = durableAccepted?.concerns ?? judged?.concerns
    const hostFindings = durableAccepted?.hostFindings ?? judged?.hostFindings
    const reason = judged?.reason ?? ''
    const reused = Boolean(judged?.reused || (!judged && durableAccepted))
    const failedDimensions = judged?.failedDimensions
    const testGuard = judged?.testGuard ?? durableAccepted?.testGuard
    const staleScore = Boolean(judged?.score && !reviewCurrent && !durableAccepted)
    const freshDiagnosis = reviewCurrent && judged
      && (!invalidated.has(task.id) || (!judged.passed && job?.revalidating.includes(task.id)))
    const criteria = (freshDiagnosis ? judged.hostCriterionResults ?? judged.score?.criterionResults : undefined)
      ?? durableAccepted?.criterionResults
    let visual: TaskVisualState = 'unstarted'
    if (passed) visual = 'passed'
    else if (freshDiagnosis && judged.hostCriterionResults?.some(row => row.status === 'unmet')) visual = 'repair'
    else if (testGuard?.decision === 'blocked' || testGuard?.decision === 'review') visual = 'repair'
    else if (freshDiagnosis && judged.basis === 'deterministic') visual = 'repair'
    else if (score !== null && !staleScore) visual = 'repair'
    else if (task.status === 'completed') visual = 'awaiting'
    else if (task.status === 'in_progress') visual = 'working'
    return { ...task, passed, basis, concerns, hostFindings, reason, score, reused, failedDimensions, testGuard, criteria, visual, staleScore }
  })
}

export function LoopPanel({ sessionId, useProjection, useSession, useSessionStatus, useTabInfo, act, t }: PanelProps) {
  const job = useProjection('long-task-job')
  const flow = useProjection('claude-loop-flow')
  const usage = useProjection('claude-loop-tool-usage')
  const stickyView = useProjection('claude-loop-sticky')
  const waitingUser = useSessionStatus(snapshot => snapshot.get(sessionId)?.pendingInteraction !== undefined)
  const { tab } = useTabInfo()
  const openState = useSession(session => session.openState)

  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [detailsModalOpen, setDetailsModalOpen] = useState(false)
  const [extendOpen, setExtendOpen] = useState(false)
  const [extTools, setExtTools] = useState('')
  const [extMinutes, setExtMinutes] = useState('')
  const [extTokens, setExtTokens] = useState('')
  const [extCost, setExtCost] = useState('')
  const [extAssessments, setExtAssessments] = useState('')
  const [stickyEditing, setStickyEditing] = useState(false)
  const [stickyCurrent, setStickyCurrent] = useState('')
  const [stickyNext, setStickyNext] = useState('')
  const [stickyBlocked, setStickyBlocked] = useState('')

  const rawSticky = stickyView?.note ?? null
  const hasRunningStep = Boolean(flow?.steps.some(step => step.endedAt === null))
  const liveClockEnabled = Boolean(job?.phase === 'active' || hasRunningStep || rawSticky !== null)
  const now = useLiveNow(liveClockEnabled)
  const activeSticky: StickyNote | null = rawSticky && rawSticky.updatedAt > 0 && rawSticky.ttlMs > 0 && now - rawSticky.updatedAt < rawSticky.ttlMs
    ? rawSticky
    : null

  const cockpitStatus = deriveCockpitStatus(job, flow, waitingUser, t)
  const hasActiveJob = Boolean(job?.jobId)
  const canEditSticky = Boolean(act && hasActiveJob && ['active', 'paused', 'blocked'].includes(job?.phase ?? ''))
  const isEmpty = !hasActiveJob && !activeSticky && (flow === undefined || flow.turn === null)

  const sameJob = !flow?.jobId || !job?.jobId || flow.jobId === job.jobId
  const currentReviews = sameJob ? flow?.reviews ?? [] : []
  const latestReview = currentReviews.at(-1)
  const reviewCurrent = latestReview !== undefined && (flow?.taskSeq == null || latestReview.seq >= flow.taskSeq)
  const items = mergeChecklistItems(sameJob ? flow : undefined, job, latestReview, reviewCurrent)
  const verifiedCount = items.filter(item => item.passed).length
  const currentTask = items.find(item => !item.passed)

  const reviewerText = job?.jobId
    ? formatReviewerSummary(job, {
        routing: t('routingPending'),
        nonCoding: t('nonCodingDirect'),
        selfReview: t('primaryReview'),
        subagentReviewer: t('subagentReviewer'),
      })
    : ''

  const runJobAction = async (op: 'pause' | 'resume' | 'acknowledge') => {
    if (!act || !job?.jobId) return
    setBusy(true)
    setActionError('')
    try {
      await act(op === 'resume' ? { op: 'resumeTurn', sessionId, jobId: job.jobId } : { op, sessionId })
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const hasPositiveExtension = [extTools, extMinutes, extTokens, extCost, extAssessments].some(v => Number(v) > 0)
  const submitExtend = async () => {
    if (!act || !hasPositiveExtension) return
    setBusy(true)
    setActionError('')
    try {
      await act({
        op: 'extend',
        sessionId,
        ...(Number(extTools) > 0 ? { toolCalls: Math.trunc(Number(extTools)) } : {}),
        ...(Number(extMinutes) > 0 ? { minutes: Number(extMinutes) } : {}),
        ...(Number(extTokens) > 0 ? { modelTokens: Math.trunc(Number(extTokens)) } : {}),
        ...(Number(extCost) > 0 ? { cost: Number(extCost) } : {}),
        ...(Number(extAssessments) > 0 ? { assessments: Math.trunc(Number(extAssessments)) } : {}),
      })
      setExtendOpen(false)
      setExtTools(''); setExtMinutes(''); setExtTokens(''); setExtCost(''); setExtAssessments('')
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const handleExportReport = () => {
    if (!job?.jobId) return
    const md = buildAcceptanceReport(job, cockpitStatus.label, reviewerText, Date.now(), {
      heading: t('reportHeading'),
      jobId: t('reportJobId'),
      status: t('reportStatus'),
      routeAndReviewer: t('reportRoute'),
      threshold: t('threshold'),
      elapsed: t('reportElapsed'),
      toolCalls: t('reportTools'),
      tokens: t('reportTokens'),
      cost: t('reportCost'),
      testGuard: t('reportTestGuard'),
      assessments: t('reportAssessments'),
      acceptedHeading: t('reportAccepted'),
      none: t('reportNone'),
      changesHeading: t('reportChanges'),
      reasonHeading: t('reason'),
      advisoryHeading:t('advisoryHeading'), decisionName:basis=>t(`decision_${basis}`),
      criterionLabel: key => t(key),
      pathsLabel: t('reportPaths'), signalHeading:t('signalReports'), signalName:name => signalLabel(name,t),
    }, flow)
    downloadMarkdown(`long-task-${job.jobId}.md`, md)
  }

  const openStickyEditor = () => {
    setActionError('')
    setStickyCurrent(activeSticky?.current ?? '')
    setStickyNext(activeSticky?.next ?? '')
    setStickyBlocked(activeSticky?.blocked ?? '')
    setStickyEditing(true)
  }

  const submitSticky = async () => {
    if (!act) return
    setBusy(true)
    setActionError('')
    try {
      await act({
        op: 'setSticky',
        sessionId,
        current: stickyCurrent.trim(),
        next: stickyNext.trim(),
        blocked: stickyBlocked.trim(),
      })
      setStickyEditing(false)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const clearSticky = async () => {
    if (!act) return
    setBusy(true)
    setActionError('')
    try {
      await act({ op: 'clearSticky', sessionId })
      setStickyEditing(false)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const showCompletionBanner = Boolean(
    (job?.phase === 'done' && (job.route === 'coding' ? job.reviewEnabled : job.nonCodingMode !== 'direct'))
    || (!job?.jobId && latestReview?.stage === 'overall' && latestReview.outcome === 'passed' && flow?.phase === 'done'),
  )

  return (
    <aside className={css.panel} aria-label={t('title')} data-loop-panel data-job-phase={job?.phase ?? 'none'}>
      <header className={css.stickyHeader}>
        <div className={css.headerMain}>
          <span className={css.brandGlyph} data-spinning={cockpitStatus.tone === 'active' || undefined} aria-hidden="true">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.2 8a5.2 5.2 0 0 1-8.9 3.65M2.8 8a5.2 5.2 0 0 1 8.9-3.65" />
              <path d="M12.2 2.4v2.3H9.9M3.8 13.6v-2.3h2.3" />
            </svg>
          </span>
          <h2>{t('title')}</h2>
          {flow?.turn != null && <span className={css.turnBadge}>{t('turn')} {flow.turn}</span>}
        </div>
        <button className={css.close} type="button" onClick={() => tab.actions.close()} aria-label={t('closePanel')}>
          ×
        </button>
      </header>

      <section className={css.statusCard} data-tone={cockpitStatus.tone}>
        <div className={css.statusRow} role="status" aria-live="polite">
          <StateDot state={cockpitStatus.dot} size={cockpitStatus.dot === 'ongoing' ? 12 : 9} />
          <strong className={css.statusLabel}>{cockpitStatus.label}</strong>
          <div className={css.statusPills}>
            {job?.testGuard && job.testGuard !== 'off' && (
              <span className={css.guardTag} data-mode={job.testGuard} title={t('testGuardLabel')}>
                {t('testGuardLabel')} · {job.testGuard}
              </span>
            )}
            {reviewerText && <span className={css.reviewerTag}>{reviewerText}</span>}
          </div>
        </div>
        {job?.reason && <p className={css.statusReason}>{job.reason}</p>}
        {job && hasUncertainActions(job, flow) && (
          <p className={css.warnCallout} role="alert">{t('uncertainNotice')}</p>
        )}
        {job && job.changes.length > 0 && (
          <p className={css.warnCallout}>
            {t('changedNotice')}: <code>{job.changes.map(c => c.taskId).join(', ')}</code>
          </p>
        )}
        {act && job?.jobId && (
          <div className={css.actionBar}>
            {(job.phase === 'paused' || job.phase === 'blocked') && (
              <Button disabled={busy} onClick={() => void runJobAction('resume')}>
                {t(job.planAwaitingConfirmation ? 'confirmAndContinue' : 'continueTask')}
              </Button>
            )}
            {job.phase === 'active' && (
              <Button variant="outline" disabled={busy} onClick={() => void runJobAction('pause')}>
                {t('pauseTask')}
              </Button>
            )}
            {hasUncertainActions(job, flow) && (
              <Button variant="outline" disabled={busy} onClick={() => void runJobAction('acknowledge')}>
                {t('ackUncertain')}
              </Button>
            )}
            {['active', 'paused', 'blocked'].includes(job.phase) && (
              <Button variant="outline" disabled={busy} onClick={() => { setActionError(''); setExtendOpen(true) }}>
                {t('extendBudget')}
              </Button>
            )}
          </div>
        )}
        {actionError && !extendOpen && <p className={css.inlineError} role="alert">{actionError}</p>}
      </section>

      {flow === undefined && !hasActiveJob ? (
        <p className={css.emptyState}>
          {t(openState === 'loading' || openState === 'cold' ? 'loading' : openState === 'error' ? 'historyError' : 'unavailable')}
        </p>
      ) : isEmpty ? (
        <p className={css.emptyState}>{t('empty')}</p>
      ) : (
        <>
          {showCompletionBanner && (
            <section className={css.completionBanner} data-completion-banner="">
              <div className={css.completionBannerHead}>
                <StateDot state="done" size={10} />
                <strong>{t('completionNoticeTitle')}</strong>
                {latestReview?.basis === 'deterministic'
                  ? <span className={css.bannerScore}>{t('decision_deterministic')}</span>
                  : latestReview?.score != null && <span className={css.bannerScore}>{percentage(latestReview.score.rate)}</span>}
              </div>
              <p>{t('completionPurpose')}</p>
              <div className={css.actionBar}>
                {items.length > 0 && (
                  <Button variant="outline" onClick={() => setDetailsModalOpen(true)}>{t('viewDetails')}</Button>
                )}
                {job?.jobId && (
                  <Button variant="outline" onClick={handleExportReport}>{t('exportReport')}</Button>
                )}
              </div>
            </section>
          )}

          {(activeSticky !== null || stickyEditing || canEditSticky) && (
            <section className={css.stickyCard} data-sticky-card={activeSticky ? 'active' : stickyEditing ? 'editing' : 'empty'} aria-label={t('stickyTitle')}>
              {stickyEditing ? (
                <div className={css.stickyForm}>
                  <div className={css.stickyHead}>
                    <span className={css.stickyTitleRow}>
                      <span className={css.stickyPin} aria-hidden="true">📌</span>
                      <strong>{t('stickyTitle')}</strong>
                    </span>
                  </div>
                  <label className={css.stickyField}>
                    <span>{t('stickyCurrent')}</span>
                    <input
                      className={css.stickyInput}
                      type="text"
                      maxLength={240}
                      placeholder={t('stickyCurrentPlaceholder')}
                      value={stickyCurrent}
                      onChange={e => setStickyCurrent(e.target.value)}
                    />
                  </label>
                  <label className={css.stickyField}>
                    <span>{t('stickyNext')}</span>
                    <input
                      className={css.stickyInput}
                      type="text"
                      maxLength={240}
                      placeholder={t('stickyNextPlaceholder')}
                      value={stickyNext}
                      onChange={e => setStickyNext(e.target.value)}
                    />
                  </label>
                  <label className={css.stickyField}>
                    <span>{t('stickyBlocked')}</span>
                    <input
                      className={css.stickyInput}
                      type="text"
                      maxLength={240}
                      placeholder={t('stickyBlockedPlaceholder')}
                      value={stickyBlocked}
                      onChange={e => setStickyBlocked(e.target.value)}
                    />
                  </label>
                  <div className={css.stickyFormActions}>
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => setStickyEditing(false)}>{t('stickyCancel')}</Button>
                    <Button size="sm" disabled={busy} onClick={() => void submitSticky()}>{t('stickySave')}</Button>
                  </div>
                </div>
              ) : activeSticky !== null ? (
                <>
                  <div className={css.stickyHead}>
                    <span className={css.stickyTitleRow}>
                      <span className={css.stickyPin} aria-hidden="true">📌</span>
                      <strong>{t('stickyTitle')}</strong>
                      <span className={css.stickySource} data-source={activeSticky.source}>
                        {t(activeSticky.source === 'user' ? 'stickySourceUser' : 'stickySourceModel')}
                      </span>
                    </span>
                    <span className={css.stickyMeta}>
                      <span className={css.stickyTtl}>
                        {t('stickyRemaining')} {Math.max(1, Math.ceil(Math.max(0, activeSticky.ttlMs - (now - activeSticky.updatedAt)) / 60000))}m
                      </span>
                      {act && (
                        <>
                          <button type="button" className={css.stickyBtn} disabled={busy} onClick={openStickyEditor}>{t('stickyEdit')}</button>
                          <button type="button" className={css.stickyBtn} disabled={busy} onClick={() => void clearSticky()}>{t('stickyClear')}</button>
                        </>
                      )}
                    </span>
                  </div>
                  <dl className={css.stickyList}>
                    {activeSticky.current && (
                      <div className={css.stickyRow}>
                        <dt>{t('stickyCurrent')}</dt>
                        <dd>{activeSticky.current}</dd>
                      </div>
                    )}
                    {activeSticky.next && (
                      <div className={css.stickyRow}>
                        <dt>{t('stickyNext')}</dt>
                        <dd>{activeSticky.next}</dd>
                      </div>
                    )}
                    {activeSticky.blocked && (
                      <div className={css.stickyRow} data-blocked="true">
                        <dt>{t('stickyBlocked')}</dt>
                        <dd>{activeSticky.blocked}</dd>
                      </div>
                    )}
                  </dl>
                </>
              ) : (
                <button type="button" className={css.stickyEmptyTrigger} disabled={busy} onClick={openStickyEditor}>
                  <span className={css.stickyPin} aria-hidden="true">📌</span>
                  <span>{t('stickyAdd')}</span>
                  <span className={css.stickyEmptyHint}>{t('stickyHint')}</span>
                </button>
              )}
            </section>
          )}

          {flow && <CompactStepper flow={flow} job={job} waiting={waitingUser} t={t} />}

          {job?.jobId && <BudgetMeter job={job} now={now} t={t} />}

          {flow?.taskKind === 'coding' && (
            <section className={css.planInfo} aria-label={t('planSource')}>
              {flow.reviewMode === 'laya' && (
                flow.plan === null ? (
                  <p className={css.planPending}>{t('planAwaiting')}</p>
                ) : (
                  <details className={css.planDetails}>
                    <summary>
                      <span>{t('planSource')} · {t('planRevision')} {flow.plan.revision}</span>
                      <span className={css.summaryMeta}>{flow.plan.goal}</span>
                    </summary>
                    <p className={css.planBody}>{flow.plan.goal}</p>
                    <code className={css.planPath}>{flow.plan.path}</code>
                    <p className={css.planBody}>{t('planScope')} · {flow.plan.scope}</p>
                  </details>
                )
              )}
              {flow.planError !== null && <p className={css.inlineError} role="alert">{t('planInvalid')} · {flow.planError}</p>}
              {flow.exception !== null && <p className={css.warnCallout}>{t('exceptionNotice')} · {flow.exception.taskId} · {flow.exception.summary}</p>}
            </section>
          )}

          {items.length > 0 && (
            <TaskChecklist
              items={items}
              verifiedCount={verifiedCount}
              gates={job?.signalGates ?? {}}
              currentTaskId={currentTask?.id ?? null}
              t={t}
            />
          )}

          {(latestReview !== undefined || items.length > 0) && (
            <AssessmentSummary
              latestReview={latestReview}
              reviewCurrent={reviewCurrent}
              threshold={job?.threshold ?? latestReview?.threshold ?? 70}
              criteriaCurrent={(reviewCurrent && !(job?.revalidating.length || job?.changes.length))
                || (latestReview !== undefined && flow?.reopenedByReviewSeq === latestReview.seq)}
              reviews={currentReviews}
              gates={job?.signalGates ?? {}}
              omittedReviews={flow?.omittedReviews ?? 0}
              t={t}
            />
          )}

          <ToolUsage
            usage={usage}
            turnMetrics={flow ? { steps: flow.totalSteps, calls: flow.totalCalls, failed: flow.failedCalls } : undefined}
            t={t}
          />

          {flow && flow.steps.length > 0 && (
            <details className={css.history} aria-label={t('timeline')}>
              <summary>
                <h3>{t('timeline')}</h3>
                <span>{flow.totalSteps} {t('historySteps')}</span>
              </summary>
              <div className={css.historyBody}>
                {flow.omittedSteps > 0 && <p className={css.notice}>{t('omitted')} · {flow.omittedSteps}</p>}
                {flow.steps.map(step => (
                  <details key={step.number} className={css.step} open={step.endedAt === null}>
                    <summary>
                      <span>{t('step')} {step.number}</span>
                      <span>{formatStepDuration(step.startedAt, step.endedAt, now, t('seconds'))}</span>
                    </summary>
                    {step.finishReason !== null && (
                      <span className={css.finishReason}>
                        {t(step.finishReason === 'tool-calls' ? 'requestedTools' : step.finishReason === 'max-tokens' ? 'limited' : 'responseEnded')}
                      </span>
                    )}
                    {step.tools.length === 0 ? (
                      <p className={css.noTools}>{t('stepNoTools')}</p>
                    ) : (
                      <ul className={css.tools}>
                        {step.tools.map(tool => (
                          <li key={tool.id} data-tool-status={tool.status}>
                            <span className={css.toolDot} aria-hidden="true" />
                            <code title={tool.name}>{tool.name}</code>
                            <span>
                              {t(tool.status === 'running' ? 'pending' : tool.status === 'error' ? 'toolError' : tool.status === 'interrupted' ? 'interruptedTool' : 'success')}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                ))}
              </div>
            </details>
          )}
        </>
      )}

      <footer className={css.footer}>
        <span>{t('source')}</span>
        <p>{t('modelOnly')}</p>
      </footer>

      <Modal
        open={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        title={t('completionNoticeTitle')}
        closeLabel={t('closeModal')}
        description={t('completionPurpose')}
        footer={
          <div className={css.modalFooter}>
            {job?.jobId && <Button variant="outline" onClick={handleExportReport}>{t('exportReport')}</Button>}
            <Button data-modal-autofocus onClick={() => setDetailsModalOpen(false)}>{t('closeModal')}</Button>
          </div>
        }
      >
        <div className={css.modalDetails}>
          {latestReview && (latestReview.basis || latestReview.score != null) && (
            <div className={css.modalOverallRow}>
              <span>{t('overallCompletion')}</span>
              <strong>{latestReview.basis ? t(`decision_${latestReview.basis}`) : percentage(latestReview.score!.rate)}</strong>
              <span>{t(outcomeKey(latestReview.outcome))}</span>
            </div>
          )}
          <ul className={css.modalItemList}>
            {items.map(item => (
              <li key={item.id} data-passed={item.passed}>
                <span>{item.id} · {item.title}</span>
                <strong>
                  {item.basis
                    ? `${t(`decision_${item.basis}`)} · ${t(visualLabelKey(item.visual))}`
                    : item.score === null
                      ? t(item.visual === 'awaiting' ? 'awaitingApproval' : item.visual === 'working' ? 'working' : 'unstarted')
                      : `${percentage(item.score.rate)} · ${t(item.passed ? 'reviewPassed' : 'reviewRepair')}`}
                </strong>
              </li>
            ))}
          </ul>
          <AdvisoryNotes concerns={[
            ...items.flatMap(item=>(item.concerns ?? []).map(note=>`${item.id} · ${note}`)),
            ...(latestReview?.stage==='overall' ? latestReview.concerns ?? [] : []),
          ]} t={t} />
        </div>
      </Modal>

      {act && job?.jobId && (
        <Modal
          open={extendOpen}
          onClose={() => { if (!busy) { setExtendOpen(false); setActionError('') } }}
          title={t('extendBudget')}
          closeLabel={t('closeModal')}
          description={t('extendModalHint')}
          footer={
            <div className={css.modalFooter}>
              <Button variant="outline" disabled={busy} onClick={() => { setExtendOpen(false); setActionError('') }}>{t('extendCancel')}</Button>
              <Button disabled={busy || !hasPositiveExtension} onClick={() => void submitExtend()}>{t('extendSave')}</Button>
            </div>
          }
        >
          <div className={css.modalForm}>
            <label className={css.modalField}>
              <span>{t('extendTools')}</span>
              <input data-modal-autofocus className={css.modalInput} type="number" min="0" step="1" placeholder="0" value={extTools} onChange={e => setExtTools(e.target.value)} />
            </label>
            <label className={css.modalField}>
              <span>{t('extendMinutes')}</span>
              <input className={css.modalInput} type="number" min="0" step="1" placeholder="0" value={extMinutes} onChange={e => setExtMinutes(e.target.value)} />
            </label>
            <label className={css.modalField}>
              <span>{t('extendTokens')}</span>
              <input className={css.modalInput} type="number" min="0" step="1000" placeholder="0" value={extTokens} onChange={e => setExtTokens(e.target.value)} />
            </label>
            <label className={css.modalField}>
              <span>{t('extendCost')}</span>
              <input className={css.modalInput} type="number" min="0" step="0.01" placeholder="0" value={extCost} onChange={e => setExtCost(e.target.value)} />
            </label>
            <label className={css.modalField}>
              <span>{t('extendAssessments')}</span>
              <input className={css.modalInput} type="number" min="0" step="1" placeholder="0" value={extAssessments} onChange={e => setExtAssessments(e.target.value)} />
            </label>
            {actionError && <p role="alert" className={css.inlineError}>{actionError}</p>}
          </div>
        </Modal>
      )}
    </aside>
  )
}

function CompactStepper({
  flow,
  job,
  waiting,
  t,
}: {
  flow: LoopFlow
  job: JobState | undefined
  waiting: boolean
  t: PropsLocale<'loopFlow'>['t']
}) {
  const stages: { key: LoopKey; hint: LoopKey; phase: LoopPhase }[] = [
    { key: 'input', hint: 'inputHint', phase: 'input' },
    { key: 'model', hint: 'modelHint', phase: 'model' },
    { key: 'tools', hint: 'toolsHint', phase: 'tools' },
    { key: 'feedback', hint: 'feedbackHint', phase: 'feedback' },
    ...(flow.reviewMode === 'skip' ? [] : [{
      key: flow.reviewMode === 'self' ? 'primaryReview' as const : 'assessing' as const,
      hint: 'assessmentStageHint' as const,
      phase: 'assessing' as const,
    }]),
    { key: 'decision', hint: 'decisionHint', phase: 'done' },
  ]
  const abnormal = failedPhases.includes(flow.phase) || job?.phase === 'blocked'
  const terminal = terminalPhases.includes(flow.phase)
  const activeIndex = terminal ? stages.length - 1 : stages.findIndex(stage => stage.phase === flow.phase)
  const turnToolsSkipped = flow.turn !== null && flow.totalCalls === 0 && flow.endedAt !== null

  return (
    <ol className={css.stepper} aria-label={t('title')} data-compact-stepper="">
      {stages.map((stage, index) => {
        const skipped = (stage.phase === 'tools' || stage.phase === 'feedback') && turnToolsSkipped
        const isCurrent = activeIndex === index && flow.turn !== null
        const isPassed = !abnormal && flow.turn !== null && index < activeIndex && !skipped
        return (
          <li
            key={stage.key}
            className={css.stepChip}
            data-current={isCurrent || undefined}
            data-passed={isPassed || undefined}
            data-abnormal={isCurrent && abnormal || undefined}
            aria-current={isCurrent ? 'step' : undefined}
            title={t(skipped ? 'noTools' : stage.hint)}
          >
            <span className={css.stepIndex}>{index + 1}</span>
            <span className={css.stepName}>{t(stage.key)}</span>
            {isCurrent && waiting && !terminal && <span className={css.stepWait} aria-hidden="true">◷</span>}
          </li>
        )
      })}
    </ol>
  )
}

function BudgetMeter({
  job,
  now,
  t,
}: {
  job: JobState
  now: number
  t: PropsLocale<'loopFlow'>['t']
}) {
  const limits = effectiveJobLimits(job)
  const elapsedMs = jobLiveElapsedMs(job, now)
  const totalTokens = job.inputTokens + job.outputTokens
  if (!limits) return null

  const timeRatio = limits.minutes > 0 ? Math.min(1, elapsedMs / (limits.minutes * 60000)) : 0
  const toolRatio = limits.toolCalls > 0 ? Math.min(1, job.toolCalls / limits.toolCalls) : 0
  const tokenRatio = limits.modelTokens > 0 ? Math.min(1, totalTokens / limits.modelTokens) : 0
  const reviewRatio = limits.assessments > 0 ? Math.min(1, job.assessments / limits.assessments) : 0
  const costUsed = estimatedCostUsed(job)
  const showCost = limits.cost > 0 || costUsed !== null
  const costRatio = limits.cost > 0 && costUsed !== null ? Math.min(1, costUsed / limits.cost) : 0
  const costValue = costUsed === null
    ? (limits.cost > 0 ? `— / ${formatCostAmount(limits.cost)}` : '—')
    : (limits.cost > 0 ? `${formatCostAmount(costUsed)} / ${formatCostAmount(limits.cost)}` : formatCostAmount(costUsed))

  const cells: { key: string; label: string; value: string; ratio: number; full?: boolean }[] = [
    { key: 'time', label: t('budgetTime'), value: `${formatElapsedClock(elapsedMs)} / ${limits.minutes}m`, ratio: timeRatio },
    { key: 'tools', label: t('budgetTools'), value: `${job.toolCalls} / ${limits.toolCalls}`, ratio: toolRatio },
    { key: 'tokens', label: t('budgetTokens'), value: `${formatCompactCount(totalTokens)} / ${formatCompactCount(limits.modelTokens)}`, ratio: tokenRatio },
    { key: 'reviews', label: t('budgetReviews'), value: `${job.assessments} / ${limits.assessments}`, ratio: reviewRatio },
    ...(showCost ? [{ key: 'cost', label: t('budgetCost'), value: costValue, ratio: costRatio, full: true }] : []),
  ]

  return (
    <section className={css.budgetSection} aria-label={t('budgetSection')} data-budget-meter="">
      <header className={css.sectionHeader}>
        <h3>{t('budgetSection')}</h3>
        {job.budget?.warned80 && <span className={css.warnTag}>{t('budgetWarn80')}</span>}
      </header>
      <div className={css.budgetGrid}>
        {cells.map(cell => (
          <div key={cell.key} className={css.budgetCell} data-warn={cell.ratio >= 0.8 || undefined} data-full={cell.full || undefined}>
            <div className={css.budgetCellTop}>
              <span>{cell.label}</span>
              <strong>{cell.value}</strong>
            </div>
            <div className={css.meterTrack} aria-hidden="true">
              <div className={css.meterFill} style={{ width: `${Math.round(cell.ratio * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function TaskChecklist({
  items,
  verifiedCount,
  currentTaskId,
  gates,
  t,
}: {
  items: readonly EnrichedTaskItem[]
  verifiedCount: number
  currentTaskId: string | null
  gates: Record<string, number>
  t: PropsLocale<'loopFlow'>['t']
}) {
  const collapseApproved = items.length > 8 && verifiedCount > 3
  const activeOrPending = collapseApproved ? items.filter(item => !item.passed) : items
  const collapsedPassed = collapseApproved ? items.filter(item => item.passed) : []
  const progressPct = Math.round((verifiedCount / items.length) * 100)

  return (
    <section className={css.taskSummary} aria-label={t('taskSummary')} data-task-checklist="">
      <header className={css.sectionHeader}>
        <h3>{t('taskSummary')}</h3>
        <span className={css.checklistRatio}>
          <strong>{verifiedCount}/{items.length}</strong> {t('verifiedItems')} ({progressPct}%)
        </span>
      </header>
      <div className={css.meterTrack} aria-hidden="true">
        <div className={css.meterFillDone} style={{ width: `${progressPct}%` }} />
      </div>

      {collapsedPassed.length > 0 && (
        <details className={css.collapsedGroup}>
          <summary>{t('completedGroup')} ({collapsedPassed.length})</summary>
          <TaskRows gates={gates} items={collapsedPassed} currentTaskId={null} t={t} />
        </details>
      )}

      <TaskRows gates={gates} items={activeOrPending} currentTaskId={currentTaskId} t={t} />
    </section>
  )
}

function visualLabelKey(visual: TaskVisualState): LoopKey {
  switch (visual) {
    case 'passed': return 'reviewPassed'
    case 'repair': return 'reviewRepair'
    case 'awaiting': return 'awaitingApproval'
    case 'working': return 'working'
    case 'unstarted': return 'unstarted'
  }
}

function TaskRows({
  items,
  currentTaskId,
  gates,
  t,
}: {
  items: readonly EnrichedTaskItem[]
  currentTaskId: string | null
  gates: Record<string, number>
  t: PropsLocale<'loopFlow'>['t']
}) {
  return (
    <ul className={css.taskItems}>
      {items.map(item => {
        const isCurrent = item.id === currentTaskId
        return (
          <li
            key={item.id}
            data-passed={item.passed}
            data-visual={item.visual}
            data-current-task={isCurrent || undefined}
          >
            <details open={isCurrent || item.visual === 'repair'}>
              <summary>
                <span className={css.taskTitle}>{item.id} · {item.title}</span>
                {item.basis && <span className={css.taskBadge}>{t(`decision_${item.basis}`)}</span>}
                {item.score !== null && item.basis !== 'deterministic' && (
                  <strong className={css.taskScore}>
                    {percentage(item.score.rate)}
                    {item.staleScore ? ` (${t('previousScoreTag')})` : ''}
                  </strong>
                )}
                <span className={css.taskBadge}>{t(visualLabelKey(item.visual))}</span>
              </summary>
              <p className={css.taskRequirement}>{item.requirement}</p>
              {item.result.trim() !== '' && (
                <p className={css.taskMeta}><strong>{t('deliveredNote')}:</strong> {item.result}</p>
              )}
              {item.evidenceIds.length > 0 && (
                <p className={css.taskMeta}><strong>{t('citedReceipts')}:</strong> #{item.evidenceIds.join(', #')}</p>
              )}
              <CriterionList rows={item.criteria} t={t} />
              <AdvisoryNotes concerns={item.concerns} t={t} />
              {item.hostFindings?.filter(finding=>finding.text!==item.reason && finding.level!=='block').map(finding=>(
                <p className={css.taskMeta} key={finding.code+finding.text}>{finding.text}</p>
              ))}
              <SignalList signals={item.score?.signals} gates={gates} t={t} />
              {item.failedDimensions && item.failedDimensions.length > 0 && !item.passed && (
                <div className={css.failedDimList} data-failed-dimensions="">
                  {item.failedDimensions.map(d => (
                    <span key={d.dim} className={css.failedDimPill}>
                      {t(d.dim)} {(d.score * 100).toFixed(0)}% &lt; {(d.floor * 100).toFixed(0)}%
                    </span>
                  ))}
                </div>
              )}
              {item.testGuard && (item.testGuard.decision === 'blocked' || item.testGuard.decision === 'review' || item.testGuard.declaredEdits.length > 0 || item.testGuard.addedTests.length > 0) && (
                <div className={css.guardChipRow} data-test-guard={item.testGuard.decision}>
                  {item.testGuard.decision === 'blocked' && <span className={css.guardChip} data-tone="error">{t('testGuardLabel')} · {t('testGuardBlocked')}</span>}
                  {item.testGuard.decision === 'review' && <span className={css.guardChip} data-tone="warn">{t('testGuardLabel')} · {t('testGuardReview')}</span>}
                  {item.testGuard.declaredEdits.length > 0 && <span className={css.guardChip} data-tone="info">{t('testGuardDeclared')} ({item.testGuard.declaredEdits.length})</span>}
                  {item.testGuard.addedTests.length > 0 && <span className={css.guardChip} data-tone="ok">{t('testGuardAdded')} +{item.testGuard.addedTests.length}</span>}
                </div>
              )}
              {item.reused && item.passed && (
                <p className={css.taskHint}>{t('reusedAssessment')}</p>
              )}
              {!item.passed && !item.criteria?.some(row => 'detail' in row && row.detail === item.reason) && (item.reason.trim() !== '' || item.score?.gap !== undefined) && (
                <p className={css.taskGap}>
                  {item.reason.trim() !== '' && !item.reason.startsWith('This task is not completed') && !item.reason.startsWith('Awaiting item assessment')
                    ? item.reason
                    : item.score?.gap ? t(`gap_${item.score.gap}`) : ''}
                </p>
              )}
            </details>
          </li>
        )
      })}
    </ul>
  )
}

function AdvisoryNotes({concerns, t}: {concerns?: readonly string[] | undefined; t: PropsLocale<'loopFlow'>['t']}) {
  if (!concerns?.length) return null
  return <div className={css.taskMeta} data-advisory="">
    <strong>{t('advisoryHeading')}</strong>
    <ul>{concerns.map(note => <li key={note}>{note}</li>)}</ul>
  </div>
}

function CriterionList({rows, t}: {
  rows: readonly (CriterionResult | HostCriterionResult)[] | undefined
  t: PropsLocale<'loopFlow'>['t']
}) {
  if (!rows?.length) return null
  return <section className={css.criteria} aria-label={t('criterionHeading')}>
    <h4>{t('criterionHeading')}</h4>
    <ol>
      {rows.map((row, index) => <li key={index}>
        <span className={css.criterionText}>{row.requirement}</span>
        <div className={css.criterionMeta}>
          <strong data-status={row.status}>{t(`criterion_${row.status}`)}</strong>
          <span>{t(row.source === 'host' ? 'criterionHost' : 'criterionModel')}</span>
        </div>
        {'reason' in row && row.reason && <p>{t(`criterion_${row.reason}`)}</p>}
        {'detail' in row && row.detail && <CriterionDetail detail={row.detail} t={t} />}
        {'checks' in row && row.checks?.length ? <details>
          <summary>{t('criterionTests')}</summary>
          {row.checks.map(check => <div key={check.file}>
            <p><code>{check.file}</code></p>
            {check.tests.map((name, i) => <p key={i}>{name}</p>)}
          </div>)}
        </details> : null}
      </li>)}
    </ol>
  </section>
}

function CriterionDetail({detail, t}: {detail: string; t: PropsLocale<'loopFlow'>['t']}) {
  if (detail.split('\n').length <= 4) return <p>{detail}</p>
  const failed = detail.match(/^\s*not ok \d+ - (.+)$/m)?.[1]
  const actual = detail.match(/^\s*actual: .+$/m)?.[0].trim()
  const expected = detail.match(/^\s*expected: .+$/m)?.[0].trim()
  const summary = [failed, expected, actual].filter(Boolean).join(' · ') || detail.split('\n')[0]
  return <><p>{summary}</p><details><summary>{t('criterionOutput')}</summary><p>{detail}</p></details></>
}

function SignalList({ signals, gates, t }: {
  signals: readonly ReviewSignal[] | undefined
  gates: Readonly<Record<string, number>>
  t: PropsLocale<'loopFlow'>['t']
}) {
  if (!signals?.length) return null
  return <div className={css.dimensionList} role="group" aria-label={t('signalReports')}>
    {signals.map(({name, rate}) => {
      const floor = Object.hasOwn(gates, name) ? gates[name] : undefined
      return <div key={name} className={css.dimensionRow} data-low={rate < (floor ?? 0.5) || undefined} data-gated={floor !== undefined || undefined}>
        <span><span>{signalLabel(name, t)}</span>{floor !== undefined && <small> · {t('signalMinimum')} {Math.round(floor * 100)}%</small>}</span>
        <div className={css.meterTrack} aria-hidden="true"><div className={css.meterFill} style={{width:`${rate * 100}%`}} /></div>
        <strong>{Math.round(rate * 100)}%</strong>
      </div>
    })}
  </div>
}

function AssessmentSummary({
  latestReview,
  reviewCurrent,
  threshold,
  reviews,
  criteriaCurrent,
  omittedReviews,
  gates,
  t,
}: {
  latestReview: LoopReview | undefined
  reviewCurrent: boolean
  threshold: number
  reviews: readonly LoopReview[]
  criteriaCurrent: boolean
  omittedReviews: number
  gates: Record<string, number>
  t: PropsLocale<'loopFlow'>['t']
}) {
  const overallScore = latestReview?.stage === 'overall' && reviewCurrent ? latestReview.score : null
  const dimensions = latestReview?.score?.dimensions ?? []
  const basis = reviewCurrent && latestReview?.stage === 'overall' ? latestReview.basis : undefined

  return (
    <section className={css.assessmentBox} aria-label={t('overallCompletion')}>
      <div className={css.completion} data-outcome={latestReview?.outcome}>
        <span>{t('overallCompletion')}{basis !== 'deterministic' && ` (${t('threshold')} ${threshold}%)`}</span>
        <strong>
          {basis === 'deterministic' ? t('decision_deterministic') : overallScore != null
            ? percentage(overallScore.rate)
            : t(latestReview?.outcome === 'error' ? 'notScored' : 'awaitingOverall')}
        </strong>
        <span className={css.reviewOutcome}>
          {latestReview === undefined || !reviewCurrent ? t('noAssessment') : t(outcomeKey(latestReview.outcome))}
        </span>
      </div>

      {latestReview?.error && (reviewCurrent || criteriaCurrent) && !(criteriaCurrent && latestReview.stage === 'overall' && latestReview.hostCriterionResults?.length) && (
        <p className={css.inlineError} role="alert">{latestReview.error}</p>
      )}

      {basis === 'deterministic' && <AdvisoryNotes concerns={latestReview?.concerns} t={t} />}
      {dimensions.length > 0 && reviewCurrent && basis !== 'deterministic' && (
        <div className={css.dimensionList}>
          {dimensions.map(dim => (
            <div key={dim.name} className={css.dimensionRow} data-low={dim.rate < 0.5 || undefined}>
              <span>{t(dim.name)}</span>
              <div className={css.meterTrack} aria-hidden="true">
                <div className={css.meterFill} style={{ width: `${Math.round(dim.rate * 100)}%` }} />
              </div>
              <strong>{percentage(dim.rate)}</strong>
            </div>
          ))}
        </div>
      )}

      {criteriaCurrent && latestReview?.stage === 'overall' && <CriterionList rows={latestReview.hostCriterionResults ?? overallScore?.criterionResults} t={t} />}
      {reviewCurrent && latestReview?.stage === 'overall' && <SignalList signals={overallScore?.signals} gates={gates} t={t} />}

      {reviews.length > 1 && (
        <details className={css.reviewHistory}>
          <summary>
            <span>{t('assessments')}</span>
            <span className={css.summaryMeta}>{reviews.length} {t('assessmentCount')}</span>
          </summary>
          {omittedReviews > 0 && <p className={css.notice}>{t('omittedReviews')}: {omittedReviews}</p>}
          <ol className={css.reviewHistoryList}>
            {[...reviews].reverse().map(rev => (
              <li key={rev.seq} data-outcome={rev.outcome}>
                <span>{t('turn')} {rev.turn} · {rev.stage === 'overall' ? t('overallCompletion') : t('taskReview')}</span>
                <strong>{rev.score ? percentage(rev.score.rate) : '—'}</strong>
                <span>{t(outcomeKey(rev.outcome))}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}
