/**
 * Dati della figura dell'articolo «2002, Molise».
 *
 *   node scripts/build-molise2002-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per la scossa del 31 ottobre 2002 (Database Macrosismico Italiano
 *     DBMI15 v4.0), con la distanza di ognuna da San Giuliano di Puglia e dall'epicentro.
 *  2. L'epicentro calcolato dagli strumenti, dal servizio eventi dell'INGV (letto il 22 dicembre 2026):
 *     https://webservices.ingv.it/fdsnws/event/1/query?starttime=2002-10-31&endtime=2002-11-01&minmag=4.5&format=text
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/molise2002.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, COSTE] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI) || !COSTE || !fs.existsSync(COSTE)) {
  console.error('Uso: node scripts/build-molise2002-data.mjs <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'molise2002.json');

/** Identificativo e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const SCOSSA = { id: '20021031_1032_000', attese: 51 };
/** Epicentro strumentale della scossa del 31 ottobre (vedi sopra). */
const EPICENTRO = [41.696, 14.928];
const PAESE = 'San Giuliano di Puglia';

const oss = [];
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  if (c[col.EqID] !== SCOSSA.id) continue;
  const nome = c[col.MDPplaceName];
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  const grado = Number(c[col.MDPintNum]);
  if (!(lat > 30 && lon > 5 && grado > 0)) throw new Error(`Osservazione senza coordinate o senza grado: ${nome}.`);
  oss.push({ nome, lat, lon, grado, sigla: c[col.MDPint] });
}
if (oss.length !== SCOSSA.attese) throw new Error(`Le osservazioni sono ${oss.length}, attese ${SCOSSA.attese}.`);

const CLASSI = [
  ['8-9', 8.5],
  ['7', 7],
  ['6 e 6-7', 6],
  ['5 e 5-6', 5],
  ['4-5', 4.5],
];
const classeDi = (p) => {
  const i = CLASSI.findIndex(([, da]) => p.grado >= da);
  if (i < 0) throw new Error(`Grado fuori dalle classi per ${p.nome}: ${p.sigla}.`);
  return i;
};
const arr = (v, n = 1000) => Math.round(v * n) / n;
const km = (aLat, aLon, bLat, bLon) =>
  Math.hypot((aLat - bLat) * 111.2, (aLon - bLon) * 111.2 * Math.cos((((aLat + bLat) / 2) * Math.PI) / 180));

const sg = oss.find((p) => p.nome === PAESE);
if (!sg) throw new Error(`Manca ${PAESE}.`);
const luoghi = oss
  .map((p) => ({
    nome: p.nome,
    luogo: [arr(p.lat), arr(p.lon)],
    grado: p.sigla,
    classe: classeDi(p),
    daPaese: arr(km(p.lat, p.lon, sg.lat, sg.lon), 10),
    daEpicentro: arr(km(p.lat, p.lon, ...EPICENTRO), 10),
  }))
  .sort((a, b) => a.daPaese - b.daPaese);

const altri = luoghi.filter((p) => p.nome !== PAESE);
const massimoAltri = Math.max(...oss.filter((p) => p.nome !== PAESE).map((p) => p.grado));

const perGrado = Object.fromEntries(CLASSI.map(([n]) => [n, 0]));
for (const p of luoghi) perGrado[CLASSI[p.classe][0]] += 1;

/** La costa intorno ai luoghi, con un margine. */
const lat = oss.map((p) => p.lat);
const lon = oss.map((p) => p.lon);
const Q = { minLon: Math.min(...lon) - 0.6, maxLon: Math.max(...lon) + 0.6, minLat: Math.min(...lat) - 0.4, maxLat: Math.max(...lat) + 0.4 };
const dentro = ([lo, la]) => lo >= Q.minLon && lo <= Q.maxLon && la >= Q.minLat && la <= Q.maxLat;
const coste = [];
for (const f of JSON.parse(fs.readFileSync(COSTE, 'utf8')).features) {
  const linee = f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const linea of linee) {
    let tratto = [];
    for (const p of linea) {
      if (dentro(p)) tratto.push([arr(p[0]), arr(p[1])]);
      else {
        if (tratto.length > 1) coste.push(tratto);
        tratto = [];
      }
    }
    if (tratto.length > 1) coste.push(tratto);
  }
}
if (!coste.length) throw new Error('Nessun tratto di costa nel riquadro: il file delle coste è quello giusto?');

const json = {
  titolo: '2002, Molise: i gradi d’intensità del 31 ottobre, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) ed epicentro dal servizio eventi dell’INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  classi: CLASSI.map(([n]) => n),
  perGrado,
  paese: PAESE,
  epicentro: EPICENTRO,
  massimoAltri: oss.find((p) => p.nome !== PAESE && p.grado === massimoAltri).sigla,
  luoghi,
  coste,
};

fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${luoghi.length} luoghi; massimo fuori da ${PAESE}: ${json.massimoAltri}`);
console.log(JSON.stringify(perGrado));
console.log(altri.slice(0, 8).map((p) => `${p.nome} ${p.grado} ${p.daPaese} km (epi ${p.daEpicentro}) ${p.luogo}`).join('\n'));
console.log(`${PAESE}: epi ${luoghi[0].daEpicentro} km ${luoghi[0].luogo}`);
console.log(`Riquadro: lat ${Math.min(...lat)}–${Math.max(...lat)}, lon ${Math.min(...lon)}–${Math.max(...lon)}`);
console.log(`Ha Campobasso: ${luoghi.some((p) => p.nome === 'Campobasso')}, Larino: ${luoghi.some((p) => p.nome === 'Larino')}, Termoli: ${luoghi.some((p) => p.nome === 'Termoli')}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB, ${coste.length} tratti di costa`);
