import type { ReviewSignal } from '../reviewer-signals.ts';
interface HostSignalInput {
    cwd: string;
    affectedPaths: readonly string[];
    evidenceIds: readonly string[];
    planPaths: readonly string[];
    receipts: Readonly<Record<string, string>>;
    writes: Readonly<Record<string, number>>;
}
/** Use only observed write/receipt events. Facts that cannot be determined have no signal. */
export declare function hostSignals(input: HostSignalInput): ReviewSignal[];
export {};
