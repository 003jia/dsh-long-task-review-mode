/** Shared pure formatters, live clock hook and localized Markdown report builder. */
import { useEffect, useState } from 'react'
import type { CriterionResult } from '../laya/criterion-results.ts'
import type { HostCriterionResult } from '../loop/criterion-feedback.ts'
import type { criterionEn } from './criterion-labels.ts'
import type { LoopFlow } from '../panel/types.ts'
import type { BudgetLimits, JobState } from '../wire.ts'

/** Live calls in the current step are pending, not unresolved actions from a stopped run. */
export function hasUncertainActions(job: JobState, flow: LoopFlow | undefined): boolean {
  const live = job.phase === 'active' && flow?.jobId === job.jobId && flow.endedAt === null
    ? new Set(flow.steps.filter(step => step.endedAt === null).flatMap(step => step.tools.filter(tool => tool.status === 'running').map(tool => tool.id)))
    : new Set<string>()
  return job.pendingCalls.some(id => !live.has(id))
}

/** Tick once per second only while a live timer is needed; zero overhead while idle. */
export function useLiveNow(enabled: boolean): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!enabled) return
    setNow(Date.now())
    const timer = setInterval(() => { setNow(Date.now()) }, 1000)
    return () => { clearInterval(timer) }
  }, [enabled])
  return enabled ? now : Date.now()
}

/** Effective elapsed milliseconds including the currently active run segment. */
export function jobLiveElapsedMs(job: JobState, now: number): number {
  const activeDelta = job.phase === 'active' && job.activeSince > 0 ? Math.max(0, now - job.activeSince) : 0
  return Math.max(0, job.elapsedMs + activeDelta)
}

/** Effective per-job ceilings combining creation snapshot and runtime extensions. */
export function effectiveJobLimits(job: JobState): BudgetLimits | null {
  if (!job.budget) return null
  const { limits, extra } = job.budget
  return {
    toolCalls: limits.toolCalls + (extra.toolCalls ?? 0),
    minutes: limits.minutes + (extra.minutes ?? 0),
    modelTokens: limits.modelTokens + (extra.modelTokens ?? 0),
    cost: limits.cost + (extra.cost ?? 0),
    assessments: limits.assessments + (extra.assessments ?? 0),
    noProgress: limits.noProgress + (extra.noProgress ?? 0),
  }
}

/** Human-readable elapsed clock (`42s`, `12:05`, `1h 24m`). */
export function formatElapsedClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  if (totalSeconds < 60) return `${totalSeconds}s`
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes < 60) return `${minutes}:${String(seconds).padStart(2, '0')}`
  const hours = Math.floor(minutes / 60)
  const remMinutes = minutes % 60
  return `${hours}h ${String(remMinutes).padStart(2, '0')}m`
}

/** Format one step's duration, supporting live running steps and multi-minute turns. */
export function formatStepDuration(start: number, end: number | null, now: number, secondsUnit: string): string {
  const delta = Math.max(0, (end ?? now) - start)
  if (delta < 60_000) return `${(delta / 1000).toFixed(1)} ${secondsUnit}`
  return formatElapsedClock(delta)
}

/** Compact token counter (`840`, `12.4k`, `1.25M`). */
export function formatCompactCount(count: number): string {
  if (count < 1000) return String(count)
  if (count < 1_000_000) return `${(count / 1000).toFixed(count < 10_000 ? 1 : 0)}k`
  return `${(count / 1_000_000).toFixed(2)}M`
}

/** Format the frozen route and reviewer identity, including the resolved or configured model name. */
export function formatReviewerSummary(
  job: JobState,
  copy: { routing: string; nonCoding: string; selfReview: string; subagentReviewer: string },
): string {
  if (job.route === 'pending') return copy.routing
  if (job.route === 'non_coding') {
    if (job.nonCodingMode === 'direct') return copy.nonCoding
    if (job.nonCodingMode === 'selfCheck') return copy.selfReview
  } else if (!job.reviewEnabled) {
    return copy.selfReview
  }
  const backend = job.reviewer?.backend ?? 'laya'
  if (backend === 'jev') {
    const model = job.resolvedReviewerModel || job.reviewer?.model || ''
    return model ? `JEV · ${model}` : 'JEV'
  }
  if (backend === 'subagent') {
    const subModel = job.reviewer?.subagentModel?.trim() || job.reviewer?.subagentProvider?.trim() || ''
    return subModel ? `${copy.subagentReviewer} · ${subModel}` : copy.subagentReviewer
  }
  return job.resolvedReviewerModel ? `Laya · ${job.resolvedReviewerModel}` : 'Laya'
}

