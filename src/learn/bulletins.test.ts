import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bulletinsIn, CONTROLLI, currentUrl, monthOf, periodo } from '../../scripts/check-bulletins.mjs';
import { CATALOG } from './catalog';

const cf = CONTROLLI.find((c) => c.slug === 'campi-flegrei')!;
const mdx = (slug: string) => readFileSync(join(import.meta.dirname, '..', '..', 'contenuti', 'articoli', `${slug}.mdx`), 'utf8');

describe('Controllo settimanale dei bollettini (scripts/check-bulletins.mjs)', () => {
  it('trova nell’articolo il bollettino usato dal riquadro, lo stesso che legge il sito', () => {
    for (const c of CONTROLLI) {
      const url = currentUrl(mdx(c.slug));
      expect(url, c.slug).toBe(CATALOG.find((a) => a.slug === c.slug)?.situazione?.url);
      expect(monthOf(url, c.file), c.slug).toMatch(/^\d{4}-\d{2}$/);
    }
  });

  it('il mese del bollettino nel link corrisponde al periodo scritto nel riquadro', () => {
    for (const c of CONTROLLI) {
      const s = CATALOG.find((a) => a.slug === c.slug)!.situazione!;
      expect(periodo(monthOf(s.url, c.file)!)).toBe(s.periodo);
    }
  });

  it('legge l’elenco dei bollettini di una pagina e i link relativi diventano completi', () => {
    const html = `<a href="/index.php/x/bollett-mensili-cf/anno-2026-3/2027-bollettino-mensile-campi-flegrei-2026-10/file">pdf</a>
      <a href="/index.php/x/bollett-mensili-cf/anno-2026-3/2017-bollettino-mensile-campi-flegrei-2026-09/file">pdf</a>
      <a href="/index.php/altro">niente</a>`;
    const found = bulletinsIn(html, cf.file, cf.origine);
    expect(found.map((b) => b.mese)).toEqual(['2026-10', '2026-09']);
    expect(found[0].url).toBe('https://www.ov.ingv.it/index.php/x/bollett-mensili-cf/anno-2026-3/2027-bollettino-mensile-campi-flegrei-2026-10/file');
  });

  it('scrive il mese in italiano', () => {
    expect(periodo('2026-10')).toBe('ottobre 2026');
    expect(periodo('2027-01')).toBe('gennaio 2027');
  });
});
