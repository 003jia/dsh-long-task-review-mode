import type { CheckResult } from './checks.ts';
/** Retain an actual failure and the runner's final counters even in long TAP streams. */
export declare function behaviorOutput(stdout: string, stderr: string): string;
/** A successful process may still have run only Node's implicit file test or skipped examples. */
export declare function behaviorResult(file: string, result: CheckResult): {
    status: 'passed' | 'failed' | 'missing';
    summary: string;
    details: string;
};
