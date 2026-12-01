import type { Context } from '@deepseek-ai/cordis';
interface ProviderRegistry {
    getProvider(name: string): unknown;
    list?(): readonly string[];
}
/** Resolve currently registered providers on desktop versions with either a list or lookup and lifecycle events. */
export declare function observeSubagentProviders(ctx: Context): (runtime: ProviderRegistry, preferred?: string) => string[];
export {};
