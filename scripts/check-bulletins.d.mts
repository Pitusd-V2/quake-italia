/** Tipi di scripts/check-bulletins.mjs, per il test src/learn/bulletins.test.ts. */
export declare const CONTROLLI: { slug: string; nome: string; bollettino: string; origine: string; cartella: string; anno: RegExp; file: RegExp }[];
export declare function periodo(yyyymm: string): string;
export declare function currentUrl(mdx: string): string | null;
export declare function monthOf(url: string | null, re: RegExp): string | null;
export declare function bulletinsIn(html: string, re: RegExp, origine: string): { mese: string; url: string }[];
