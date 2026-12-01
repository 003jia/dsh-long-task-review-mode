/** Keep both the command's initial context and its final result in a bounded receipt. */
export declare function excerpt(raw: string, limit: number): string;
/** Keep the last `limit` characters, prefixing a marker when context was omitted. */
export declare function tail(raw: string, limit: number): string;
/** Format 1 reproduces the exact receipt strings used by historic fingerprints. */
export declare function receiptText(name: string, failed: boolean, raw: string, limit: number, format: 1 | 2): string;
