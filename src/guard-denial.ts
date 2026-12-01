/** Stable marker for long-task policy denials; failure summaries exclude them. */
export const GUARD_DENIED = 'GUARD_DENIED: '
/** Prefix one guard reason with the marker shared with error-digest. */
export const guardDenial = (reason: string): string => GUARD_DENIED + reason
