export declare const signalEn: {
    signal_correctness: string;
    signal_verification: string;
    signal_consistency: string;
    signal_closure: string;
    signal_scope: string;
    signal_accuracy: string;
    signal_actionability: string;
    signal_freshness: string;
    signal_receiptHealth: string;
    signal_outOfScope: string;
    signal_testIntegrity: string;
    signal_noWeakening: string;
    signal_skipDelta: string;
};
export declare const signalZh: Record<keyof typeof signalEn, string>;
export declare const signalKeys: ("signal_correctness" | "signal_verification" | "signal_consistency" | "signal_closure" | "signal_scope" | "signal_accuracy" | "signal_actionability" | "signal_freshness" | "signal_receiptHealth" | "signal_outOfScope" | "signal_testIntegrity" | "signal_noWeakening" | "signal_skipDelta")[];
export declare function signalLabel(name: string, t: (key: keyof typeof signalEn) => string): string;
