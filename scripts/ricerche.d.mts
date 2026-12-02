/** Tipi di scripts/ricerche.mjs, per il test src/seo/ricerche.test.ts. */
export interface Riga { chiave: string; clic: number; impressioni: number; ctr: number; posizione: number }
export interface Export { query: Riga[]; pagine: Riga[] | null; date: Riga[] | null }
export declare const DIR: string;
export declare function parseCsv(text: string): string[][];
export declare function num(v: unknown): number;
export declare function readExport(files: Record<string, string>): Export;
export declare function articleIndex(): unknown;
export declare function answerFor(index: unknown, q: string): { stato: 'sì' | 'solo nel testo' | 'no'; articolo?: { slug: string; titolo: string } };
export declare function analyze(
  data: Export,
  index: unknown,
  opts?: { minImp?: number },
): {
  quasi: (Riga & { risposta: ReturnType<typeof answerFor> })[];
  pocoCliccate: (Riga & { risposta: ReturnType<typeof answerFor> })[];
  senzaArticolo: (Riga & { risposta: ReturnType<typeof answerFor> })[];
  pagine: Riga[];
  totale: { query: number; clic: number; impressioni: number; clicElencati: number; giorni: number | null; dal: string | null; al: string | null };
  minImp: number;
};
export declare function report(a: ReturnType<typeof analyze>, oggi: string): string;
