/** Pure borderline detection and one-shot primary-model arbitration decisions. */

/** One overall assessment that failed inside the configured threshold band. */
export interface Borderline {
  turn: number
  fingerprint: string
  candidate: string
  rate: number
  at: number
}

/**
 * Whether an unsuccessful overall percentage falls inside `threshold ± margin`.
 * A margin of 0 disables arbitration. The caller supplies an assessment that did
 * not pass, so an at-or-above-threshold rate may still be borderline.
 * @param input - overall rate (0–100), acceptance threshold and margin (0–20).
 * @returns whether the primary model may be asked for a qualitative review.
 */
export function inBorderlineBand(input: { rate: number; threshold: number; margin: number }): boolean {
  if (!(input.margin > 0) || input.rate < 0 || input.rate > 100) return false
  return input.rate >= input.threshold - input.margin && input.rate < input.threshold + input.margin
}

/**
 * Whether one pending borderline may still be arbitrated. Only the current turn's
 * borderline for exactly the current candidate/evidence fingerprint is admitted,
 * and each fingerprint is arbitrated at most once.
 * @param input - pending borderline, current turn, current fingerprint and consumed fingerprints.
 * @returns whether a primary-model arbitration submission is admissible.
 */
export function canArbitrate(input: { borderline: Borderline | null; turn: number; fingerprint: string; arbitrated: readonly string[] }): boolean {
  const pending = input.borderline
  if (pending === null || pending.turn !== input.turn) return false
  if (pending.fingerprint === '' || pending.fingerprint !== input.fingerprint) return false
  return !input.arbitrated.includes(pending.fingerprint)
}

/**
 * The primary model can only confirm a borderline failure; it cannot substitute a
 * lower bar. Mandatory criteria must be explicitly confirmed.
 * @param input - self-reported rate (0–100) and mandatory-criteria confirmation.
 * @returns whether the arbitration converts the borderline failure into acceptance.
 */
export function arbitrationPassed(input: { rate: number; threshold: number; criticalSatisfied?: boolean | undefined }): boolean {
  return input.rate >= input.threshold && input.criticalSatisfied === true
}
