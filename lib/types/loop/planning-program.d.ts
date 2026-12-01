/** True when a write/edit path targets plan.md, regardless of the directory prefix. */
export declare function isPlanFilePath(value: unknown): boolean;
/** Model-facing write/edit target: DSH uses `file_path`; the legacy `path` key stays accepted. */
export declare function isPlanPathArgument(args: unknown, accepts?: (path: string) => boolean): boolean;
/**
 * Admit one direct planning tool call through run_code, without admitting Node API effects.
 * @param code - untrusted transport source.
 * @param maxCharacters - configured complete program limit.
 * @returns whether the program only awaits one planning call and optionally returns/logs its result.
 */
export declare function isPlanningProgram(code: string, maxCharacters: number, accepts?: (path: string) => boolean): boolean;
