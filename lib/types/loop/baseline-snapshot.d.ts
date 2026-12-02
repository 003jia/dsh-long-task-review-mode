export interface BaselineSnapshot {
    tree: string | null;
    untracked: Record<string, string>;
    complete: boolean;
}
export declare function captureBaselineSnapshot(cwd: string, signal?: AbortSignal, limit?: number): Promise<BaselineSnapshot>;
