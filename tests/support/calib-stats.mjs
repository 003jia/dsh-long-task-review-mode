const mean = values => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null

/** Compare labeled candidates using the average of each candidate's repeat measurements. */
export function summarize(rows) {
  const stats = new Map()
  for (const {label, values} of rows) {
    if (label !== 'good' && label !== 'bad') continue
    for (const [name, readings] of Object.entries(values)) {
      const finite = readings.filter(Number.isFinite)
      if (!finite.length) continue
      if (!stats.has(name)) stats.set(name, {good:[], bad:[], spreads:[]})
      const group = stats.get(name)
      group[label].push(mean(finite))
      group.spreads.push(Math.max(...finite) - Math.min(...finite))
    }
  }
  return [...stats].map(([name, {good, bad, spreads}]) => {
    let wins = 0
    for (const positive of good) {
      for (const negative of bad) wins += positive > negative ? 1 : positive === negative ? 0.5 : 0
    }
    return {name, good:{n:good.length, mean:mean(good)}, bad:{n:bad.length, mean:mean(bad)},
      auc:good.length && bad.length ? wins / (good.length * bad.length) : null, spread:mean(spreads)}
  })
}
