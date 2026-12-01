/** A provider's version token is authoritative only for the same resolved file in this session. */
export interface FileDigest {
    version: string;
    hash: string;
    bytes: number;
}
export type FileDigests = Map<string, FileDigest>;
export declare function cachedDigest(cache: FileDigests | undefined, path: string, version: string | undefined): FileDigest | undefined;
export declare function rememberDigest(cache: FileDigests | undefined, path: string, version: string | undefined, hash: string, bytes: number): void;
