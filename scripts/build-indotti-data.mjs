/**
 * Dati della figura dell'articolo «Terremoti causati dall'uomo».
 *
 *   node scripts/build-indotti-data.mjs <oklahoma.csv> <ne_50m_admin_1_states_provinces.geojson>
 *
 * Il CSV si scarica dal catalogo USGS (ANSS ComCat, pubblico dominio) con la richiesta RICHIESTA qui sotto. Contiamo,
 * anno per anno, i terremoti di magnitudo 3 o più con l'epicentro dentro i confini dell'Oklahoma (Natural Earth
 * 1:50 milioni, pubblico dominio). Scrive src/data/learn/indotti.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const RICHIESTA =
  'https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=1990-01-01&endtime=2026-01-01&minmagnitude=3&minlatitude=33.6&maxlatitude=37.0&minlongitude=-103.0&maxlongitude=-94.4&eventtype=earthquake&orderby=time-asc';
const ANNI = { da: 1990, a: 2025 };

const [CSV, STATI] = process.argv.slice(2);
if (![CSV, STATI].every((f) => f && fs.existsSync(f))) {
  console.error('Uso: node scripts/build-indotti-data.mjs <oklahoma.csv> <ne_50m_admin_1_states_provinces.geojson>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'indotti.json');

const stato = JSON.parse(fs.readFileSync(STATI, 'utf8')).features.find((f) => f.properties.iso_3166_2 === 'US-OK');
if (!stato) throw new Error('Nel file dei confini manca l’Oklahoma (US-OK).');
const poligoni = stato.geometry.type === 'MultiPolygon' ? stato.geometry.coordinates : [stato.geometry.coordinates];
const inAnello = (lon, lat, anello) => {
  let dentro = false;
  for (let i = 0, j = anello.length - 1; i < anello.length; j = i++) {
    const [xi, yi] = anello[i];
    const [xj, yj] = anello[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
};
const inStato = (lon, lat) => poligoni.some(([esterno, ...buchi]) => inAnello(lon, lat, esterno) && !buchi.some((b) => inAnello(lon, lat, b)));

const righe = fs.readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
const col = righe[0].split(',');
const iT = col.indexOf('time');
const iLat = col.indexOf('latitude');
const iLon = col.indexOf('longitude');
const iMag = col.indexOf('mag');
if ([iT, iLat, iLon, iMag].includes(-1)) throw new Error('Il CSV non ha le colonne attese.');

const conta = new Map();
for (let a = ANNI.da; a <= ANNI.a; a++) conta.set(a, 0);
let fuori = 0;
for (const r of righe.slice(1)) {
  // Le prime colonne (quelle che ci servono) non contengono virgole tra virgolette: «place» viene dopo.
  const c = r.split(',');
  const anno = Number(c[iT].slice(0, 4));
  const mag = Number(c[iMag]);
  if (!(mag >= 3) || !conta.has(anno)) continue;
  if (inStato(Number(c[iLon]), Number(c[iLat]))) conta.set(anno, conta.get(anno) + 1);
  else fuori += 1;
}
const anni = [...conta].map(([anno, scosse]) => ({ anno, scosse }));
const massimo = anni.reduce((m, x) => (x.scosse > m.scosse ? x : m));
if (massimo.scosse < 300) throw new Error(`Il massimo è ${massimo.scosse}: il CSV è quello giusto?`);
const prima = anni.filter((x) => x.anno <= 2008);
const json = {
  titolo: 'Oklahoma: terremoti di magnitudo 3 o più, anno per anno, 1990–2025',
  fonte: 'USGS, ANSS Comprehensive Catalog (pubblico dominio); confini Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  richiesta: RICHIESTA,
  anni,
  mediaFinoAl2008: Math.round((prima.reduce((t, x) => t + x.scosse, 0) / prima.length) * 10) / 10,
  massimo,
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(anni.map((x) => `${x.anno}:${x.scosse}`).join(' '));
console.log(`Media 1990–2008: ${json.mediaFinoAl2008} l’anno; massimo ${massimo.scosse} nel ${massimo.anno}; fuori dai confini: ${fuori}`);
