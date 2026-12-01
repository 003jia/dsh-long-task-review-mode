import { z } from 'zod';
export type SignalTaskType = 'execution' | 'opinion';
export interface ReviewSignal {
    name: string;
    source: 'laya' | 'host';
    rate: number;
    confidence: number | null;
}
export declare const signalSchema: z.ZodType<ReviewSignal>;
interface BinaryQuestion {
    type: 'noul';
    instructions: string;
    criteria: {
        true: string;
        false: string;
    };
}
export declare const signalNames: string[];
/** Each binary question has its own evidence criteria and a fixed probability direction. */
export declare function signalQuestions(taskType: SignalTaskType): Record<string, BinaryQuestion>;
/** Convert answer probabilities to comparable, higher-is-better rates. */
export declare function readSignals(taskType: SignalTaskType, answers: unknown): ReviewSignal[];
export declare function gateFailures(signals: readonly ReviewSignal[] | undefined, gates: Readonly<Record<string, number>>): string[];
/** Missing host observations are allowed. Missing gated Laya answers are reported by name. */
export declare function missingGated(taskType: SignalTaskType, signals: readonly ReviewSignal[] | undefined, gates: Readonly<Record<string, number>>): string[];
export declare function signalRepairHint(names: readonly string[]): string;
export {};
