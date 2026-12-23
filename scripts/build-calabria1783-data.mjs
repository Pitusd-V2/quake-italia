/**
 * Dati della figura dell'articolo «1783, la Calabria».
 *
 *   node scripts/build-calabria1783-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per le cinque scosse principali del 1783 (DBMI15 v4.0).
 *  2. Epicentro e magnitudo del catalogo CPTI15 per le tre più forti, letti da src/data/learn/forti-mappa.json.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/calabria1783.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { argomenti, mappaDbmi, stampa } from './lib/dbmi-mappa.mjs';

const { dbmi, coste } = argomenti('build-calabria1783-data.mjs');
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'calabria1783.json');

const RIQUADRO = { minLon: 15.3, maxLon: 17.05, minLat: 37.9, maxLat: 39.2 };

/** Identificativo e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const SCOSSE = [
  { chiave: '5feb', id: '17830205_1200_000', attese: 356 },
  { chiave: '6feb', id: '17830206_0020_000', attese: 8 },
  { chiave: '7feb', id: '17830207_1310_000', attese: 191 },
  { chiave: '1mar', id: '17830301_0140_000', attese: 18 },
  { chiave: '28mar', id: '17830328_1855_000', attese: 323 },
];

const dati = await mappaDbmi({
  dbmi,
  coste,
  scosse: SCOSSE,
  classi: [
    ['10 e oltre', 10],
    ['9 e 9-10', 9],
    ['8 e 8-9', 8],
    ['7 e 7-8', 7],
    ['6 e 6-7', 6],
    ['sotto il 6', 0],
  ],
  nomi: ['Reggio di Calabria', 'Messina', 'Scilla', 'Oppido Mamertina', 'Soriano Calabro', 'Borgia', 'Catanzaro', 'Vibo Valentia'],
  riquadro: RIQUADRO,
});

/** Gli epicentri del CPTI15 ci sono, in forti-mappa.json, per le scosse di Mw 5,5 o più. */
const forti = Object.values(JSON.parse(fs.readFileSync(path.join(LEARN, 'forti-mappa.json'), 'utf8')))
  .filter(Array.isArray)
  .flat();
const epicentro = (mese, giorno) => {
  const e = forti.find((x) => x && x.anno === 1783 && x.mese === mese && x.giorno === giorno);
  if (!e) throw new Error(`Manca il terremoto del ${giorno}/${mese}/1783 in forti-mappa.json.`);
  return { mw: e.mw, luogo: [e.lat, e.lon] };
};
const EPICENTRI = { '5feb': epicentro(2, 5), '7feb': epicentro(2, 7), '28mar': epicentro(3, 28) };
for (const e of dati.eventi) e.epicentro = EPICENTRI[e.chiave] ?? null;

const json = {
  titolo: '1783: i gradi d’intensità delle cinque scosse principali, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  riquadro: RIQUADRO,
  ...dati,
};

fs.writeFileSync(OUT, JSON.stringify(json));
stampa(json, OUT);
