/** Tipi di scripts/build-open-data.mjs, per il test src/data/openData.test.ts. */
export declare const OUT_DIR: string;
export declare const MANIFEST: string;
export declare function toCsv(columns: string[], rows: unknown[][]): string;
export declare function scaricatoText(s: string | Record<string, string> | null): string | null;
export declare function buildOpenData(): { files: Map<string, string>; manifest: string };
export declare function existingFiles(dir?: string): string[];
export declare const PUBLISHED: string;
export declare function zenodoChecksums(files: Map<string, string>): Record<string, string>;
export declare function zenodoDiff(published: Record<string, string>, now: Record<string, string>): string[];
