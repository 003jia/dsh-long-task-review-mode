/** Collect bounded diffs per repository and excerpts of regular text files, including untracked files. */
export declare function codeEvidence(cwd: string, paths: readonly string[], signal: AbortSignal, since?: number): Promise<string>;
/** Job-local source changes for deterministic checks, independent of the model evidence budget. */
export declare function jobSourceDiff(cwd: string, paths: readonly string[], baselineTree: string | null, startedAt: number, signal: AbortSignal): Promise<string>;
