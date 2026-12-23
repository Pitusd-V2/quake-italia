/**
 * Dati della figura dell'articolo su Ischia.
 *
 *   node scripts/build-ischia-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per il 28 luglio 1883 e il 21 agosto 2017 (DBMI15 v4.0). I due studi
 *     usano scale diverse (MCS il primo, EMS-98 il secondo): la figura lo dice.
 *  2. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/ischia.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { argomenti, mappaDbmi, stampa } from './lib/dbmi-mappa.mjs';

const { dbmi, coste } = argomenti('build-ischia-data.mjs');
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'ischia.json');

const RIQUADRO = { minLon: 13.835, maxLon: 13.982, minLat: 40.686, maxLat: 40.772 };

const dati = await mappaDbmi({
  dbmi,
  coste,
  scosse: [
    { chiave: '1883', id: '18830728_2025_000', attese: 27 },
    { chiave: '2017', id: '20170821_2057_000', attese: 24 },
  ],
  classi: [
    ['9 e oltre', 9],
    ['8 e 8-9', 8],
    ['7 e 7-8', 7],
    ['6 e 6-7', 6],
    ['5 e 5-6', 5],
    ['sotto il 5', 0],
  ],
  nomi: ['Casamicciola Terme', 'Fango', 'Lacco Ameno', 'Forio', 'Ischia', "Barano d'Ischia", 'Fontana', "Sant'Angelo"],
  riquadro: RIQUADRO,
});

const json = {
  titolo: 'Ischia: i gradi d’intensità del 28 luglio 1883 e del 21 agosto 2017, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022), INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  riquadro: RIQUADRO,
  ...dati,
};

fs.writeFileSync(OUT, JSON.stringify(json));
stampa(json, OUT);
