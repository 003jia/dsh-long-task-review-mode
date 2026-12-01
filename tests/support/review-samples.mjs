/** Extract the two class probabilities from the raw output of the six-question review. */
export function reviewProbabilities(json) {
  let answers
  try { answers = JSON.parse(json).answers } catch { /* Historical scores can omit raw output. */ }
  const probability = value => Number.isFinite(value) && value >= 0 && value <= 1 ? value : null
  return {
    criticalProbability: probability(answers?.critical?.probabilities?.satisfied),
    defectProbability: probability(answers?.gap?.probabilities?.defect),
  }
}

/** Read only item assessments produced by this event; cached items are not new observations. */
export function samplesFromJournal(lines, session) {
  const short = session.replace(/^session-/, '').slice(0, 8)
  const samples = []
  for (const line of lines) {
    let event
    try { event = JSON.parse(line) } catch { continue }
    const source = event?.data?.source
    if (event?.type !== 'user/message' || source?.kind !== 'laya-completion-review' || !Number.isSafeInteger(event.seq)) continue
    const review = source.review
    if (!Array.isArray(review?.assessedTaskIds) || !Array.isArray(review.items)) continue
    const assessed = new Set(review.assessedTaskIds)
    const receipts = []
    for (const receipt of Array.isArray(review.evidence) ? review.evidence : []) {
      const match = typeof receipt === 'string' && /^\[([^\]]+)\] ([\s\S]*)$/.exec(receipt)
      if (match) receipts.push([match[1], match[2]])
    }
    for (const item of review.items) {
      if (!assessed.has(item?.id) || !item.score || typeof item.requirement !== 'string' || typeof item.result !== 'string') continue
      const cited = new Set(item.evidenceIds ?? [])
      const {rate, dimensions, gap, criticalSatisfied, inputBytes, evidenceIncluded, evidenceTotal, signals} = item.score
      samples.push({
        id: short+'-'+event.seq+'-'+item.id, session, seq:event.seq, turn:review.turn, taskId:item.id,
        request:{taskType:item.taskType ?? 'execution', requirement:item.requirement, output:item.result,
          evidence:receipts.filter(([id]) => cited.has(id)).map(([,text]) => text), critical:item.critical === true},
        observed:{rate, dimensions, gap, criticalSatisfied, passed:item.passed, inputBytes, evidenceIncluded, evidenceTotal,
          ...reviewProbabilities(item.score.json), ...(Array.isArray(signals) ? {signals} : {})},
        label:null,
      })
    }
  }
  return samples
}
