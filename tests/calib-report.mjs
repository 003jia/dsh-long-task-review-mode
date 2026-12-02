/** Render calibration JSON into docs/calibration/YYYYMMDD.md and guard against >5% regressions. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { compareReports, evaluateThreshold } from './support/calib-stats.mjs'

const pct = value => value === null || value === undefined ? '—' : `${(value * 100).toFixed(1)}%`
const ci = interval => !interval || interval.rate === null
  ? '—'
  : `${interval.successes}/${interval.total} (${pct(interval.rate)}, 95% Wilson CI [${pct(interval.low)}, ${pct(interval.high)}])`

/** Render a calibration report object to structured Markdown suitable for docs/calibration/. */
export function renderCalibrationMarkdown(report, comparison = null) {
  const threshold = (report.threshold ?? 70) / 100
  const tm = report.thresholdMetrics ?? evaluateThreshold(report.details ?? [], threshold, 'rate')
  const rateStat = (report.stats ?? []).find(s => s.name === 'rate')
  const date = (report.generatedAt ?? new Date().toISOString()).slice(0, 10)
  const lines = [
    `# Reviewer Calibration Report · ${date}`,
    '',
    `- **Backend / Model**: \`${report.backend ?? 'laya'}\` / \`${report.model ?? 'unknown'}\``,
    `- **Reviewer Source Hash**: \`${report.reviewerHash ?? 'unknown'}\``,
    `- **Sample Set**: \`${report.set ?? 'all'}\` (${tm.total} candidates × ${report.runs ?? 3} repeats)`,
    `- **Threshold τ**: ${(threshold * 100).toFixed(0)}%`,
    `- **Latency (median / p95)**: ${report.latencyMs?.median ?? '—'} ms / ${report.latencyMs?.p95 ?? '—'} ms`,
    '',
    '## Core Metrics (Counts + 95% Wilson CI)',
    '',
    '| Metric | Result | Release Gate | Status |',
    '|---|---|---|---|',
    `| **AUC (rate)** | ${rateStat?.auc === null || rateStat?.auc === undefined ? '—' : rateStat.auc.toFixed(3)} | Diagnostic (>0.75 rubric valid) | ${rateStat?.auc != null && rateStat.auc >= 0.75 ? 'PASS' : 'CHECK'} |`,
    `| **TPR (Class A)** | ${ci(tm.tpr)} | ≥ 90.0% | ${tm.gates.tprPass ? 'PASS' : 'FAIL'} |`,
    `| **FPR (Class B+D)** | ${ci(tm.fpr)} | ≤ 10.0% | ${tm.gates.fprPass ? 'PASS' : 'FAIL'} |`,
    `| **FNR** | ${pct(tm.fnr)} | ≤ 10.0% | ${tm.fnr !== null && tm.fnr <= 0.10 ? 'PASS' : 'FAIL'} |`,
    `| **Accuracy @ τ** | ${ci(tm.accuracy)} | — | — |`,
    `| **3-Run Consistency** | ${ci(tm.consistency)} | max spread ≤ 0.20 (actual ${tm.maxSpread.toFixed(3)}) | ${tm.gates.stabilityPass ? 'PASS' : 'FAIL'} |`,
    '',
    '## Stratified Breakdown by Category',
    '',
    '| Category | Pass Rate (95% Wilson CI) | Median Score |',
    '|---|---|---|',
  ]
  for (const cat of ['A', 'B', 'C', 'D']) {
    const entry = tm.byCategory?.[cat]
    if (!entry) continue
    lines.push(`| Class ${cat} | ${ci(entry.passRate)} | ${pct(entry.medianRate)} |`)
  }
  if (tm.eer) {
    lines.push('', `**EER Threshold Suggestion**: τ = ${(tm.eer.threshold * 100).toFixed(1)}% (EER ${pct(tm.eer.eer)}, FPR ${pct(tm.eer.fpr)}, FNR ${pct(tm.eer.fnr)})`)
  }

  lines.push('', '## Unstable Samples (spread > 0.20 or split repeats)', '')
  if (!tm.unstable.length) {
    lines.push('- None')
  } else {
    for (const row of tm.unstable) {
      lines.push(`- \`${row.id}\` (Class ${row.category}): median ${pct(row.median)}, spread ${row.spread.toFixed(3)}, consistent=${row.consistent}`)
    }
  }

  const edgeRows = tm.samples.filter(s => s.category === 'C')
  if (edgeRows.length) {
    lines.push('', '## Class C (Edge / Boundary) Diagnostic Log', '', '| ID | Median | Spread | Verdict | Consistent |', '|---|---|---|---|---|')
    for (const row of edgeRows) {
      lines.push(`| \`${row.id}\` | ${pct(row.median)} | ${row.spread.toFixed(3)} | ${row.verdict ? 'PASS' : 'FAIL'} | ${row.consistent ? 'yes' : 'no'} |`)
    }
  }

  if (comparison) {
    lines.push('', `## Comparison vs Previous Baseline (max allowed drop: ${(comparison.maxDrop * 100).toFixed(0)}%)`, '', '| Metric | Previous | Current | Delta | Status |', '|---|---|---|---|---|')
    for (const d of comparison.diffs) {
      const sign = d.delta >= 0 ? '+' : ''
      lines.push(`| ${d.metric} | ${pct(d.previous)} | ${pct(d.current)} | ${sign}${(d.delta * 100).toFixed(1)} pts | ${d.regressed ? 'REGRESSED' : 'OK'} |`)
    }
  }

  return lines.join('\n') + '\n'
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      input: { type: 'string' },
      compare: { type: 'string' },
      out: { type: 'string' },
      'max-drop': { type: 'string', default: '0.05' },
      'allow-regression': { type: 'boolean', default: false },
    },
  })
  if (!values.input) {
    console.error('Usage: node tests/calib-report.mjs --input <report.json> [--compare <prev.json>] [--out docs/calibration/YYYYMMDD.md]')
    process.exit(2)
  }
  const current = JSON.parse(readFileSync(resolve(values.input), 'utf8'))
  const maxDrop = Number(values['max-drop'])
  const comparison = values.compare
    ? compareReports(JSON.parse(readFileSync(resolve(values.compare), 'utf8')), current, maxDrop)
    : null
  const date = (current.generatedAt ?? new Date().toISOString()).slice(0, 10).replaceAll('-', '')
  const outPath = resolve(values.out ?? resolve(import.meta.dirname, `../docs/calibration/${date}.md`))
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, renderCalibrationMarkdown(current, comparison))
  console.log('Wrote calibration markdown report: ' + outPath)
  const metrics = current.thresholdMetrics ?? evaluateThreshold(current.details ?? [], (current.threshold ?? 70) / 100, 'rate')
  if (!metrics.gates.tprPass || !metrics.gates.fprPass || !metrics.gates.stabilityPass) {
    console.error('Calibration did not meet TPR, FPR or repeat stability targets: ' + JSON.stringify(metrics.gates))
    process.exitCode = 1
  }
  if (comparison && !comparison.passed && !values['allow-regression']) {
    console.error('Calibration regression exceeded ' + (maxDrop * 100).toFixed(1) + '%: ' + JSON.stringify(comparison.regressions))
    process.exit(1)
  }
}
