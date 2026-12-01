/** Host-owned reviewer selection, credential references, bounded Jev HTTP requests and read-only subagent review. */
import { Service, type Context } from '@deepseek-ai/cordis';
import type { Agent } from '@deepseek-ai/dsh-agent';
import type { Config } from './index.ts';
import type { LayaCompletionRequest, LayaCompletionScore } from './laya/types.ts';
import { type ReviewerSelection, type ReviewerSettings, type ReviewerView } from './reviewer-wire.ts';
declare module '@deepseek-ai/cordis' {
    interface Context {
        reviewers: Reviewers;
    }
}
export declare class Reviewers extends Service {
    private config;
    static inject: string[];
    private lifetime;
    private checking;
    private verifiedRevision;
    private testResult;
    private error;
    private errorBackend;
    constructor(ctx: Context, config: Config);
    [Service.init](): AsyncGenerator<() => void, void, void>;
    selection(): ReviewerSelection;
    view(): Promise<ReviewerView>;
    /** A provider that can start a read-only child under the plan preset with a depth cap. */
    private subagentCapable;
    /** Resolve the runtime, provider and capabilities an independent review requires; explicit selections never fall back. */
    private subagentTarget;
    private subagentStatus;
    save(settings: ReviewerSettings, apiKey?: string): Promise<void>;
    require(selection: ReviewerSelection | null): Promise<void>;
    cancel(): void;
    test(backend: 'laya' | 'jev' | 'subagent'): Promise<void>;
    evaluate(selection: ReviewerSelection | null, request: LayaCompletionRequest, signal: AbortSignal, agent?: Agent): Promise<LayaCompletionScore>;
    /**
     * One read-only reviewer child. It verifies cited files itself and returns one strict JSON verdict;
     * malformed output, cancellation or an abnormal stop never records a pass.
     */
    private evaluateSubagent;
}
