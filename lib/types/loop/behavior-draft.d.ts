/** A new job may prepare its own independent assertions before importing a plan. */
export declare function behaviorCheckDirectory(jobId: string): string;
export declare function isBehaviorCheckDraftFile(jobId: string, file: string): boolean;
/** Keep pre-plan writes within this job's local draft directory and off linked files. */
export declare function isBehaviorCheckDraftPath(cwd: string, jobId: string | null, candidate: string): boolean;
