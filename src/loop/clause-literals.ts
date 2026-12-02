/** Extract explicit examples while leaving semantic categories to the human review. */
const quoted = /\x60([^\x60\n]+)\x60|"([^"\n]{1,40})"|“([^”\n]{1,40})”|(?<![\p{L}\d])'([^'\n]{1,40})'/gu
const arrow = /(?:([+-]?\d+(?:\.\d+)?)|([A-Za-z_][\w.-]*))\s*(?:→|->|=>)/g
const standaloneNumber = /(?<![A-Za-z0-9_.:+-])[+-]?\d+(?:\.\d+)?(?![A-Za-z0-9_.:%+-])/g

export function clauseLiterals(clause: string): string[] {
  const candidates: {index: number; text: string}[] = []
  const spans: [number,number][] = []
  for (const match of clause.matchAll(quoted)) {
    candidates.push({index:match.index,text:(match[1] ?? match[2] ?? match[3] ?? match[4] ?? '').trim()})
    spans.push([match.index, match.index+match[0].length])
  }
  const outsideQuotes = (index: number) => !spans.some(([start,end])=>index>=start && index<end)
  for (const match of clause.matchAll(arrow)) {
    if (outsideQuotes(match.index)) candidates.push({index:match.index,text:match[1] ?? match[2] ?? ''})
  }
  for (const match of clause.matchAll(standaloneNumber)) {
    if (outsideQuotes(match.index)) candidates.push({index:match.index,text:match[0]})
  }
  return [...new Set(candidates.sort((a,b)=>a.index-b.index).map(value=>value.text).filter(Boolean))]
}

export function missingLiterals(literals: readonly string[], sources: readonly string[]): string[] {
  return literals.filter(literal => {
    const escaped = literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const boundary = new RegExp('(?<![A-Za-z0-9_.-])' + escaped + '(?![A-Za-z0-9_.-])')
    return !sources.some(source => boundary.test(source))
  })
}
