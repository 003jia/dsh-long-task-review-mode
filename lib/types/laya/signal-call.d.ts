import { type ReviewSignal, type SignalTaskType } from '../reviewer-signals.ts';
/** Secondary inference may fail without discarding the primary score of an observation-only job. */
export declare function collectSignals(mode: 'observe' | 'gate', taskType: SignalTaskType, ask: (questions: Record<string, unknown>) => Promise<unknown>, warn: (message: string) => void, excluded?: readonly string[]): Promise<ReviewSignal[] | undefined>;
