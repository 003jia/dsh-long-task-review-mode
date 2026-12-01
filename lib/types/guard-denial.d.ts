/** Stable marker for long-task policy denials; failure summaries exclude them. */
export declare const GUARD_DENIED = "GUARD_DENIED: ";
/** Prefix one guard reason with the marker shared with error-digest. */
export declare const guardDenial: (reason: string) => string;
