import type { Agent } from '@deepseek-ai/dsh-agent';
import type { FileRecord } from './wire.ts';
import { type FileDigests } from './file-digests.ts';
export declare const hash: (value: unknown) => string;
export declare function capture(agent: Agent, paths: readonly string[], signal: AbortSignal, manifestVersion?: 1 | 2, cache?: FileDigests): Promise<FileRecord[]>;
export declare function differences(before: FileRecord[], after: FileRecord[]): string[];
