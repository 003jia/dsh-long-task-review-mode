export const criterionEn = {
  criterionHeading: 'Review by requirement', criterion_satisfied: 'Satisfied', criterion_unmet: 'Unmet', criterion_insufficient: 'Insufficient evidence',
  criterion_unbound_evidence: 'No independent check is linked to this requirement.',
  criterion_incomplete_evidence: 'The linked evidence was incomplete or did not reach Laya in full.',
  criterion_unanswered: 'Laya returned no usable answer for this requirement.',
  criterion_question_budget: 'This requirement exceeded the review input or response budget.',
  criterion_low_confidence: 'Laya flagged its answer as uncertain.',
  criterionOutput: 'View check output', criterionTests: 'Tests run for this requirement',
  criterionModel: 'Laya estimate', criterionHost: 'Host check',
}

export const criterionZh: Record<keyof typeof criterionEn, string> = {
  criterionHeading: '逐条验收', criterion_satisfied: '满足', criterion_unmet: '不满足', criterion_insufficient: '证据不足',
  criterion_unbound_evidence: '缺少与这条要求对应的独立验收回执。',
  criterion_incomplete_evidence: '本次交给 Laya 的证据缺少这条要求的完整检查记录。',
  criterion_unanswered: 'Laya 没有返回这条要求的有效判断。',
  criterion_question_budget: '本次验收的输入或回包额度未能容纳这条要求。',
  criterion_low_confidence: 'Laya 将这条判断标为低置信度。',
  criterionOutput: '查看检查输出', criterionTests: '查看已执行的测试',
  criterionModel: 'Laya 判断（参考）', criterionHost: '宿主检查',
}
