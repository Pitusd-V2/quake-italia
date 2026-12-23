/**
 * Dati della figura dell'articolo «2012, l'Emilia».
 *
 *   node scripts/build-emilia2012-data.mjs
 *
 * Le scosse di magnitudo 4 o più tra il 19 maggio e il 4 giugno 2012 entro 40 km dalla zona colpita, dal servizio
 * eventi dell'INGV (FDSN). Dati: INGV, CC BY 4.0.
 *
 * Scrive src/data/learn/emilia2012.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'emilia2012.json');

const CENTRO = [44.88, 11.15];
const RAGGIO_KM = 40;
const INDIRIZZO =
  'https://webservices.ingv.it/fdsnws/event/1/query?format=text&starttime=2012-05-19&endtime=2012-06-05' +
  `&latitude=${CENTRO[0]}&longitude=${CENTRO[1]}&maxradiuskm=${RAGGIO_KM}&minmagnitude=4&orderby=time-asc`;
/** Le due scosse principali: identificativi del servizio eventi. */
const PRINCIPALI = ['772691', '841091'];

const risposta = await fetch(INDIRIZZO, { headers: { 'User-Agent': 'QuakeItalia-dati' } });
if (!risposta.ok) throw new Error(`Il servizio eventi ha risposto ${risposta.status}.`);
const righe = (await risposta.text()).split('\n').filter((r) => r && !r.startsWith('#'));
const scosse = righe.map((r) => {
  const c = r.split('|');
  const quando = c[1].slice(0, 19);
  const s = { id: c[0], quando, tipo: c[9], mag: Number(c[10]), luogo: c[12] };
  if (!(Number.isFinite(Date.parse(`${quando}Z`)) && s.mag >= 4)) throw new Error(`Riga non valida: ${r}`);
  return s;
});
for (const id of PRINCIPALI) if (!scosse.some((s) => s.id === id)) throw new Error(`Manca la scossa ${id}.`);

/** Conteggio per giorno, con la data italiana. */
const giorno = (utc) => new Date(`${utc}Z`).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
const perGiorno = {};
for (const s of scosse) perGiorno[giorno(s.quando)] = (perGiorno[giorno(s.quando)] ?? 0) + 1;

const json = {
  titolo: '2012, l’Emilia: le scosse di magnitudo 4 o più tra il 19 maggio e il 4 giugno',
  fonte: 'INGV, servizio eventi (FDSN), CC BY 4.0',
  indirizzo: INDIRIZZO,
  scaricato: new Date().toISOString().slice(0, 10),
  raggioKm: RAGGIO_KM,
  totale: scosse.length,
  principali: PRINCIPALI,
  perGiorno,
  scosse,
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${scosse.length} scosse; per giorno ${JSON.stringify(perGiorno)}`);
console.log(scosse.filter((s) => s.mag >= 4.9).map((s) => `${s.quando} ${s.tipo} ${s.mag} ${s.id}`).join('\n'));
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
