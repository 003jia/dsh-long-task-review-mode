/** Session-header split capsule and modal dialogs for explicit operator controls. */
import { useEffect, useRef, useState } from 'react'
import { Button, Menu, Modal, StateDot, type MenuEntry, type StateDotState } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsRuntime, PropsLocale, InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import type { JobState, Request, Snapshot } from '../wire.ts'
import {signalLabel} from './signal-labels.ts'
import {
  buildAcceptanceReport, downloadMarkdown, effectiveJobLimits, formatCompactCount,
  formatElapsedClock, formatReviewerSummary, jobLiveElapsedMs, useLiveNow, hasUncertainActions,
} from './format.ts'
import type { Key } from './locales.ts'
import css from './LongTask.module.css'

export interface ModeActions {
  act(request: Request): Promise<Snapshot>
  open(): void
}

type Props = PropsRuntime<'conversation.session.header.utilities'> & PropsLocale<'longTask'> & InjectFace<ModeActions>
type DialogKind = 'extend' | 'supplement' | 'confirmEnd' | 'confirmNew' | null

function resolveHeaderStatus(
  job: JobState,
  waitingUser: boolean,
  t: Props['t'],
): { dot: StateDotState; text: string } {
  if (job.planAwaitingConfirmation) return { dot: 'warning', text: t('awaitingPlan') }
  if (job.phase === 'active') {
    return waitingUser
      ? { dot: 'warning', text: t('waitingResponse') }
      : { dot: 'ongoing', text: t('active') }
  }
  if (job.phase === 'paused') return { dot: 'warning', text: t('paused') }
  if (job.phase === 'blocked') return { dot: 'error', text: t('blocked') }
  if (job.phase === 'done') {
    const key: Key = job.route === 'non_coding' || !job.reviewEnabled ? 'completedNormal' : 'done'
    return { dot: 'done', text: t(key) }
  }
  if (job.phase === 'ended') return { dot: 'idle', text: t('ended') }
  return { dot: 'idle', text: t('idle') }
}