type AcceptanceSignals = readonly import('../reviewer-signals.ts').ReviewSignal[] | undefined

/** Estimate actual cost spent from recorded tokens and configured/frozen per-million unit prices. */
export function estimatedCostUsed(
  job: JobState,
  fallbackPrices?: { inputPerMillion?: number; outputPerMillion?: number },
): number | null {
  const inPrice = job.inputPerMillion > 0 ? job.inputPerMillion : (fallbackPrices?.inputPerMillion ?? 0)
  const outPrice = job.outputPerMillion > 0 ? job.outputPerMillion : (fallbackPrices?.outputPerMillion ?? 0)
  if (inPrice <= 0 || outPrice <= 0 || job.usageUnknown) return null
  return (job.inputTokens * inPrice + job.outputTokens * outPrice) / 1_000_000
}

/** Format cost figures with appropriate precision (`0.0042`, `1.25`). */
export function formatCostAmount(amount: number): string {
  if (amount === 0) return '0.00'
  if (amount < 0.01) return amount.toFixed(4)
  if (amount < 10) return amount.toFixed(3)
  return amount.toFixed(2)
}

export interface ReportLabels {
  heading: string
  jobId: string
  status: string
  routeAndReviewer: string
  threshold: string
  elapsed: string
  toolCalls: string
  tokens: string
  cost?: string
  testGuard?: string
  assessments: string
  acceptedHeading: string
  none: string
  changesHeading: string
  reasonHeading: string
  pathsLabel: string
  advisoryHeading?: string
  decisionName?: (basis: import('../loop/decision.ts').DecisionBasis) => string
  criterionLabel?: (key: keyof typeof criterionEn) => string
  signalHeading?: string
  signalName?: (name: string) => string
}

