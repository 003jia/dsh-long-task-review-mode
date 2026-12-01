import { z } from 'zod';
import type { ReviewSignal } from '../reviewer-signals.ts';
export declare const testGuardSummarySchema: z.ZodType<TestGuardSummary>;
export interface TestEditDeclaration {
    path: string;
    reason: string;
}
export type ProtectedCategory = 'test' | 'config' | 'ci';
export type WeakeningKind = 'test-skip' | 'commented-test' | 'type-suppression' | 'trivial-assertion' | 'tsconfig-weakening';
export interface WeakeningHit {
    file: string;
    line: number;
    kind: WeakeningKind;
    excerpt: string;
}
export interface SkipCounts {
    skipped: number;
    todo: number;
    total: number;
}
export interface SkipDelta {
    command: string;
    baseline: number;
    current: number;
}
export interface ProtectedChange {
    path: string;
    category: ProtectedCategory;
    status: 'A' | 'M' | 'D';
}
export interface TestGuardSummary {
    mode: 'off' | 'observe' | 'gate';
    addedTests: string[];
    declaredEdits: {
        path: string;
        reason: string;
        status: 'M' | 'D';
    }[];
    undeclaredEdits: {
        path: string;
        category: ProtectedCategory;
        status: 'M' | 'D';
    }[];
    weakening: WeakeningHit[];
    skipDeltas: SkipDelta[];
    decision: 'pass' | 'observed' | 'review' | 'blocked';
    reason: string;
}
export interface TestGuardResult extends TestGuardSummary {
    declaredTestDiff: string;
    signals: ReviewSignal[];
}
export interface TestGuardInput {
    mode: 'off' | 'observe' | 'gate';
    cwd: string;
    baselineCommit?: string | null | undefined;
    since?: number | undefined;
    declaredEdits: readonly TestEditDeclaration[];
    writes: Readonly<Record<string, number>>;
    editedPaths?: readonly string[] | undefined;
    citedReceipts: readonly {
        id: string;
        command: string;
        text: string;
    }[];
    checkLines: readonly {
        command: string;
        text: string;
    }[];
    skipBaselines: Readonly<Record<string, number>>;
    signal: AbortSignal;
}
/** Capture the workspace HEAD commit SHA at job creation for unambiguous baseline diffs. */
export declare function captureBaselineCommit(cwd: string, signal?: AbortSignal): Promise<string | null>;
/** Normalize a workspace-relative path to POSIX format without leading `./`. */
export declare function normalizeRelPath(path: string): string;
/** Classify whether a relative path is a protected test, runner/lint config, or CI workflow file. */
export declare function classifyProtectedPath(relPath: string): ProtectedCategory | null;
/** Check whether a relative path is covered by a plan.md testEdits declaration. */
export declare function matchTestEditDeclaration(relPath: string, declarations: readonly TestEditDeclaration[]): TestEditDeclaration | null;
/** Inspect one added line in a known file for test/type weakening patterns. */
export declare function scanAddedLine(file: string, lineNumber: number, content: string): WeakeningHit | null;
/** Scan a unified git diff (only `+` lines) for weakening patterns, tracking exact file and new line numbers. */
export declare function scanDiffForWeakening(diffText: string): WeakeningHit[];
/** Scan all lines of a newly created file for weakening patterns. */
export declare function scanNewFileForWeakening(relPath: string, content: string): WeakeningHit[];
/**
 * Parse skipped/todo/pending test counts from real test runner output.
 * Returns `{skipped, todo, total}` (including 0) whenever a recognized test summary is present,
 * or `null` when the text does not resemble test-runner output.
 */
export declare function parseTestSkipCounts(text: string): SkipCounts | null;
/** Normalize a shell command string to a stable baseline key. */
export declare function normalizeCommandKey(command: string): string;
/**
 * Evaluate host-side test integrity, diff weakening patterns and skipped-test deltas.
 * Purely deterministic — never relies on model self-reporting.
 */
export declare function evaluateTestGuard(input: TestGuardInput): Promise<TestGuardResult>;
