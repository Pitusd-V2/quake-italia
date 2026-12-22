/**
 * Dati della figura dell'articolo «1976, il Friuli».
 *
 *   node scripts/build-friuli1976-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per la scossa del 6 maggio 1976 e per quella delle 9:21 (UTC) del
 *     15 settembre (Database Macrosismico Italiano DBMI15 v4.0).
 *  2. Gli epicentri del catalogo CPTI15 per le quattro scosse più forti (6 maggio, 11 e 15 settembre), letti da
 *     src/data/learn/forti-mappa.json.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/friuli1976.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, COSTE] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI) || !COSTE || !fs.existsSync(COSTE)) {
  console.error('Uso: node scripts/build-friuli1976-data.mjs <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'friuli1976.json');

/** Identificativi e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const SCOSSE = [
  { id: '19760506_2000_000', attese: 770 },
  { id: '19760915_0921_000', attese: 54 },
];

/** I paesi da nominare sulla mappa (posizione presa dalle osservazioni di maggio). */
const NOMINATE = ['Udine', 'Pordenone', 'Tolmezzo', 'Gemona del Friuli', 'Osoppo', 'Venzone'];

const cpti = JSON.parse(fs.readFileSync(path.join(LEARN, 'forti-mappa.json'), 'utf8'));
const lista = Object.values(cpti).find((v) => Array.isArray(v) && v.some((e) => e && e.anno === 1976));
const epicentri = (lista ?? [])
  .filter((e) => e.anno === 1976)
  .map((e) => ({ mese: e.mese, giorno: e.giorno, mw: e.mw, luogo: [e.lat, e.lon] }));
if (epicentri.length !== 4) throw new Error(`Gli epicentri del 1976 sono ${epicentri.length}, attesi 4.`);

const osservazioni = Object.fromEntries(SCOSSE.map((s) => [s.id, []]));
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  const righe = osservazioni[c[col.EqID]];
  if (!righe) continue;
  const nome = c[col.MDPplaceName];
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  const sigla = c[col.MDPint];
  const grado = Number(c[col.MDPintNum]);
  if (!(lat > 30 && lon > 5)) throw new Error(`Osservazione senza coordinate: ${nome}.`);
  righe.push({ nome, lat, lon, grado, sigla });
}
for (const s of SCOSSE)
  if (osservazioni[s.id].length !== s.attese)
    throw new Error(`${s.id}: le osservazioni sono ${osservazioni[s.id].length}, attese ${s.attese}.`);

/** D (danni), F (sentito), NF (non sentito) non sono gradi: stanno in una classe a parte. */
const SENZA_GRADO = new Set(['D', 'F', 'NF', 'HD']);
const CLASSI = [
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

const [maggio, settembre] = SCOSSE.map((s) => {
  const oss = osservazioni[s.id];
  const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
  for (const p of oss) perGrado[nomiClassi[classeDi(p)]] += 1;
  const conGrado = oss.filter((p) => !SENZA_GRADO.has(p.sigla));
  const max = Math.max(...conGrado.map((p) => p.grado));
  const piuColpiti = conGrado.filter((p) => p.grado === max);
  return {
    id: s.id,
    osservazioni: oss.length,
    perGrado,
    massimo: piuColpiti[0].sigla,
    piuColpiti: piuColpiti.map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
    /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
    punti: oss.map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
  };
});

const paesi = NOMINATE.map((nome) => {
  const o = osservazioni[SCOSSE[0].id].find((p) => p.nome === nome);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  const dopo = osservazioni[SCOSSE[1].id].find((p) => p.nome === nome);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], maggio: o.sigla, settembre: dopo?.sigla ?? null };
});

/** La costa dentro il riquadro dei luoghi di maggio, con un margine. */
const lat = maggio.punti.map((p) => p[0]);
const lon = maggio.punti.map((p) => p[1]);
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
  titolo: '1976: i gradi d’intensità luogo per luogo il 6 maggio e il 15 settembre',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  classi: nomiClassi,
  maggio,
  settembre,
  paesi,
  epicentri,
  coste,
};

fs.writeFileSync(OUT, JSON.stringify(json));
for (const s of [maggio, settembre]) {
  console.log(`${s.id}: ${s.osservazioni} luoghi, massimo ${s.massimo} (${s.piuColpiti.length})`);
  console.log(JSON.stringify(s.perGrado));
}
for (const p of paesi) console.log(`${p.nome}: maggio ${p.maggio}, settembre ${p.settembre} ${p.luogo}`);
console.log(JSON.stringify(epicentri));
console.log(`Riquadro di maggio: lat ${Math.min(...lat)}–${Math.max(...lat)}, lon ${Math.min(...lon)}–${Math.max(...lon)}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB, ${coste.length} tratti di costa`);