export function Mode({ sessionId, useProjection, useSessionStatus, act, open, t }: Props) {
  const job = useProjection('long-task-job')
  const flow = useProjection('claude-loop-flow')
  const waitingUser = useSessionStatus(snapshot => snapshot.get(sessionId)?.pendingInteraction !== undefined)
  const [error, setError] = useState('')
  const [modalError, setModalError] = useState('')
  const [busy, setBusy] = useState(false)
  const [menu, setMenu] = useState(false)
  const [dialog, setDialog] = useState<DialogKind>(null)
  const [extTools, setExtTools] = useState('')
  const [extMinutes, setExtMinutes] = useState('')
  const [extTokens, setExtTokens] = useState('')
  const [extCost, setExtCost] = useState('')
  const [extAssessments, setExtAssessments] = useState('')
  const [supplement, setSupplement] = useState('')

  const liveNeeded = Boolean(job?.jobId && job.phase === 'active' && (menu || dialog === 'extend'))
  const now = useLiveNow(liveNeeded)

  const lastStateRef = useRef<{ jobId: string | null; phase: string } | null>(null)
  const notifiedKeys = useRef(new Set<string>())
  const requestedPermission = useRef(false)

  useEffect(() => {
    if (!job?.jobId) {
      lastStateRef.current = null
      return
    }
    if (job.phase === 'active' && !requestedPermission.current && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      requestedPermission.current = true
      void Notification.requestPermission().catch(() => {})
    }
    const previous = lastStateRef.current
    lastStateRef.current = { jobId: job.jobId, phase: job.phase }
    if (!previous || previous.jobId !== job.jobId || previous.phase === job.phase) return
    if (!['paused', 'blocked', 'done'].includes(job.phase)) return
    if (typeof Notification === 'undefined' || document.visibilityState !== 'hidden' || Notification.permission !== 'granted') return
    const dedupeKey = `${job.jobId}:${job.phase}`
    if (notifiedKeys.current.has(dedupeKey)) return
    notifiedKeys.current.add(dedupeKey)
    const labelKey: Key = job.phase === 'done' ? 'notifyDone' : job.phase === 'blocked' ? 'notifyBlocked' : 'notifyPaused'
    const notification = new Notification(`${t('notifyTitle')} · ${t(labelKey)}`, { body: job.reason || '' })
    notification.onclick = () => {
      window.focus?.()
      open()
      notification.close?.()
    }
  }, [job?.jobId, job?.phase, job?.reason, open, t])

  if (!job?.jobId) return null

  const { dot, text: statusText } = resolveHeaderStatus(job, waitingUser, t)
  const reviewerText = formatReviewerSummary(job, {
    routing: t('routing'),
    nonCoding: t('nonCoding'),
    selfReview: t('selfReview'),
    subagentReviewer: t('subagentReviewer'),
  })

  const totalTasks = flow?.tasks.length ?? 0
  const acceptedSet = new Set(job.acceptances.map(item => item.taskId))
  const revalidatingSet = new Set([...job.revalidating, ...job.changes.map(change => change.taskId)])
  const passedTasks = totalTasks > 0
    ? (flow?.tasks ?? []).filter(task => acceptedSet.has(task.id) && !revalidatingSet.has(task.id)).length
    : job.acceptances.length

  const limits = effectiveJobLimits(job)
  const elapsedMs = jobLiveElapsedMs(job, now)
  const elapsedMinutes = Math.floor(elapsedMs / 60000)
  const totalTokens = job.inputTokens + job.outputTokens

  const closeDialog = () => {
    if (busy) return
    setDialog(null)
    setModalError('')
  }

  const exportReport = () => {
    const content = buildAcceptanceReport(job, statusText, reviewerText, Date.now(), {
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
      advisoryHeading:t('advisoryHeading'), decisionName:basis=>t(`decision_${basis}`),
      none: t('reportNone'),
      changesHeading: t('reportChanges'),
      reasonHeading: t('reason'),
      criterionLabel: key => t(key),
      pathsLabel: t('reportPaths'), signalHeading:t('signalReports'), signalName:name => signalLabel(name,t),
    }, flow)
    downloadMarkdown(`long-task-${job.jobId ?? 'report'}.md`, content)
  }

  const runAction = async (op: 'ordinary' | 'long' | 'pause' | 'resume' | 'end' | 'new' | 'acknowledge', fromModal = false) => {
    if (!job.jobId) return
    setBusy(true)
    setError('')
    setModalError('')
    try {
      await act(op === 'resume' ? { op: 'resumeTurn', sessionId, jobId: job.jobId } : { op, sessionId })
      if (fromModal) setDialog(null)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      if (fromModal) setModalError(msg)
      else setError(msg)
    } finally {
      setBusy(false)
    }
  }

  const hasPositiveExtension = [extTools, extMinutes, extTokens, extCost, extAssessments].some(v => Number(v) > 0)

  const submitExtend = async () => {
    if (!hasPositiveExtension) return
    setBusy(true)
    setModalError('')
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
      setDialog(null)
      setExtTools(''); setExtMinutes(''); setExtTokens(''); setExtCost(''); setExtAssessments('')
    } catch (e) {
      setModalError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const submitSupplement = async () => {
    const text = supplement.trim()
    if (!text) return
    setBusy(true)
    setModalError('')
    try {
      await act({ op: 'supplement', sessionId, text })
      setDialog(null)
      setSupplement('')
    } catch (e) {
      setModalError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const entries: MenuEntry[] = [
    { type: 'label', id: 'state', text: `${statusText} · ${reviewerText}` },
    {
      type: 'label',
      id: 'budget',
      text: limits
        ? `${t('budget')}: ${job.toolCalls}/${limits.toolCalls} · ${elapsedMinutes}/${limits.minutes}m · ${formatCompactCount(totalTokens)}/${formatCompactCount(limits.modelTokens)}${job.budget?.warned80 ? ' · ' + t('budgetWarn80') : ''}`
        : t('budgetGlobal'),
    },
  ]
  if (job.changes.length > 0) {
    entries.push({ type: 'label', id: 'changes', text: `${t('changes')}: ${job.changes.map(c => c.taskId).join(', ')}` })
  }
  if (job.reason) {
    entries.push({ type: 'label', id: 'reason', text: job.reason })
  }

  entries.push({ type: 'separator', id: 'sep-actions' })
  entries.push({ id: 'open', label: t('open') })

  if (job.mode === 'long' && job.phase === 'active') {
    entries.push({ id: 'pause', label: t('pause'), disabled: busy })
  } else if (job.phase !== 'ended' && job.phase !== 'done') {
    entries.push({ id: 'resume', label: t(job.planAwaitingConfirmation ? 'confirmAndResume' : 'resume'), disabled: busy })
  }

  if (hasUncertainActions(job, flow)) {
    entries.push({ id: 'acknowledge', label: t('ack'), disabled: busy })
  }
  if (['active', 'paused', 'blocked'].includes(job.phase)) {
    entries.push({ id: 'extend', label: t('extendBudget'), disabled: busy })
  }
  if (job.phase !== 'ended') {
    entries.push({ id: 'supplement', label: t('addRequirement'), disabled: busy })
  }
  entries.push({ id: 'report', label: t('exportReport') })

  const showNew = job.phase !== 'active'
  const showEnd = job.phase !== 'ended'
  if (showNew || showEnd) {
    entries.push({ type: 'separator', id: 'sep-danger' })
    if (showNew) entries.push({ id: 'new', label: t('newJob'), disabled: busy })
    if (showEnd) entries.push({ id: 'end', label: t('end'), danger: true, disabled: busy })
  }

  const handleMenuSelect = (id: string) => {
    setMenu(false)
    setError('')
    setModalError('')
    if (id === 'open') {
      open()
    } else if (id === 'report') {
      exportReport()
    } else if (id === 'extend') {
      setDialog('extend')
    } else if (id === 'supplement') {
      setDialog('supplement')
    } else if (id === 'end') {
      setDialog('confirmEnd')
    } else if (id === 'new') {
      if (job.phase === 'done' || job.phase === 'ended') void runAction('new')
      else setDialog('confirmNew')
    } else if (id === 'pause' || id === 'resume' || id === 'acknowledge') {
      void runAction(id)
    }
  }

  return (
    <div className={css.mode} data-long-task-header={job.phase}>
      <div className={css.splitCapsule} data-tone={dot}>
        <button
          type="button"
          className={css.capsuleMain}
          data-loop-toggle=""
          aria-label={`${t('open')} (${statusText})`}
          title={job.reason || t('open')}
          onClick={open}
        >
          <span className={css.loopGlyph} data-spinning={dot === 'ongoing' || undefined} aria-hidden="true">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13.2 8a5.2 5.2 0 0 1-8.9 3.65M2.8 8a5.2 5.2 0 0 1 8.9-3.65" />
              <path d="M12.2 2.4v2.3H9.9M3.8 13.6v-2.3h2.3" />
            </svg>
          </span>
          <StateDot state={dot} size={dot === 'ongoing' ? 10 : 8} />
          <span className={css.capsuleText}>{t('long')} · {statusText}</span>
          {totalTasks > 0 && <span className={css.capsuleCount}>{passedTasks}/{totalTasks}</span>}
        </button>
        <Menu
          open={menu}
          portal
          align="end"
          items={entries}
          onClose={() => setMenu(false)}
          onSelect={handleMenuSelect}
          anchor={
            <button
              type="button"
              className={css.capsuleTrigger}
              aria-label={t('jobActions')}
              aria-haspopup="menu"
              aria-expanded={menu}
              onClick={() => setMenu(current => !current)}
            >
              ▾
            </button>
          }
        />
      </div>

      {error && <span role="alert" className={css.inlineAlert} title={error}>{error}</span>}

      <Modal
        open={dialog === 'extend'}
        onClose={closeDialog}
        title={t('extendBudget')}
        closeLabel={t('closeDialog')}
        description={t('extendModalHint')}
        footer={
          <div className={css.modalFooter}>
            <Button variant="outline" disabled={busy} onClick={closeDialog}>{t('extendCancel')}</Button>
            <Button disabled={busy || !hasPositiveExtension} onClick={() => void submitExtend()}>{t('extendSave')}</Button>
          </div>
        }
      >
        <div className={css.modalForm}>
          {limits && (
            <p className={css.modalSummary}>
              {t('budget')}: {job.toolCalls}/{limits.toolCalls} · {formatElapsedClock(elapsedMs)}/{limits.minutes}m · {formatCompactCount(totalTokens)}/{formatCompactCount(limits.modelTokens)}
            </p>
          )}
          <label className={css.modalField}>
            <span>{t('extendTools')}</span>
            <input data-modal-autofocus className={css.controlInput} type="number" min="0" step="1" placeholder="0" value={extTools} onChange={e => setExtTools(e.target.value)} />
          </label>
          <label className={css.modalField}>
            <span>{t('extendMinutes')}</span>
            <input className={css.controlInput} type="number" min="0" step="1" placeholder="0" value={extMinutes} onChange={e => setExtMinutes(e.target.value)} />
          </label>
          <label className={css.modalField}>
            <span>{t('extendTokens')}</span>
            <input className={css.controlInput} type="number" min="0" step="1000" placeholder="0" value={extTokens} onChange={e => setExtTokens(e.target.value)} />
          </label>
          <label className={css.modalField}>
            <span>{t('extendCost')}</span>
            <input className={css.controlInput} type="number" min="0" step="0.01" placeholder="0" value={extCost} onChange={e => setExtCost(e.target.value)} />
          </label>
          <label className={css.modalField}>
            <span>{t('extendAssessments')}</span>
            <input className={css.controlInput} type="number" min="0" step="1" placeholder="0" value={extAssessments} onChange={e => setExtAssessments(e.target.value)} />
          </label>
          {modalError && <p role="alert" className={css.error}>{modalError}</p>}
        </div>
      </Modal>

      <Modal
        open={dialog === 'supplement'}
        onClose={closeDialog}
        title={t('addRequirement')}
        closeLabel={t('closeDialog')}
        description={t('supplementModalHint')}
        footer={
          <div className={css.modalFooter}>
            <Button variant="outline" disabled={busy} onClick={closeDialog}>{t('supplementCancel')}</Button>
            <Button disabled={busy || supplement.trim() === ''} onClick={() => void submitSupplement()}>{t('supplementSave')}</Button>
          </div>
        }
      >
        <div className={css.modalForm}>
          <textarea
            data-modal-autofocus
            className={css.modalTextarea}
            rows={4}
            maxLength={4000}
            aria-label={t('addRequirement')}
            placeholder={t('supplementPlaceholder')}
            value={supplement}
            onChange={e => setSupplement(e.target.value)}
          />
          {modalError && <p role="alert" className={css.error}>{modalError}</p>}
        </div>
      </Modal>

      <Modal
        open={dialog === 'confirmEnd'}
        onClose={closeDialog}
        title={t('confirmEndTitle')}
        closeLabel={t('closeDialog')}
        description={t('confirmEndDesc')}
        footer={
          <div className={css.modalFooter}>
            <Button variant="outline" disabled={busy} onClick={closeDialog}>{t('extendCancel')}</Button>
            <Button data-modal-autofocus disabled={busy} onClick={() => void runAction('end', true)}>{t('confirmEndAction')}</Button>
          </div>
        }
      >
        {modalError && <p role="alert" className={css.error}>{modalError}</p>}
      </Modal>

      <Modal
        open={dialog === 'confirmNew'}
        onClose={closeDialog}
        title={t('confirmNewTitle')}
        closeLabel={t('closeDialog')}
        description={t('confirmNewDesc')}
        footer={
          <div className={css.modalFooter}>
            <Button variant="outline" disabled={busy} onClick={closeDialog}>{t('extendCancel')}</Button>
            <Button data-modal-autofocus disabled={busy} onClick={() => void runAction('new', true)}>{t('confirmNewAction')}</Button>
          </div>
        }
      >
        {modalError && <p role="alert" className={css.error}>{modalError}</p>}
      </Modal>
    </div>
  )
}
