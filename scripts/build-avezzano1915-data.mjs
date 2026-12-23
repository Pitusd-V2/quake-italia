/**
 * Dati della figura dell'articolo «1915, Avezzano».
 *
 *   node scripts/build-avezzano1915-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per il terremoto del 13 gennaio 1915 (Database Macrosismico Italiano
 *     DBMI15 v4.0).
 *  2. L'epicentro e la magnitudo del catalogo CPTI15, letti da src/data/learn/forti-mappa.json.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/avezzano1915.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, COSTE] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI) || !COSTE || !fs.existsSync(COSTE)) {
  console.error('Uso: node scripts/build-avezzano1915-data.mjs <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'avezzano1915.json');

/** Identificativo e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const SCOSSA = { id: '19150113_0652_000', attese: 1041 };

/** I luoghi da nominare sulla mappa o nella tabella. */
const NOMINATE = [
  'Avezzano', 'Celano', 'Pescina', 'Gioia dei Marsi', 'San Benedetto dei Marsi', 'Ortucchio', 'Tagliacozzo',
  'Sora', 'L\'Aquila', 'Sulmona', 'Frosinone', 'Roma', 'Pescara', 'Napoli',
];

const cpti = JSON.parse(fs.readFileSync(path.join(LEARN, 'forti-mappa.json'), 'utf8'));
const epi = Object.values(cpti)
  .filter(Array.isArray)
  .flat()
  .find((e) => e && e.anno === 1915 && e.mese === 1 && e.giorno === 13);
if (!epi) throw new Error('Manca il terremoto del 13 gennaio 1915 in forti-mappa.json.');

const osservazioni = [];
let senzaCoordinate = 0;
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
  const conLuogo = lat > 30 && lon > 5;
  if (!conLuogo) senzaCoordinate += 1;
  osservazioni.push({ nome, lat, lon, conLuogo, grado: Number(c[col.MDPintNum]), sigla: c[col.MDPint] });
}
if (osservazioni.length !== SCOSSA.attese)
  throw new Error(`Le osservazioni sono ${osservazioni.length}, attese ${SCOSSA.attese}.`);

/** D (danni), HD (danni gravi), F (sentito), HF (sentito forte), NF (non sentito) non sono gradi. */
const SENZA_GRADO = new Set(['D', 'HD', 'F', 'HF', 'NF']);
const CLASSI = [
  ['10 e oltre', 10],
  ['9 e 9-10', 9],
  ['8 e 8-9', 8],
  ['7 e 7-8', 7],
  ['6 e 6-7', 6],
  ['sotto il 6', 0],
];
const SENZA = 'senza un grado';
const classeDi = (p) => {
  if (SENZA_GRADO.has(p.sigla)) return CLASSI.length;
  if (!(p.grado > 0)) throw new Error(`Grado non riconosciuto per ${p.nome}: ${p.sigla}.`);
  return CLASSI.findIndex(([, da]) => p.grado >= da);
};
const nomiClassi = [...CLASSI.map(([n]) => n), SENZA];
const arr = (v) => Math.round(v * 1000) / 1000;

const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
for (const p of osservazioni) perGrado[nomiClassi[classeDi(p)]] += 1;
const max = Math.max(...osservazioni.filter((p) => !SENZA_GRADO.has(p.sigla)).map((p) => p.grado));
const piuColpiti = osservazioni.filter((p) => !SENZA_GRADO.has(p.sigla) && p.grado === max);
const nonSentito = osservazioni.filter((p) => p.sigla === 'NF').length;

/** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
const punti = osservazioni.filter((p) => p.conLuogo).map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]);

const paesi = NOMINATE.map((nome) => {
  const o = osservazioni.find((p) => p.nome === nome && p.conLuogo);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], grado: o.sigla };
});

/** La costa dentro il riquadro dei luoghi, con un margine. */
const lat = punti.map((p) => p[0]);
const lon = punti.map((p) => p[1]);
const Q = { minLon: Math.min(...lon) - 1, maxLon: Math.max(...lon) + 1, minLat: Math.min(...lat) - 1, maxLat: Math.max(...lat) + 1 };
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
  titolo: '1915: i gradi d’intensità del 13 gennaio, luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  classi: nomiClassi,
  osservazioni: osservazioni.length,
  senzaCoordinate,
  nonSentito,
  perGrado,
  massimo: piuColpiti[0].sigla,
  piuColpiti: piuColpiti.map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
  punti,
  paesi,
  epicentro: { mw: epi.mw, luogo: [epi.lat, epi.lon] },
  coste,
};

fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${SCOSSA.id}: ${json.osservazioni} luoghi (${senzaCoordinate} senza coordinate, ${nonSentito} non sentito)`);
console.log(JSON.stringify(perGrado), json.massimo, json.piuColpiti.join(', '));
for (const p of paesi) console.log(`${p.nome}: ${p.grado}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB, ${coste.length} tratti di costa`);
