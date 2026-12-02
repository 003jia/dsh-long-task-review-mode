import {retiredReviewerSignals} from '../reviewer-signal-policy.ts'

export const signalEn = {
  signal_correctness: 'Correct behavior', signal_verification: 'Tested behavior',
  signal_consistency: 'Claim matches evidence', signal_closure: 'No outstanding work',
  signal_scope: 'Within scope', signal_accuracy: 'Accurate content', signal_actionability: 'Actionable conclusion',
  signal_freshness: 'Verified after last edit', signal_receiptHealth: 'Successful receipts', signal_outOfScope: 'Only planned files changed',
  signal_testIntegrity: 'Test files intact', signal_noWeakening: 'No test/type weakening', signal_skipDelta: 'No added skipped tests',
}

export const signalZh: Record<keyof typeof signalEn, string> = {
  signal_correctness: '运行正确', signal_verification: '实测验证', signal_consistency: '言证一致',
  signal_closure: '无遗留项', signal_scope: '范围克制', signal_accuracy: '内容准确', signal_actionability: '可执行结论',
  signal_freshness: '验证晚于修改', signal_receiptHealth: '回执健康', signal_outOfScope: '无计划外写入',
  signal_testIntegrity: '测试文件完整', signal_noWeakening: '无削弱写法', signal_skipDelta: '跳过用例未增加',
}

export const signalKeys = (Object.keys(signalEn) as (keyof typeof signalEn)[])
  .filter(key=>!(retiredReviewerSignals as readonly string[]).includes(key.slice('signal_'.length)))

export function signalLabel(name: string, t: (key: keyof typeof signalEn) => string): string {
  const key = `signal_${name}`
  return Object.hasOwn(signalEn, key) ? t(key as keyof typeof signalEn) : name
}
