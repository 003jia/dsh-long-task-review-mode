/** Presentation-only journal entry for a tool batch that has no public assistant text. */
export declare const STEP_UPDATE = "plugin:long-task/step-action";
export declare const actionKeys: readonly ["readFile", "editFile", "writeFile", "search", "command", "program", "plan", "review", "tool"];
export type ActionKey = typeof actionKeys[number];
export interface StepAction {
    kind: ActionKey;
    detail: string;
}
export interface StepUpdate {
    sourceSeq: number;
    actions: StepAction[];
    remaining: number;
}
declare module '@deepseek-ai/dsh-session/types' {
    interface PluginRecordMap {
        'plugin:long-task/step-action': StepUpdate;
    }
}
/** Historical plugin payloads are untyped, including those from newer versions. */
export declare function isStepUpdate(value: unknown): value is StepUpdate;
