/** Pure borderline detection and one-shot primary-model arbitration decisions. */
/** One overall assessment that failed inside the configured threshold band. */
export interface Borderline {
    turn: number;
    fingerprint: string;
    candidate: string;
    rate: number;
    at: number;
}
/**
 * Whether an unsuccessful overall percentage falls inside `threshold ± margin`.
 * A margin of 0 disables arbitration. The caller supplies an assessment that did
 * not pass, so an at-or-above-threshold rate may still be borderline.
 * @param input - overall rate (0–100), acceptance threshold and margin (0–20).
 * @returns whether the primary model may be asked for a qualitative review.
 */
export declare function inBorderlineBand(input: {
    rate: number;
    threshold: number;
    margin: number;
}): boolean;
/**
 * Whether one pending borderline may still be arbitrated. Only the current turn's
 * borderline for exactly the current candidate/evidence fingerprint is admitted,
 * and each fingerprint is arbitrated at most once.
 * @param input - pending borderline, current turn, current fingerprint and consumed fingerprints.
 * @returns whether a primary-model arbitration submission is admissible.
 */
export declare function canArbitrate(input: {
    borderline: Borderline | null;
    turn: number;
    fingerprint: string;
    arbitrated: readonly string[];
}): boolean;
/**
 * The primary model can only confirm a borderline failure; it cannot substitute a
 * lower bar. Mandatory criteria must be explicitly confirmed.
 * @param input - self-reported rate (0–100) and mandatory-criteria confirmation.
 * @returns whether the arbitration converts the borderline failure into acceptance.
 */
export declare function arbitrationPassed(input: {
    rate: number;
    threshold: number;
    criticalSatisfied?: boolean | undefined;
}): boolean;
