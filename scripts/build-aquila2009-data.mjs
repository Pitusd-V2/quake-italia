/**
 * Dati della figura dell'articolo «2009, L'Aquila».
 *
 *   node scripts/build-aquila2009-data.mjs percorso/DBMI15_v4.0.ods
 *
 *  1. Le scosse di magnitudo 2 o più del 2009 entro 30 km dall'Aquila, dal servizio eventi dell'INGV (FDSN).
 *  2. Le posizioni di alcuni paesi, per orientarsi nella mappa, dal Database Macrosismico Italiano DBMI15 v4.0.
 *
 * Dati: INGV, CC BY 4.0.
 *
 * Scrive src/data/learn/aquila2009.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI)) {
  console.error('Uso: node scripts/build-aquila2009-data.mjs <DBMI15_v4.0.ods>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'aquila2009.json');

const CENTRO = [42.35, 13.38];
const RAGGIO_KM = 30;
const INDIRIZZO =
  'https://webservices.ingv.it/fdsnws/event/1/query?format=text&starttime=2009-01-01&endtime=2010-01-01' +
  `&latitude=${CENTRO[0]}&longitude=${CENTRO[1]}&maxradiuskm=${RAGGIO_KM}&minmagnitude=2&orderby=time-asc`;
/** La scossa principale: identificativo del servizio eventi. */
const PRINCIPALE = '1895389';
const PAESI = ['L’Aquila', 'Onna', 'Paganica', 'Campotosto', 'Pizzoli'];

const arr = (v, n = 1000) => Math.round(v * n) / n;

const risposta = await fetch(INDIRIZZO, { headers: { 'User-Agent': 'QuakeItalia-dati' } });
if (!risposta.ok) throw new Error(`Il servizio eventi ha risposto ${risposta.status}.`);
const righe = (await risposta.text()).split('\n').filter((r) => r && !r.startsWith('#'));
const scosse = righe.map((r) => {
  const c = r.split('|');
  const t = Date.parse(`${c[1].slice(0, 23)}Z`);
  const s = { id: c[0], t, lat: Number(c[2]), lon: Number(c[3]), tipo: c[9], mag: Number(c[10]) };
  if (!(Number.isFinite(t) && s.lat > 40 && s.lon > 10 && s.mag >= 2)) throw new Error(`Riga non valida: ${r}`);
  return s;
});
if (scosse.length < 3000) throw new Error(`Solo ${scosse.length} scosse: la risposta è incompleta?`);

const principale = scosse.find((s) => s.id === PRINCIPALE);
if (!principale) throw new Error('Manca la scossa principale.');
const INIZIO = Date.UTC(2009, 0, 1);
const MESE = principale.t + 30 * 86_400_000;
const periodoDi = (t) => (t < principale.t ? 0 : t < MESE ? 1 : 2);

const settimane = Array.from({ length: 53 }, () => 0);
const mesi = Array.from({ length: 12 }, () => 0);
const perPeriodo = [0, 0, 0];
for (const s of scosse) {
  settimane[Math.floor((s.t - INIZIO) / (7 * 86_400_000))] += 1;
  mesi[new Date(s.t).getUTCMonth()] += 1;
  perPeriodo[periodoDi(s.t)] += 1;
}

const forti = scosse
  .filter((s) => s.mag >= 4.5)
  .map((s) => ({ quando: new Date(s.t).toISOString().slice(0, 16), mag: s.mag, tipo: s.tipo, luogo: [arr(s.lat), arr(s.lon)] }));

const paesi = {};
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    continue;
  }
  if (c[col.EqID] !== '20090406_0132_000') continue;
  const nome = String(c[col.MDPplaceName]).replace("'", '’');
  if (PAESI.includes(nome)) paesi[nome] = [arr(Number(c[col.MDPlat])), arr(Number(c[col.MDPlon]))];
}
for (const n of PAESI) if (!paesi[n]) throw new Error(`Manca ${n} nel DBMI15.`);

const json = {
  titolo: '2009, L’Aquila: le scosse di magnitudo 2 o più entro 30 km',
  fonte: 'INGV, servizio eventi (FDSN) e DBMI15 v4.0, CC BY 4.0',
  indirizzo: INDIRIZZO,
  scaricato: new Date().toISOString().slice(0, 10),
  raggioKm: RAGGIO_KM,
  totale: scosse.length,
  perPeriodo,
  mesi,
  settimane,
  principale: { luogo: [arr(principale.lat), arr(principale.lon)], mag: principale.mag, tipo: principale.tipo },
  forti,
  paesi,
  /** [lat, lon, magnitudo, periodo: 0 prima, 1 primi 30 giorni, 2 dopo] */
  scosse: scosse.map((s) => [arr(s.lat), arr(s.lon), s.mag, periodoDi(s.t)]),
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${scosse.length} scosse; per periodo ${perPeriodo}; per mese ${mesi}`);
console.log(`Settimane: ${settimane}`);
console.log(`Forti: ${forti.map((f) => `${f.quando} ${f.tipo} ${f.mag}`).join('; ')}`);
const fuori = scosse.filter((s) => !(s.lon >= 13.15 && s.lon <= 13.65 && s.lat >= 42.17 && s.lat <= 42.61)).length;
console.log(`Fuori dal riquadro della mappa: ${fuori}; paesi ${JSON.stringify(paesi)}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
