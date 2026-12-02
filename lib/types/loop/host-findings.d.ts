import { z } from 'zod';
export declare const coverageExemptionsSchema: z.ZodArray<z.ZodObject<{
    literal: z.ZodString;
    reason: z.ZodString;
}, z.core.$strict>>;
export declare const hostFindingSchema: z.ZodObject<{
    code: z.ZodEnum<{
        todo: "todo";
        "failing-receipt": "failing-receipt";
        stub: "stub";
        deferral: "deferral";
        "clause-literals": "clause-literals";
        "coverage-exemption": "coverage-exemption";
        "test-guard": "test-guard";
    }>;
    level: z.ZodEnum<{
        review: "review";
        block: "block";
        info: "info";
    }>;
    text: z.ZodString;
}, z.core.$strip>;
export type HostFinding = z.infer<typeof hostFindingSchema>;
export type CoverageExemptions = z.infer<typeof coverageExemptionsSchema>;
