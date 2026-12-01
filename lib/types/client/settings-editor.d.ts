import type { LayaSettings, LayaView } from '../laya/types.ts';
import type { ReviewerView } from '../reviewer-wire.ts';
import type { Request, Snapshot } from '../wire.ts';
import type { Key } from './locales.ts';
export interface SettingsActions {
    act(request: Request): Promise<Snapshot>;
    layaStatus(): Promise<LayaView>;
    saveLaya(patch: Partial<LayaSettings>): Promise<LayaView>;
    reconnect(): Promise<LayaView>;
}
export interface SaveStatus {
    label?: Key;
    state: 'idle' | 'saving' | 'saved' | 'error';
    error: string;
    retry(): void;
}
export declare class SaveGroup<T extends object> implements SaveStatus {
    saved: T;
    private write;
    private notify;
    label?: Key;
    state: SaveStatus['state'];
    error: string;
    private pending;
    private writing?;
    constructor(saved: T, write: (patch: Partial<T>) => Promise<T>, notify: () => void);
    get value(): T;
    change(patch: Partial<T>, label: Key): void;
    retry(): void;
    private flush;
}
declare function createGroups(editor: SettingsEditor, snapshot: Snapshot, laya: LayaView): {
    policy: SaveGroup<{
        independentReview: boolean;
        nonCodingMode: "direct" | "selfCheck" | "independent";
        reviewerArbitration: boolean;
        reviewerArbitrationMargin: number;
        reviewerSignals: "off" | "observe" | "gate";
        reviewerSignalGates: Record<string, number>;
        testGuard: "off" | "observe" | "gate";
    }>;
    delegation: SaveGroup<{
        autoDelegate: boolean;
        maxDelegates: number;
    }>;
    budget: SaveGroup<{
        threshold: number;
        noProgressLimit: number;
        maxToolCalls: number;
        maxAssessments: number;
        maxMinutes: number;
    }>;
    cost: SaveGroup<{
        maxCost: number;
        inputPerMillion: number;
        outputPerMillion: number;
        maxModelTokens: number;
    }>;
    loop: SaveGroup<{
        deferMcpTools: boolean;
        confirmPlan: boolean;
        maxToolTurns: number;
        snipAtRatio: number;
        compactAtRatio: number;
        turnTokenBudget: number;
        budgetCompletionRatio: number;
        budgetDiminishingDelta: number;
        maxTokensRecoveryLimit: number;
        planAgentModel: string | null;
        scope: "all" | "long";
        disciplineMode: "off" | "observe" | "advisory" | "guard";
        disciplineScope: "all" | "ordinary";
        disciplineReadMemory: boolean;
        disciplineReplyStats: boolean;
        disciplineCallLimit: number;
        disciplineTurnTokens: number;
        disciplineMinRounds: number;
        disciplineContextWarn: number;
        disciplineReviewAt: number;
        disciplineSessionStop: number;
        disciplineStopAfter: number;
        disciplineStickyEnabled: boolean;
        disciplineStickyTtlMinutes: number;
        layaReviewMaxRepairs: number;
        layaReviewTimeoutMs: number;
        layaReviewStallRounds: number;
    }>;
    reviewer: SaveGroup<{
        apiKey: string;
        backend: "laya" | "jev" | "subagent";
        endpoint: string;
        model: string;
        timeoutMs: number;
        codeEvidence: boolean;
        subagentProvider: string;
        subagentModelProvider: string;
        subagentModel: string;
    }>;
    laya: SaveGroup<LayaSettings>;
};
/** The editor belongs to the plugin so a closing settings pane can finish its last write. */
export declare class SettingsEditor {
    actions: SettingsActions;
    groups?: ReturnType<typeof createGroups>;
    reviewer?: ReviewerView;
    laya?: LayaView;
    loadError: string;
    private revision;
    private opening;
    private listeners;
    constructor(actions: SettingsActions);
    subscribe: (listener: () => void) => () => void;
    version: () => number;
    notify: () => void;
    open(): Promise<void>;
}
export {};
