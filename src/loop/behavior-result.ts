import {basename} from 'node:path'
import type {CheckResult} from './checks.ts'
import {excerpt} from './output-excerpt.ts'

/** Retain an actual failure and the runner's final counters even in long TAP streams. */
export function behaviorOutput(stdout: string, stderr: string): string {
  const failure = /^(?:\s*)not ok \d+[^\n]*/m.exec(stdout)
  const standard = failure && stdout.length > 4000
    ? excerpt(stdout.slice(0, failure.index), 360) + '\n' + stdout.slice(failure.index, failure.index + 2400) + '\n' + stdout.slice(-850)
    : excerpt(stdout, 4000)
  return standard + (stderr ? '\n[stderr]\n' + excerpt(stderr, 650) : '')
}

/** A successful process may still have run only Node's implicit file test or skipped examples. */
export function behaviorResult(file: string, result: CheckResult): { status: 'passed' | 'failed' | 'missing'; summary: string; details: string } {
  const [stdout] = result.output.split('\n[stderr]\n', 1)
  const totals = /^# tests (\d+)\r?\n# suites \d+\r?\n# pass (\d+)\r?\n# fail (\d+)\r?\n# cancelled (\d+)\r?\n# skipped (\d+)\r?\n# todo (\d+)\s*$/gm
  const counts = [...(stdout ?? '').matchAll(totals)].at(-1)?.slice(1).map(Number)
  if (result.denied || result.timedOut || result.exitCode === null) {
    const why = result.denied ? 'approval: ' + result.denied : result.timedOut ? 'timeout' : 'process ended without an exit code'
    return {status: 'missing', summary: why, details: excerpt(result.output, 1000)}
  }
  if (!counts) return {status: 'missing', summary: `exit ${result.exitCode}, node:test TAP summary unavailable`, details: excerpt(result.output, 500)}
  const [tests, passed, failed, cancelled, skipped, todo] = counts
  const summary = `exit ${result.exitCode}, tests=${tests}, pass=${passed}, fail=${failed}, cancelled=${cancelled}, skipped=${skipped}, todo=${todo}`
  if (failed) {
    const diagnostic = /^\s*not ok \d+[^\n]*/m.exec(stdout ?? '')
    const details = diagnostic ? (stdout ?? '').slice(diagnostic.index, diagnostic.index + 2200) : result.output
    return {status: 'failed', summary, details: excerpt(details.trim(), 1700)}
  }
  const names = [...(stdout ?? '').matchAll(/^\s*ok \d+ - (.+?)\s*$/gm)].map(match => match[1]!.trim())
  const normalized = file.replace(/\\/g, '/').replace(/^\.\//, '')
  const onlyFile = tests === 1 && names.length === 1 && [normalized, basename(normalized)].some(path =>
    names[0]!.replace(/\\/g, '/').replace(/^\.\//, '').endsWith('/' + path) || names[0] === path)
  if (result.exitCode !== 0 || !tests || !passed || passed !== tests || cancelled || skipped || todo || onlyFile || !names.length) {
    return {status: 'missing', summary: summary + (onlyFile ? ', only the implicit file subtest ran' : ''), details: excerpt(result.output, 600)}
  }
  return {status: 'passed', summary, details: excerpt(names.join('\n'), 550)}
}
