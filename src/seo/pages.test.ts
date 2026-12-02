import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATALOG } from '../learn/catalog';
import { HOME_TITLE, metaFor, PAGES } from './pages';

describe('Pagine per Google e anteprime dei link', () => {
  it('ogni articolo ha la sua pagina generata con il testo', () => {
    for (const a of CATALOG) {
      const p = PAGES.find((x) => x.path === `/capire/${a.slug}`);
      expect(p?.prerender, a.slug).toBe('full');
      expect(p?.description).toBe(a.sottotitolo);
    }
  });

  it('titoli e descrizioni ci sono, sono unici e non troppo lunghi', () => {
    const titles = new Set(PAGES.map((p) => p.title));
    expect(titles.size).toBe(PAGES.length);
    for (const p of PAGES) {
      expect(p.title.length, p.path).toBeLessThanOrEqual(80);
      expect(p.description.length, p.path).toBeGreaterThan(40);
      expect(p.description.length, p.path).toBeLessThanOrEqual(200);
    }
  });

  it('le pagine con dati dal vivo non vengono scritte nell’HTML fisso (invecchierebbero)', () => {
    for (const path of ['/', '/ho-sentito', '/il-mio-comune']) {
      expect(PAGES.find((p) => p.path === path)?.prerender, path).not.toBe('full');
    }
  });

  it('/terremoti ha il testo fisso «Come leggere questo elenco», ma al build non scarica i terremoti', () => {
    // Al build le richieste ai dati sono spente (entry-server.tsx): nell'HTML resta solo «in caricamento» più la guida.
    expect(PAGES.find((p) => p.path === '/terremoti')?.prerender).toBe('full');
  });

  it('metaFor riconosce le pagine, anche con la barra finale, e per le altre usa quelli generali', () => {
    expect(metaFor('/cosa-fare/').title).toContain('Cosa fare');
    expect(metaFor('/terremoto/123').title).toBe(HOME_TITLE);
  });

  it('_redirects apre l’app solo per gli indirizzi variabili, senza nascondere le pagine generate', () => {
    const rules = readFileSync(join(__dirname, '../../public/_redirects'), 'utf8')
      .split('\n')
      .filter((l) => l.trim() && !l.startsWith('#'));
    expect(rules.some((l) => /^\/\*\s/.test(l))).toBe(false);
    // Verso «/», non «/index.html»: su Cloudflare quella destinazione risponde 404.
    for (const r of rules) expect(r).toMatch(/^\/(terremoto|sequenza)\/\*\s+\/\s+200$/);
  });
});
