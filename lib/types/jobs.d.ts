/** Durable session-bound jobs; the session journal owns persistence, independent of chat compression. */
import { type FeedbackDecision } from './feedback.ts';
import { type Context, Service } from '@deepseek-ai/cordis';
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type { Agent } from '@deepseek-ai/dsh-agent';
import { type Session } from '@deepseek-ai/dsh-session';
import type { LayaCompletionRequest, LayaCompletionScore, LayaTaskAssessment } from './laya/types.ts';
import type { Config } from './index.ts';
import { type JobState, type JobDelta, type Snapshot, type Request, type Acceptance, type BudgetLimits } from './wire.ts';
import type { StickyController } from './loop/sticky.ts';
declare module '@deepseek-ai/dsh-session-projection' {
    interface SessionProjectionMap {
        'long-task-job': JobState;
    }
}
declare module '@deepseek-ai/cordis' {
    interface Context {
        longTasks: LongTasks;
    }
}
/** Top-level fields that changed between two job states; identity fields always travel with a delta. */
export declare function jobDelta(previous: JobState, next: JobState): Partial<JobState>;
export declare class LongTasks extends TypertRemoteService {
    private config;
    static inject: string[];
    private stopped;
    private seenSessions;
    private masks;
    private turnJobs;
    private verifiedTurn;
    private readonly priorPending;
    private jobsHandle?;
    private sticky?;
    attachSticky(sticky: StickyController): void;
    private readonly manifestCaches;
    private manifestCache;
    private readonly lastWritten;
    private readonly writeCounts;
    private writes;
    constructor(ctx: Context, config: Config);
    [Service.init](): AsyncGenerator<() => void, void, void>;
    /** Read the same live call limit and durable job the native guard uses. */
    toolBudget(session: Session): {
        job: JobState;
        limit: number;
    };
    /** Live settings snapshot captured when a job is created. */
    budgetLimits(): BudgetLimits;
    /** Effective ceilings: the job's creation snapshot plus extensions; legacy jobs without a snapshot follow live settings. */
    jobLimits(job: JobState): BudgetLimits;
    /** Determine owned task-tool availability before the model step is admitted. */
    toolVisible(agent: Agent): boolean;
    budgetIssue(job: JobState): string | null;
    state(session: Session): JobState;
    active(agent: Agent): boolean;
    update(session: Session, job: JobState): void;
    pause(agent: Agent, reason: string): void;
    /** Re-read accepted deliverables and publish detected changes. Safe to call before scoring or once per turn. */
    verifyChanges(agent: Agent, signal: AbortSignal): Promise<void>;
    before(agent: Agent, signal: AbortSignal): Promise<void>;
    revalidate(agent: Agent, ids: string[], reason: string): void;
    unresolvedChanges(agent: Agent): JobState['changes'];
    assertUnchanged(agent: Agent): void;
    evaluate(agent: Agent, request: LayaCompletionRequest, signal: AbortSignal): Promise<LayaCompletionScore>;
    route(agent: Agent, kind: 'coding' | 'non_coding', reason: string, signal: AbortSignal): Promise<void>;
    prepare(agent: Agent, item: LayaTaskAssessment, signal: AbortSignal): Promise<Acceptance>;
    accept(agent: Agent, prepared: Acceptance, score: number | null, signal: AbortSignal): Promise<void>;
    attempt(agent: Agent, key: string): void;
    verdict(agent: Agent, passed: boolean): void;
    completed(agent: Agent): void;
    snapshot(id?: string): Promise<Snapshot>;
    awaitPlanConfirmation(agent: Agent): Promise<void>;
    request(raw: Request): Promise<Snapshot>;
    /** Admit a real follow-up through the same session driver as the composer, including cold desktop sessions. */
    private wakeSession;
    decideFeedback(agent: Agent, decision: FeedbackDecision, callIds: readonly string[], signal: AbortSignal): Promise<void>;
    private dispatch;
}
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        'long-task-state': {
            kind: 'long-task-state';
            form: 'notice';
            summary: string;
            job: JobState;
        };
        'long-task-supplement': {
            kind: 'long-task-supplement';
            form: 'notice';
            summary: string;
        };
    }
}
declare module '@deepseek-ai/dsh-session/types' {
    interface PluginRecordMap {
        'plugin:long-task/state': JobState | JobDelta;
    }
}
