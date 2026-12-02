import { classifyProtectedPath } from './test-guard.ts'

export interface StubFinding { kind: 'stub' | 'deferral' | 'todo'; text: string }

const stub = /\bthrow\s+new\s+Error\s*\(\s*(['"`])[^\n]*?(?:\bTODO\b|not implemented|unimplemented|未实现)[^\n]*?\1|\b(?:raise|throw)(?:\s+new)?\s+NotImplementedError\b|\b(?:todo|unimplemented)!\(/i
const todo = /(?:^\s*(?:#|\*|<!--)|\/\/|\/\*)\s*(?:TODO|FIXME)\b/i
const deferral = /暂未实现|尚未实现|后续再补|后续补|以后再做|not yet implemented|left as a (?:stub|placeholder)|will be implemented later/i

export function stubFindings(input: {diff: string; result: string}): StubFinding[] {
  const findings: StubFinding[] = []
  let file = ''
  for (const line of input.diff.split(/\r?\n/)) {
    if (line.startsWith('diff --git ')) file = ''
    if (line.startsWith('+++ ')) {
      file = line.slice(4).replace(/^"?b\//, '').replace(/"$/, '').trimEnd()
      continue
    }
    if (!file || file === '/dev/null' || classifyProtectedPath(file) || /\.(?:md|rst|txt)$/i.test(file) || !line.startsWith('+')) continue
    const text = line.slice(1).trim()
    if (todo.test(text)) findings.push({kind:'todo',text:`${file}: ${text.slice(0,240)}`})
    else if (!/^(?:\/\/|\/\*|\*|#\s)/.test(text) && stub.test(text)) findings.push({kind:'stub',text:`${file}: ${text.slice(0,240)}`})
  }
  const deferred = deferral.exec(input.result)
  if (deferred) findings.push({kind:'deferral',text:deferred[0]})
  return findings
}