/** Build a localized Markdown acceptance report for the current job. */
export function buildAcceptanceReport(
  job: JobState,
  phaseText: string,
  reviewerText: string,
  now: number,
  labels: ReportLabels,
  flow?: LoopFlow,
  fallbackPrices?: { inputPerMillion?: number; outputPerMillion?: number },
): string {
  const limits = effectiveJobLimits(job)
  const elapsed = formatElapsedClock(jobLiveElapsedMs(job, now))
  const totalTokens = job.inputTokens + job.outputTokens
  const tokenPct = limits && limits.modelTokens > 0 ? ` (${Math.round((totalTokens / limits.modelTokens) * 100)}%)` : ''
  const costUsed = estimatedCostUsed(job, fallbackPrices)
  const costLine = costUsed !== null || (limits && limits.cost > 0)
    ? `- ${labels.cost ?? 'Cost'}: ${costUsed === null ? '—' : formatCostAmount(costUsed)}${limits && limits.cost > 0 ? ` / ${formatCostAmount(limits.cost)}${costUsed !== null ? ` (${Math.round((costUsed / limits.cost) * 100)}%)` : ''}` : ''}`
    : null
  const lines = [
    `# ${labels.heading}`,
    '',
    `- ${labels.jobId}: \`${job.jobId ?? '—'}\``,
    `- ${labels.status}: ${phaseText}`,
    `- ${labels.routeAndReviewer}: ${reviewerText}`,
    `- ${labels.threshold}: ${job.threshold}%`,
    `- ${labels.elapsed}: ${elapsed}${limits ? ` / ${limits.minutes}m` : ''}`,
    `- ${labels.toolCalls}: ${job.toolCalls}${limits ? ` / ${limits.toolCalls}` : ''}`,
    `- ${labels.tokens}: ${totalTokens.toLocaleString('en-US')}${limits ? ` / ${limits.modelTokens.toLocaleString('en-US')}${tokenPct}` : ''}`,
    ...(costLine ? [costLine] : []),
    `- ${labels.assessments}: ${job.assessments}${limits ? ` / ${limits.assessments}` : ''}`,
  ]
  if (job.testGuard && job.testGuard !== 'off') {
    lines.push(`- ${labels.testGuard ?? 'Test guard'}: ${job.testGuard}`)
  }
  function decisionLabel(basis: import('../loop/decision.ts').DecisionBasis) {
    return labels.decisionName?.(basis) ?? {deterministic:'Host checks',model:'Reviewer decision',self:'Primary-model self-check'}[basis]
  }
  function addSignals(signals: AcceptanceSignals) {
    for (const signal of signals ?? []) lines.push(`  - ${labels.signalName?.(signal.name) ?? signal.name}: ${Math.round(signal.rate * 100)}%`)
  }
  const reviews = (!flow?.jobId || flow.jobId === job.jobId) ? [...(flow?.reviews ?? [])].reverse() : []
  if (job.reason) lines.push(`- ${labels.reasonHeading}: ${job.reason}`)
  lines.push('', `## ${labels.acceptedHeading} (${job.acceptances.length})`, '')
  if (job.acceptances.length === 0) {
    lines.push(`- ${labels.none}`)
  } else {
    const titles = new Map((flow?.tasks ?? []).map(task => [task.id, task.title]))
    for (const item of job.acceptances) {
      const title = titles.get(item.taskId)
      const pathText = item.paths.length > 0 ? ` (${labels.pathsLabel}: ${item.paths.join(', ')})` : ''
      lines.push(`- **${item.taskId}**${title ? ` · ${title}` : ''}: ${item.basis ? decisionLabel(item.basis) : item.score === null ? '—' : (item.score * 100).toFixed(1) + '%'}${pathText}`)
      const matched = reviews.flatMap(review => review.items ?? []).find(row => row.id === item.taskId && row.passed && row.result === item.result
        && row.score?.rate === item.score && JSON.stringify(row.evidenceIds) === JSON.stringify(item.evidenceIds))
      const guard = item.testGuard ?? matched?.testGuard
      if (guard && (guard.addedTests.length || guard.declaredEdits.length || guard.undeclaredEdits.length || guard.weakening.length || guard.skipDeltas.length)) {
        const parts: string[] = []
        if (guard.addedTests.length) parts.push(`addedTests=${guard.addedTests.join(', ')}`)
        if (guard.declaredEdits.length) parts.push(`declaredEdits=${guard.declaredEdits.map(e => `${e.path} (${e.reason})`).join('; ')}`)
        if (guard.undeclaredEdits.length) parts.push(`undeclaredEdits=${guard.undeclaredEdits.map(e => e.path).join(', ')}`)
        if (guard.weakening.length) parts.push(`weakening=${guard.weakening.map(w => `${w.file}:${w.line}`).join(', ')}`)
        if (guard.skipDeltas.length) parts.push(`skipDeltas=${guard.skipDeltas.map(s => `${s.command} ${s.baseline}->${s.current}`).join('; ')}`)
        lines.push(`  - ${labels.testGuard ?? 'Test guard'} (${guard.decision}): ${parts.join(' | ')}`)
      }
      addSignals(item.signals ?? matched?.score?.signals)
    }
  }
  const overallDecision = reviews.find(review => review.stage === 'overall' && review.basis)
  if (overallDecision?.basis) lines.push('', `- ${labels.heading}: ${decisionLabel(overallDecision.basis)}`)
  const advisoryRows = [...job.acceptances.map(item=>({label:item.taskId, concerns:item.concerns})),
    {label:labels.heading, concerns:overallDecision?.concerns}].filter(row=>row.concerns?.length)
  if (advisoryRows.length) {
    lines.push('', `## ${labels.advisoryHeading ?? 'Laya advisory'}`, '')
    for (const row of advisoryRows) for (const note of row.concerns ?? []) lines.push(`- **${row.label}** · ${note}`)
  }
  const findings = [...job.acceptances.flatMap(item=>(item.hostFindings ?? []).map(finding=>({...finding,label:item.taskId}))),
    ...(overallDecision?.hostFindings ?? []).map(finding=>({...finding,label:labels.heading}))]
  for (const finding of findings) lines.push(`- **${finding.label}** · [${finding.code}] ${finding.text}`)
  const unaccepted = (flow?.tasks ?? []).filter(task => !job.acceptances.some(item => item.taskId === task.id))
  const pending = unaccepted.map(task => reviews.flatMap(review => review.items ?? []).find(row => row.id === task.id
    && row.result === task.result && JSON.stringify(row.evidenceIds) === JSON.stringify(task.evidenceIds))).filter(row => row?.score?.signals?.length)
  const overall = reviews.find(review => review.stage === 'overall')?.score?.signals
  if (pending.length || overall?.length) {
    lines.push('', `## ${labels.signalHeading ?? 'Acceptance signals'}`, '')
    for (const row of pending) if (row) { lines.push(`- **${row.id}** · ${row.title}`); addSignals(row.score?.signals) }
    if (overall?.length) { lines.push(`- ${labels.heading}`); addSignals(overall) }
  }
  if (labels.criterionLabel) {
    const label = labels.criterionLabel
    const invalid = new Set([...job.revalidating, ...job.changes.map(change => change.taskId)])
    const latest = reviews[0]
    const current = latest && latest.seq >= (flow?.taskSeq ?? 0) ? latest : undefined
    const sections: string[] = []
    function addCriteria(title: string, rows?: readonly (CriterionResult | HostCriterionResult)[]) {
      if (!rows?.length) return
      sections.push(`- **${title}**`)
      for (const row of rows) {
        const status = label(`criterion_${row.status}`)
        const source = label(row.source === 'host' ? 'criterionHost' : 'criterionModel')
        const text = row.requirement.replace(/\r?\n/g, '\n    ')
        const explanation = 'detail' in row ? row.detail : row.reason ? label(`criterion_${row.reason}`) : ''
        const detail = explanation ? '\n    ' + explanation.replace(/\r?\n/g, '\n    ') : ''
        sections.push(`  - ${status} · ${source} — ${text}${detail}`)
        if ('checks' in row) for (const check of row.checks ?? []) {
          sections.push(`    - ${check.file}`, ...check.tests.map(name => '      - ' + name.replace(/\r?\n/g, '\n        ')))
        }
      }
    }
    const sameJob = !flow?.jobId || flow.jobId === job.jobId
    const tasks = sameJob ? flow?.tasks ?? [] : []
    const acceptedById = new Map(job.acceptances.map(acceptance => [acceptance.taskId, acceptance]))
    for (const task of tasks) {
      const row = current?.items?.find(item => item.id === task.id && item.requirement === task.requirement
        && item.title === task.title && item.status === task.status && item.result === task.result
        && JSON.stringify(item.evidenceIds) === JSON.stringify(task.evidenceIds))
      const freshDiagnosis = row && (!invalid.has(task.id) || (!row.passed && job.revalidating.includes(task.id)))
      addCriteria(task.id, (freshDiagnosis ? row.hostCriterionResults ?? row.score?.criterionResults : undefined)
        ?? (!invalid.has(task.id) ? acceptedById.get(task.id)?.criterionResults : undefined))
    }
    for (const row of job.acceptances) {
      if (!invalid.has(row.taskId) && !tasks.some(task => task.id === row.taskId)) addCriteria(row.taskId, row.criterionResults)
    }
    const reopened = latest && flow?.reopenedByReviewSeq === latest.seq
    if (latest?.stage === 'overall' && (reopened || (current && !invalid.size))) {
      addCriteria(labels.heading, latest.hostCriterionResults ?? latest.score?.criterionResults)
    }
    if (sections.length) lines.push('', `## ${label('criterionHeading')}`, '', ...sections)
  }
  if (job.changes.length > 0) {
    lines.push('', `## ${labels.changesHeading}`, '')
    for (const change of job.changes) {
      lines.push(`- **${change.taskId}**: ${change.paths.join(', ')} — ${change.reason}`)
    }
  }
  return lines.join('\n') + '\n'
}

/** Trigger a browser download for a generated UTF-8 Markdown file. */
export function downloadMarkdown(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
