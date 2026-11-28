/** Tipi di scripts/build-open-data.mjs, per il test src/data/openData.test.ts. */
export declare const OUT_DIR: string;
export declare const MANIFEST: string;
export declare function toCsv(columns: string[], rows: unknown[][]): string;
export declare function scaricatoText(s: string | Record<string, string> | null): string | null;
export declare function buildOpenData(): { files: Map<string, string>; manifest: string };
export declare function existingFiles(dir?: string): string[];
