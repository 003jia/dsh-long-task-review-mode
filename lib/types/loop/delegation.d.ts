/** Protocol guidance for optional parallel delegation of independent execution tasks. */
export declare const MIN_DELEGATES = 1;
export declare const MAX_DELEGATES = 8;
/** Resolve the configured fan-out to the supported range; an unusable value falls back to 3. */
export declare function delegateLimit(maxDelegates: number): number;
/**
 * Append-only protocol text that lets the primary model fan out independent plan items.
 * Returns an empty string while the user has not enabled the setting.
 */
export declare function delegationGuidance(policy: {
    enabled: boolean;
    maxDelegates: number;
}): string;
