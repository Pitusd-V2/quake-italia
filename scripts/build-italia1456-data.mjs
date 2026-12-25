/**
 * Dati della figura dell'articolo sul terremoto del 1456.
 *
 *   node scripts/build-italia1456-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per la scossa del 5 dicembre 1456 (DBMI15 v4.0).
 *  2. Epicentro e magnitudo del catalogo CPTI15, chiesti al servizio dell'INGV.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/italia1456.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { argomenti, mappaDbmi, stampa } from './lib/dbmi-mappa.mjs';

const { dbmi, coste } = argomenti('build-italia1456-data.mjs');
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'italia1456.json');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';

const RIQUADRO = { minLon: 12.9, maxLon: 16.7, minLat: 40.25, maxLat: 42.75 };

const dati = await mappaDbmi({
  dbmi,
  coste,
  scosse: [{ chiave: '5dic', id: '14561205_0000_000', attese: 199 }],
  classi: [
    ['10 e oltre', 10],
    ['9 e 9-10', 9],
    ['8 e 8-9', 8],
    ['7 e 7-8', 7],
    ['6 e 6-7', 6],
    ['sotto il 6', 0],
  ],
  nomi: ['Napoli', 'Benevento', 'Isernia', 'Ariano Irpino', 'Campobasso', 'Sulmona', "L'Aquila", 'Foggia', 'Canosa di Puglia', 'Salerno', 'Brindisi'],
  riquadro: RIQUADRO,
});

const res = await fetch('https://emidius.mi.ingv.it/fdsnws/event/1/query?starttime=1456-01-01&endtime=1456-12-31&format=text', {
  headers: { 'User-Agent': UA },
});
if (!res.ok) throw new Error(`CPTI15: risposta ${res.status}`);
const riga = (await res.text()).split(/\r?\n/).find((l) => l.includes('14561205_0000_000'));
if (!riga) throw new Error('Il servizio CPTI15 non restituisce la scossa del 5 dicembre 1456.');
const c = riga.split('|');
if (c[9] !== 'Mw') throw new Error(`Tipo di magnitudo inatteso: ${c[9]}`);
dati.eventi[0].epicentro = { mw: Number(c[10]), luogo: [Number(c[2]), Number(c[3])] };

const json = {
  titolo: '1456: i gradi d’intensità della scossa del 5 dicembre, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  riquadro: RIQUADRO,
  ...dati,
};

fs.writeFileSync(OUT, JSON.stringify(json));
stampa(json, OUT);
console.log('epicentro', JSON.stringify(dati.eventi[0].epicentro));
