import type { Context } from '@deepseek-ai/cordis';
import { type ActionKey, type StepUpdate } from '../step-update.ts';
declare module '@deepseek-ai/dsh-client-ui-chat/client' {
    interface ChatNodeDataMap {
        'long-task-step-action': StepUpdate;
    }
}
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        longTaskStep: ActionKey | 'next' | 'more';
    }
}
export declare function registerStepActionRow(ctx: Context): void;
