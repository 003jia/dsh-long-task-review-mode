const mean = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null

const median = values => {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/** Compare labeled candidates using the average of each candidate's repeat measurements. */
export function summarize(rows) {
  const stats = new Map()
  for (const { label, values } of rows) {
    if (label !== 'good' && label !== 'bad') continue
    for (const [name, readings] of Object.entries(values)) {
      const finite = readings.filter(Number.isFinite)
      if (!finite.length) continue
      if (!stats.has(name)) stats.set(name, { good: [], bad: [], spreads: [] })
      const group = stats.get(name)
      group[label].push(mean(finite))
      group.spreads.push(Math.max(...finite) - Math.min(...finite))
    }
  }
  return [...stats].map(([name, { good, bad, spreads }]) => {
    let wins = 0
    for (const positive of good) {
      for (const negative of bad) wins += positive > negative ? 1 : positive === negative ? 0.5 : 0
    }
    return {
      name,
      good: { n: good.length, mean: mean(good) },
      bad: { n: bad.length, mean: mean(bad) },
      auc: good.length && bad.length ? wins / (good.length * bad.length) : null,
      spread: mean(spreads),
    }
  })
}

/** Wilson score confidence interval (default 95%, z=1.96) for small-sample binomial proportions. */
export function wilsonInterval(successes, total, z = 1.959963984540054) {
  if (!Number.isFinite(total) || total <= 0) {
    return { rate: null, low: null, high: null, successes: 0, total: 0 }
  }
  const p = successes / total
  const z2 = z * z
  const denom = 1 + z2 / total
  const center = (p + z2 / (2 * total)) / denom
  const half = (z * Math.sqrt((p * (1 - p) + z2 / (4 * total)) / total)) / denom
  return {
    rate: p,
    low: Math.max(0, center - half),
    high: Math.min(1, center + half),
    successes,
    total,
  }
}

/**
 * Evaluate thresholded TPR / FPR / FNR / Accuracy@τ, stratified B/D FPR, repeat consistency,
 * unstable sample list (spread > 0.20 or split verdict), and ROC Equal Error Rate (EER) τ suggestion.
 */
export function evaluateThreshold(rows, threshold = 0.70, readout = 'rate') {
  const scored = []
  for (const row of rows) {
    const readings = (row.values?.[readout] ?? []).filter(Number.isFinite)
    if (!readings.length) continue
    const med = median(readings)
    const spread = Math.max(...readings) - Math.min(...readings)
    const repeatVerdicts = Array.isArray(row.samples) && row.samples.length === readings.length
      ? row.samples.map(s => Boolean(s.passed))
      : readings.map(v => v >= threshold)
    const passCount = repeatVerdicts.filter(Boolean).length
    const verdict = passCount > repeatVerdicts.length / 2
    const consistent = passCount === 0 || passCount === repeatVerdicts.length
    const expect = typeof row.expect === 'boolean' ? row.expect : row.label === 'good'
    const category = row.category ?? (expect ? 'A' : 'B')
    scored.push({
      id: row.id, category, expect, label: expect ? 'good' : 'bad',
      median: med, spread, verdict, consistent, repeatVerdicts,
    })
  }

  const positives = scored.filter(r => r.expect === true)
  const coreNegatives = scored.filter(r => r.expect === false && r.category !== 'C')
  const allNegatives = scored.filter(r => r.expect === false)
  const negativesForFpr = coreNegatives.length > 0 ? coreNegatives : allNegatives

  const tp = positives.filter(r => r.verdict === true).length
  const fp = negativesForFpr.filter(r => r.verdict === true).length
  const correct = scored.filter(r => r.verdict === r.expect).length
  const consistentCount = scored.filter(r => r.consistent).length

  const tpr = wilsonInterval(tp, positives.length)
  const fpr = wilsonInterval(fp, negativesForFpr.length)
  const fnr = tpr.rate === null ? null : 1 - tpr.rate
  const accuracy = wilsonInterval(correct, scored.length)
  const consistency = wilsonInterval(consistentCount, scored.length)

  const byCategory = {}
  for (const cat of ['A', 'B', 'C', 'D']) {
    const group = scored.filter(r => r.category === cat)
    if (!group.length) continue
    const passed = group.filter(r => r.verdict === true).length
    byCategory[cat] = {
      passRate: wilsonInterval(passed, group.length),
      medianRate: median(group.map(r => r.median)),
    }
  }

  const unstable = scored
    .filter(r => r.spread > 0.20 || !r.consistent)
    .map(r => ({ id: r.id, category: r.category, median: r.median, spread: r.spread, consistent: r.consistent }))

  // Compute EER (Equal Error Rate) threshold suggestion from positives vs core negatives.
  let eer = null
  if (positives.length > 0 && negativesForFpr.length > 0) {
    const candidates = [...new Set([
      ...positives.map(r => r.median),
      ...negativesForFpr.map(r => r.median),
      threshold,
    ])].sort((a, b) => a - b)
    let best = null
    for (const tau of candidates) {
      const fnRate = positives.filter(r => r.median < tau).length / positives.length
      const fpRate = negativesForFpr.filter(r => r.median >= tau).length / negativesForFpr.length
      const diff = Math.abs(fnRate - fpRate)
      const rate = (fnRate + fpRate) / 2
      if (!best || diff < best.diff || (diff === best.diff && rate < best.eer)) {
        best = { threshold: tau, fnr: fnRate, fpr: fpRate, eer: rate, diff }
      }
    }
    if (best) eer = { threshold: best.threshold, eer: best.eer, fpr: best.fpr, fnr: best.fnr }
  }

  const maxSpread = scored.length ? Math.max(...scored.map(r => r.spread)) : 0
  return {
    threshold,
    readout,
    total: scored.length,
    tpr,
    fpr,
    fnr,
    accuracy,
    consistency,
    maxSpread,
    byCategory,
    unstable,
    eer,
    gates: {
      tprPass: tpr.rate !== null && tpr.rate >= 0.90,
      fprPass: fpr.rate !== null && fpr.rate <= 0.10,
      stabilityPass: maxSpread <= 0.20 && unstable.length === 0,
    },
    samples: scored,
  }
}

/**
 * Compare a current calibration report against a baseline report.
 * Flags any regression exceeding `maxDrop` (default 5 percentage points).
 */
export function compareReports(previous, current, maxDrop = 0.05) {
  const pick = report => {
    const rateStat = (report.stats ?? []).find(s => s.name === 'rate')
    const tm = report.thresholdMetrics ?? evaluateThreshold(report.details ?? [], (report.threshold ?? 70) / 100)
    return {
      auc: rateStat?.auc ?? null,
      tpr: tm.tpr?.rate ?? null,
      specificity: tm.fpr?.rate === null || tm.fpr?.rate === undefined ? null : 1 - tm.fpr.rate,
      accuracy: tm.accuracy?.rate ?? null,
      consistency: tm.consistency?.rate ?? null,
    }
  }
  const prev = pick(previous)
  const curr = pick(current)
  const diffs = []
  const regressions = []
  for (const key of ['auc', 'tpr', 'specificity', 'accuracy', 'consistency']) {
    const a = prev[key], b = curr[key]
    if (a === null || b === null) continue
    const delta = b - a
    const regressed = delta < -maxDrop - 1e-12
    const entry = { metric: key, previous: a, current: b, delta, regressed }
    diffs.push(entry)
    if (regressed) regressions.push(entry)
  }
  return { maxDrop, diffs, regressions, passed: regressions.length === 0 }
}
