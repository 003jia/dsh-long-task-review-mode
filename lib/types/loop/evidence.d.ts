/** Collect bounded diffs per repository and excerpts of regular text files, including untracked files. */
export declare function codeEvidence(cwd: string, paths: readonly string[], signal: AbortSignal, since?: number): Promise<string>;
