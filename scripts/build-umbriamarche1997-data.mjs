/**
 * Dati della figura dell'articolo «1997, Umbria e Marche».
 *
 *   node scripts/build-umbriamarche1997-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per cinque scosse di settembre e ottobre 1997 (DBMI15 v4.0).
 *  2. Epicentro e magnitudo del catalogo CPTI15 per le tre più forti, letti da src/data/learn/forti-mappa.json.
 *  3. La linea di costa di Natural Earth, se nel riquadro ce n'è (la zona è interna).
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/umbriamarche1997.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { argomenti, mappaDbmi, stampa } from './lib/dbmi-mappa.mjs';

const { dbmi, coste } = argomenti('build-umbriamarche1997-data.mjs');
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'umbriamarche1997.json');

const RIQUADRO = { minLon: 12.35, maxLon: 13.35, minLat: 42.7, maxLat: 43.35 };

/** Identificativo e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). Orari UTC nell'id. */
const SCOSSE = [
  { chiave: '26set-notte', id: '19970926_0033_000', attese: 760 },
  { chiave: '26set-mattina', id: '19970926_0940_000', attese: 869 },
  { chiave: '3ott', id: '19971003_0855_000', attese: 490 },
  { chiave: '7ott', id: '19971006_2324_000', attese: 437 },
  { chiave: '14ott', id: '19971014_1523_000', attese: 786 },
];

const dati = await mappaDbmi({
  dbmi,
  coste,
  scosse: SCOSSE,
  classi: [
    ['8 e oltre', 8],
    ['7 e 7-8', 7],
    ['6 e 6-7', 6],
    ['5 e 5-6', 5],
    ['4 e 4-5', 4],
    ['sotto il 4', 0],
  ],
  nomi: ['Assisi', 'Foligno', 'Nocera Umbra', 'Colfiorito', 'Sellano', 'Serravalle di Chienti', 'Camerino', 'Fabriano'],
  riquadro: RIQUADRO,
  dentroTerra: true,
});

/** Gli epicentri del CPTI15 ci sono, in forti-mappa.json, per le scosse di Mw 5,5 o più. */
const forti = Object.values(JSON.parse(fs.readFileSync(path.join(LEARN, 'forti-mappa.json'), 'utf8')))
  .filter(Array.isArray)
  .flat()
  .filter((e) => e && e.anno === 1997);
const del26 = forti.filter((e) => e.mese === 9 && e.giorno === 26).sort((a, b) => a.mw - b.mw);
const del14 = forti.find((e) => e.mese === 10 && e.giorno === 14);
if (del26.length !== 2 || !del14) throw new Error('In forti-mappa.json mancano le tre scosse più forti del 1997.');
const epi = (e) => ({ mw: e.mw, luogo: [e.lat, e.lon] });
/** La più forte delle due del 26 settembre è quella del mattino (CPTI15: prima 0:33, poi 9:40 UTC). */
const EPICENTRI = { '26set-notte': epi(del26[0]), '26set-mattina': epi(del26[1]), '14ott': epi(del14) };
for (const e of dati.eventi) e.epicentro = EPICENTRI[e.chiave] ?? null;

const json = {
  titolo: '1997: i gradi d’intensità di cinque scosse tra Umbria e Marche, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  riquadro: RIQUADRO,
  ...dati,
};

fs.writeFileSync(OUT, JSON.stringify(json));
stampa(json, OUT);
