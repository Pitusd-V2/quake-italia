/**
 * Dati della mappa «Dove sono stati i terremoti forti» (articolo «Perché l’Italia trema»).
 * Uso: node scripts/build-forti-mappa-data.mjs percorso/CPTI15_v4.0.xlsx
 *
 * Fonte: il Catalogo Parametrico dei Terremoti Italiani CPTI15 v4.0 (Rovida e altri 2022, INGV, CC BY 4.0),
 * file Excel ufficiale da https://emidius.mi.ingv.it/CPTI15-DBMI15/ (lo stesso di build-history-data.py).
 *
 * Cosa facciamo noi: teniamo solo i terremoti con magnitudo momento (MwDef) di 5,5 o più dal 1600 al 2020, con
 * epicentro (LatDef, LonDef) dentro il riquadro della mappa. Nessun altro calcolo.
 * Il catalogo è completo per i terremoti di Mw 6 o più dal 1620 circa (come scrive già i-terremoti-sono-aumentati);
 * per quelli tra 5,5 e 6 la completezza arriva più tardi, e prima mancano soprattutto le zone poco abitate e il mare.
 */
import fs from 'node:fs';
import { leggiCPTI15 } from './lib/cpti15.mjs';

const SRC = process.argv[2];
if (!SRC) throw new Error('Uso: node scripts/build-forti-mappa-data.mjs percorso/CPTI15_v4.0.xlsx');
const OUT = new URL('../src/data/learn/forti-mappa.json', import.meta.url);
const SOGLIA = 5.5;
const ANNI = [1600, 2020];
const RIQUADRO = { minLat: 36.3, maxLat: 47.2, minLon: 6.5, maxLon: 19 }; // come la mappa di «Le faglie»

const { righe, col } = leggiCPTI15(SRC);
const tutti = righe.slice(1).filter((r) => typeof r[col.Year] === 'number');
const forti = tutti
  .filter((r) => typeof r[col.MwDef] === 'number' && r[col.MwDef] >= SOGLIA)
  .filter((r) => r[col.Year] >= ANNI[0] && r[col.Year] <= ANNI[1])
  .filter((r) => r[col.LatDef] >= RIQUADRO.minLat && r[col.LatDef] <= RIQUADRO.maxLat && r[col.LonDef] >= RIQUADRO.minLon && r[col.LonDef] <= RIQUADRO.maxLon)
  .map((r) => ({
    anno: r[col.Year],
    mese: r[col.Mo] ?? null,
    giorno: r[col.Da] ?? null,
    area: String(r[col.EpicentralArea] ?? '').trim(),
    mw: Math.round(r[col.MwDef] * 100) / 100,
    lat: Math.round(r[col.LatDef] * 1000) / 1000,
    lon: Math.round(r[col.LonDef] * 1000) / 1000,
  }))
  .sort((a, b) => a.anno - b.anno || (a.mese ?? 0) - (b.mese ?? 0) || (a.giorno ?? 0) - (b.giorno ?? 0));

const conta = (m) => forti.filter((e) => e.mw >= m).length;
const out = {
  titolo: 'Terremoti di magnitudo momento 5,5 o più nel catalogo CPTI15, 1600-2020',
  fonte: 'Rovida, Locati, Camassi, Lolli, Gasperini e Antonucci (2022), CPTI15 v4.0, INGV (CC BY 4.0)',
  doi: '10.13127/CPTI/CPTI15.4',
  url: 'https://emidius.mi.ingv.it/CPTI15-DBMI15/data/CPTI15_v4.0.xlsx',
  scaricato: new Date(fs.statSync(SRC).mtime).toISOString().slice(0, 10),
  soglia: SOGLIA,
  anni: ANNI,
  riquadro: RIQUADRO,
  totale: forti.length,
  almeno6: conta(6),
  almeno65: conta(6.5),
  almeno7: conta(7),
  eventi: forti,
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`Catalogo: ${tutti.length} terremoti. Sulla mappa: ${out.totale} (Mw ≥ 6: ${out.almeno6}; ≥ 6,5: ${out.almeno65}; ≥ 7: ${out.almeno7}).`);
