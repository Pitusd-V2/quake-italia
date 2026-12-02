import { describe, expect, it } from 'vitest';
import { analyze, answerFor, articleIndex, num, parseCsv, readExport, report } from '../../scripts/ricerche.mjs';

// Un export finto, con le intestazioni di Search Console in italiano.
const files = {
  'Query.csv': [
    'Query principali,Clic,Impressioni,CTR,Posizione',
    'capire i terremoti,4,120,"3,33%","3,1"',
    'campi flegrei bradisismo,1,40,"2,5%","11,4"',
    'tempo da terremoto,0,60,"0%","4,2"',
    'quanto costa un sismografo,0,12,"0%","15,0"',
    'ricerca troppo rara,0,1,"0%","30"',
  ].join('\n'),
  'Pagine.csv': ['Pagine principali,Clic,Impressioni,CTR,Posizione', 'https://quakeitalia.it/capire,4,130,"3,08%","3,5"'].join('\n'),
  'Date.csv': ['Data,Clic,Impressioni,CTR,Posizione', '2026-11-28,1,20,"5%","8"', '2026-11-29,3,60,"5%","7"'].join('\n'),
  'Filtri.csv': 'Filtro,Valore\nTipo di ricerca,Web',
};

describe('Rapporto sulle ricerche (scripts/ricerche.mjs)', () => {
  it('legge i CSV di Search Console, con virgolette e numeri all’italiana', () => {
    expect(parseCsv('a,"b, c","d ""e"""\n1,2,3')).toEqual([
      ['a', 'b, c', 'd "e"'],
      ['1', '2', '3'],
    ]);
    expect(num('3,33%')).toBe(3.33);
    expect(num('1.234')).toBe(1.234);
    expect(num('1.234,5')).toBe(1234.5);
    const data = readExport(files);
    expect(data.query).toHaveLength(5);
    expect(data.query[0]).toEqual({ chiave: 'capire i terremoti', clic: 4, impressioni: 120, ctr: 0.0333, posizione: 3.1 });
    expect(data.date).toHaveLength(2);
  });

  it('riconosce quando un articolo risponde davvero, e quando no', () => {
    const index = articleIndex();
    expect(answerFor(index, 'tempo da terremoto')).toMatchObject({ stato: 'sì', articolo: { slug: 'tempo-da-terremoto' } });
    expect(answerFor(index, 'campi flegrei bradisismo')).toMatchObject({ stato: 'sì', articolo: { slug: 'campi-flegrei' } });
    expect(answerFor(index, 'quanto costa un sismografo').stato).not.toBe('sì');
  });

  it('mette ogni ricerca nella lista giusta e scrive il rapporto', () => {
    const a = analyze(readExport(files), articleIndex(), { minImp: 5 });
    expect(a.quasi.map((r) => r.chiave)).toEqual(['campi flegrei bradisismo', 'quanto costa un sismografo']);
    expect(a.pocoCliccate.map((r) => r.chiave)).toEqual(['tempo da terremoto']);
    expect(a.senzaArticolo.map((r) => r.chiave)).toContain('quanto costa un sismografo');
    expect(a.senzaArticolo.map((r) => r.chiave)).not.toContain('ricerca troppo rara');
    const text = report(a, '2026-12-02');
    expect(text).toContain('dal 2026-11-28 al 2026-11-29 (2 giorni)');
    expect(text).toContain('[Campi Flegrei: la caldera che respira](/capire/campi-flegrei)');
    expect(text).toContain('| /capire | 130 | 4 |');
  });
});
