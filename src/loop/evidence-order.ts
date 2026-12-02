export function orderItemEvidence(parts: {
  behavior: readonly string[]; failures: readonly string[]; checks: readonly string[];
  testDiffs: readonly string[]; cited: readonly string[]; code: string; recent: readonly string[]
}): string[] {
  return [...parts.behavior, 'Self-reported completion is not independent evidence.',
    ...parts.failures, ...parts.checks, ...parts.testDiffs, ...parts.cited,
    ...(parts.code ? ['[Host-collected deliverable evidence]\n' + parts.code] : []), ...parts.recent]
}
