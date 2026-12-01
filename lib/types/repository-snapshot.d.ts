import type { FileSystem, FsDirEntry, FsTarget } from '@deepseek-ai/dsh-fs';
export interface RepositoryBudget {
    bytes: number;
    entries: number;
}
/** One digest covers worktree contents, HEAD, and logical branch and tag references. */
export declare function repositorySnapshot(fs: FileSystem, workspace: FsTarget, repo: FsTarget, entries: FsDirEntry[], signal: AbortSignal, budget: RepositoryBudget): Promise<{
    hash: string;
    bytes: number;
}>;
