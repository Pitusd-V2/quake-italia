import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { buildOpenData, existingFiles, MANIFEST, OUT_DIR, toCsv } from '../../scripts/build-open-data.mjs';
import { isAllowedLink } from '../lib/sanitize';
import { ANALYSES, EXTRACTS, OPEN_DATA } from './openData';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (file: string) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

describe('Dati aperti (public/dati)', () => {
  it('i file pubblicati sono aggiornati rispetto a src/data/learn e al catalogo', () => {
    const { files, manifest } = buildOpenData();
    const have = existingFiles();
    const missing = [...files.keys()].filter((f) => !have.includes(f));
    const stale = [...files.entries()].filter(([f, text]) => have.includes(f) && read(path.join(OUT_DIR, f)) !== text).map(([f]) => f);
    const extra = have.filter((f) => !files.has(f));
    const manifestOk = existsSync(MANIFEST) && read(MANIFEST) === manifest;
    const problems = [
      missing.length ? `Mancano: ${missing.join(', ')}` : '',
      stale.length ? `Da aggiornare: ${stale.join(', ')}` : '',
      extra.length ? `Non più usati: ${extra.join(', ')}` : '',
      manifestOk ? '' : 'Da aggiornare: src/data/openDataFiles.json',
    ].filter(Boolean);
    if (problems.length) throw new Error(`I dati aperti non sono aggiornati.\n${problems.join('\n')}\nPer sistemare: npm run dati`);
  });

  it('ogni file di src/data/learn è nel catalogo, come elaborazione nostra o come estratto', () => {
    const ids = [...ANALYSES, ...EXTRACTS].map((x) => x.id);
    const learn = readdirSync(path.join(ROOT, 'src', 'data', 'learn')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
    expect(learn.filter((id) => !ids.includes(id)), 'file di dati nuovi: decidi in src/data/openData.ts se sono un’elaborazione nostra o un estratto').toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('ogni raccolta ha articolo, script, fonti con licenza e link che il sito mostra', () => {
    for (const x of [...ANALYSES, ...EXTRACTS]) {
      expect(existsSync(path.join(ROOT, 'contenuti', 'articoli', `${x.articolo}.mdx`)), `${x.id}: articolo ${x.articolo}`).toBe(true);
      expect(existsSync(path.join(ROOT, x.script)), `${x.id}: script ${x.script}`).toBe(true);
    }
    for (const a of ANALYSES) {
      expect(a.fonti.length, a.id).toBeGreaterThan(0);
      expect(a.elaborazione.length, a.id).toBeGreaterThan(0);
      expect(a.limiti.length, a.id).toBeGreaterThan(0);
    }
    const fonti = [...ANALYSES.flatMap((a) => a.fonti), ...EXTRACTS.map((e) => e.fonte)];
    for (const f of fonti) {
      expect(f.licenza, f.nome).not.toBe('');
      expect(isAllowedLink(f.url), `link non ammesso dal sito: ${f.url}`).toBe(true);
    }
  });

  it('i nomi dei file CSV sono unici e le intestazioni sono le colonne del catalogo', () => {
    const tabelle = ANALYSES.flatMap((a) => a.tabelle);
    const nomi = tabelle.map((t) => t.file);
    expect(new Set(nomi).size).toBe(nomi.length);
    for (const t of tabelle) {
      const header = read(path.join(OUT_DIR, t.file)).split('\n')[0];
      expect(header, t.file).toBe(t.colonne.map((c) => c.nome).join(','));
      expect(new Set(t.colonne.map((c) => c.nome)).size, t.file).toBe(t.colonne.length);
    }
  });

  it('il DOI di Zenodo è quello giusto anche in CITATION.cff', () => {
    if (OPEN_DATA.doi === null) return;
    expect(OPEN_DATA.doi).toMatch(/^https:\/\/doi\.org\/10\.5281\/zenodo\.\d+$/);
    const cff = read(path.join(ROOT, 'CITATION.cff'));
    expect(cff).toContain(`doi: "${OPEN_DATA.doi.replace('https://doi.org/', '')}"`);
  });

  it('il CSV mette tra virgolette i testi con virgole e lascia vuoti i dati assenti', () => {
    expect(toCsv(['a', 'b', 'c'], [['x, y', null, 'di "qui"']])).toBe('a,b,c\n"x, y",,"di ""qui"""\n');
    expect(() => toCsv(['a', 'b'], [[1]])).toThrow(/1 valori per 2 colonne/);
  });
});
