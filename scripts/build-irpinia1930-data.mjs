/**
 * Dati della figura dell'articolo sul terremoto del 1930 in Irpinia e nel Vulture.
 *
 *   node scripts/build-irpinia1930-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per la scossa del 23 luglio 1930 (DBMI15 v4.0).
 *  2. Epicentro e magnitudo del catalogo CPTI15, chiesti al servizio dell'INGV.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/irpinia1930.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { argomenti, mappaDbmi, stampa } from './lib/dbmi-mappa.mjs';

const { dbmi, coste } = argomenti('build-irpinia1930-data.mjs');
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'irpinia1930.json');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';

const RIQUADRO = { minLon: 13.5, maxLon: 17.0, minLat: 39.9, maxLat: 42.1 };

const dati = await mappaDbmi({
  dbmi,
  coste,
  scosse: [{ chiave: '23lug', id: '19300723_0008_000', attese: 547 }],
  classi: [
    ['10', 10],
    ['9 e 9-10', 9],
    ['8 e 8-9', 8],
    ['7 e 7-8', 7],
    ['6 e 6-7', 6],
    ['sotto il 6', 0],
  ],
  nomi: ['Napoli', 'Avellino', 'Benevento', 'Ariano Irpino', 'Villanova del Battista', 'Lacedonia', 'Melfi', 'Rionero in Vulture', 'Salerno', 'Potenza', 'Foggia', 'Bari'],
  riquadro: RIQUADRO,
});

const res = await fetch('https://emidius.mi.ingv.it/fdsnws/event/1/query?starttime=1930-07-23&endtime=1930-07-24&format=text', {
  headers: { 'User-Agent': UA },
});
if (!res.ok) throw new Error(`CPTI15: risposta ${res.status}`);
const riga = (await res.text()).split(/\r?\n/).find((l) => l.includes('19300723_0008_000'));
if (!riga) throw new Error('Il servizio CPTI15 non restituisce la scossa del 23 luglio 1930.');
const c = riga.split('|');
if (c[9] !== 'Mw') throw new Error(`Tipo di magnitudo inatteso: ${c[9]}`);
dati.eventi[0].epicentro = { mw: Number(c[10]), luogo: [Number(c[2]), Number(c[3])] };

const json = {
  titolo: '1930: i gradi d’intensità del terremoto del 23 luglio, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  riquadro: RIQUADRO,
  ...dati,
};

fs.writeFileSync(OUT, JSON.stringify(json));
stampa(json, OUT);
console.log('epicentro', JSON.stringify(dati.eventi[0].epicentro));
