export interface ProtocolInput {
    jobId: string;
    route: 'pending' | 'coding' | 'non_coding';
    nonCodingMode: 'direct' | 'selfCheck' | 'independent';
    reviewEnabled: boolean;
    behaviorCheckDirectory?: string | null;
    implementationPlanPath: string | null;
    fresh: boolean;
    revisionPending: boolean;
    delegation: {
        enabled: boolean;
        maxDelegates: number;
    };
}
export declare const PROTOCOL_REMINDER = "Continue this job from its saved state. Use loop_tasks for the current item, its receipts, the plan template and the next required action.";
/** Stable across replay and object construction order, and specific to the saved job and protocol branch. */
export declare function protocolKey(input: ProtocolInput): string;
export declare function protocolText(input: ProtocolInput): string;
