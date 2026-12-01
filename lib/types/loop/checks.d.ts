export interface CheckResult {
    command: string;
    exitCode: number | null;
    output: string;
    timedOut: boolean;
    denied?: string;
}
/** One command runner; production routes through the deployment shell and approval services. */
export type CheckRunner = (command: string, cwd: string, signal: AbortSignal) => Promise<CheckResult>;
export declare const CHECK_OUTPUT_LIMIT = 4000;
/** How a plan-declared check reaches the shell under one sandbox mode and approval policy. */
export type CheckApprovalPlan = 'direct' | 'ask' | 'denied';
/**
 * Decide whether a plan check needs an approval request.
 * A `danger-full-access` session already runs commands without a sandbox or an
 * approval prompt, so requesting approval would deny every check under the
 * `never` policy that normally accompanies that mode. Other modes keep the
 * approval gate; `never` there cannot ask and therefore cannot run.
 * @param sandboxMode - the session's effective sandbox mode, when known.
 * @param policy - the session's effective approval policy.
 * @returns `direct` to execute, `ask` to request approval once per command, or `denied` when the policy forbids asking.
 */
export declare function checkApprovalPlan(sandboxMode: string | undefined, policy: string): CheckApprovalPlan;
/**
 * Environment retained for plan checks. Provider and cloud credentials are not
 * copied; the shell executor additionally applies its own credential scrub.
 * @returns the minimal environment entries present on this host.
 */
export declare function checkEnvironment(): Record<string, string>;
export declare function checkOutput(output: string, format: 1 | 2): string;
/** Direct fallback used only when the deployment composes no shell executor. */
export declare const directCheckRunner: (command: string, cwd: string, signal: AbortSignal, format?: 1 | 2) => Promise<CheckResult>;
/**
 * Run declared shell commands sequentially in the job workspace.
 * @param cwd - session working directory the plan was written for.
 * @param commands - plan.md `checks` entries.
 * @param signal - cancellation; aborted runs reject instead of returning partial results.
 * @param run - execution path; defaults to the direct fallback for compositions without a shell service.
 * @returns one bounded result per command, in declaration order.
 */
export declare function runChecks(cwd: string, commands: readonly string[], signal: AbortSignal, run?: CheckRunner): Promise<CheckResult[]>;
