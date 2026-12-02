export interface StubFinding {
    kind: 'stub' | 'deferral' | 'todo';
    text: string;
}
export declare function stubFindings(input: {
    diff: string;
    result: string;
}): StubFinding[];
