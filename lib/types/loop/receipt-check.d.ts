export interface FailingReceipt {
    id: string;
    command: string;
}
export declare function receiptFailed(text: string): boolean;
export declare function failingReceipts(input: {
    cited: readonly string[];
    receipts: Readonly<Record<string, string>>;
    commands: Readonly<Record<string, string>>;
}): FailingReceipt[];
