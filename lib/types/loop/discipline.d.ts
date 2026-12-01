import type { Context, Volatile } from '@deepseek-ai/cordis';
import type { Agent, PreStepDecision } from '@deepseek-ai/dsh-agent';
export type DisciplineMode = 'off' | 'observe' | 'advisory' | 'guard';
export type DisciplineScope = 'all' | 'ordinary';
export interface DisciplineConfigSlice {
    disciplineMode: Volatile<DisciplineMode>;
    disciplineScope: Volatile<DisciplineScope>;
    disciplineReadMemory: Volatile<boolean>;
    disciplineReplyStats: Volatile<boolean>;
    disciplineCallLimit: Volatile<number>;
    disciplineTurnTokens: Volatile<number>;
    disciplineMinRounds: Volatile<number>;
    disciplineContextWarn: Volatile<number>;
    disciplineReviewAt: Volatile<number>;
    disciplineSessionStop: Volatile<number>;
    disciplineStopAfter: Volatile<number>;
}
export declare function formatDurationCompact(ms: number): string;
export declare function formatTokensZh(value: number): string;
export interface DisciplineController {
    /** Refresh context measurement and enforce repeated-denial turn termination before a model step. */
    beforeStep(agent: Agent, turn: number, signal: AbortSignal): Promise<PreStepDecision | undefined>;
}
export declare function registerDiscipline(ctx: Context, config: DisciplineConfigSlice): DisciplineController;
