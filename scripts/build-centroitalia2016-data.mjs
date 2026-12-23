/**
 * Dati della figura dell'articolo «2016–2017, il Centro Italia».
 *
 *   node scripts/build-centroitalia2016-data.mjs percorso/DBMI15_v4.0.ods
 *
 *  1. Le località con il loro grado d'intensità (scala EMS-98) per quattro date del Database Macrosismico Italiano
 *     DBMI15 v4.0: 24 agosto, 26 e 30 ottobre 2016, 18 gennaio 2017.
 *  2. Le scosse di magnitudo 2,5 o più dal 20 agosto 2016 al 28 febbraio 2017, lette da
 *     src/data/learn/seq-centro-italia.json (catalogo INGV, già scaricato per «Repliche e sequenze»).
 *
 * Dati: INGV, CC BY 4.0. Scrive src/data/learn/centroitalia2016.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI)) {
  console.error('Uso: node scripts/build-centroitalia2016-data.mjs <DBMI15_v4.0.ods>');
  process.exit(2);
}
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'centroitalia2016.json');

/** Identificativi e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const DATE = [
  { chiave: 'agosto', id: '20160824_0136_000', attese: 221 },
  { chiave: 'ottobre26', id: '20161026_1918_001', attese: 77 },
  { chiave: 'ottobre30', id: '20161030_0640_000', attese: 379 },
  { chiave: 'gennaio', id: '20170118_1014_000', attese: 280 },
];

/** I luoghi da nominare sulla mappa (posizione presa dalle osservazioni). */
const NOMINATE = ['Camerino', 'Visso', 'Norcia', 'Arquata del Tronto', 'Amatrice', 'Campotosto', "L'Aquila"];

const osservazioni = Object.fromEntries(DATE.map((d) => [d.id, []]));
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum', 'MDPsetScale'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  const righe = osservazioni[c[col.EqID]];
  if (!righe) continue;
  const nome = c[col.MDPplaceName];
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  if (!(lat > 30 && lon > 5)) throw new Error(`Osservazione senza coordinate: ${nome}.`);
  if (c[col.MDPsetScale] !== 'EMS-98') throw new Error(`Scala diversa da EMS-98 per ${nome}.`);
  righe.push({ nome, lat, lon, grado: Number(c[col.MDPintNum]), sigla: c[col.MDPint] });
}
for (const d of DATE)
  if (osservazioni[d.id].length !== d.attese)
    throw new Error(`${d.id}: le osservazioni sono ${osservazioni[d.id].length}, attese ${d.attese}.`);

/** D (danni), F (sentito), NF (non sentito) e simili non sono gradi: stanno in una classe a parte. */
const SENZA_GRADO = new Set(['D', 'F', 'NF', 'HD', 'SD', 'HF']);
const CLASSI = [
  ['10 e 11', 10],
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

const effetti = Object.fromEntries(
  DATE.map((d) => {
    const oss = osservazioni[d.id];
    const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
    for (const p of oss) perGrado[nomiClassi[classeDi(p)]] += 1;
    const conGrado = oss.filter((p) => !SENZA_GRADO.has(p.sigla));
    const max = Math.max(...conGrado.map((p) => p.grado));
    const piuColpiti = conGrado.filter((p) => p.grado === max);
    return [
      d.chiave,
      {
        id: d.id,
        osservazioni: oss.length,
        perGrado,
        massimo: piuColpiti[0].sigla,
        piuColpiti: piuColpiti.map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
        /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
        punti: oss.map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
      },
    ];
  }),
);

const paesi = NOMINATE.map((nome) => {
  const trova = (id) => osservazioni[id].find((p) => p.nome === nome);
  const o = DATE.map((d) => trova(d.id)).find(Boolean);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], gradi: DATE.map((d) => trova(d.id)?.sigla ?? null) };
});

/** Le scosse: il catalogo è già nel progetto, qui lo dividiamo in tre tempi (date UTC). */
const seq = JSON.parse(fs.readFileSync(path.join(LEARN, 'seq-centro-italia.json'), 'utf8'));
const inizio = Date.parse(seq.inizio);
const TAGLI = [Date.parse('2016-10-26T00:00:00Z'), Date.parse('2017-01-18T00:00:00Z')];
const scosse = seq.eventi.map(([min, lat, lon, , mag]) => {
  const t = inizio + min * 60_000;
  const periodo = t < TAGLI[0] ? 0 : t < TAGLI[1] ? 1 : 2;
  return [lat / 1000, lon / 1000, periodo, mag / 10, t];
});
const perPeriodo = [0, 1, 2].map((p) => scosse.filter((s) => s[2] === p).length);
const forti = scosse
  .filter((s) => s[3] >= 5)
  .map(([lat, lon, periodo, mag, t]) => ({ quando: new Date(t).toISOString(), mag, periodo, luogo: [lat, lon] }));

const json = {
  titolo: '2016–2017, Centro Italia: i gradi d’intensità di quattro date e le scosse di sei mesi',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e catalogo dei terremoti INGV, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  catalogo: seq.richieste[0],
  sogliaMag: seq.sogliaMag,
  classi: nomiClassi,
  effetti,
  paesi,
  perPeriodo,
  /** [latitudine, longitudine, periodo (0, 1, 2), magnitudo] */
  scosse: scosse.map((s) => s.slice(0, 4)),
  forti,
};

fs.writeFileSync(OUT, JSON.stringify(json));
for (const [k, s] of Object.entries(effetti)) {
  console.log(`${k}: ${s.osservazioni} luoghi, massimo ${s.massimo} (${s.piuColpiti.join(', ')})`);
  console.log(JSON.stringify(s.perGrado));
}
for (const p of paesi) console.log(`${p.nome}: ${p.gradi.join(' | ')} ${p.luogo}`);
console.log('scosse per periodo', perPeriodo, 'totale', scosse.length);
for (const f of forti) console.log(f.quando, f.mag, f.periodo, f.luogo.join(','));
const lat = scosse.map((s) => s[0]);
const lon = scosse.map((s) => s[1]);
console.log(`Riquadro scosse: lat ${Math.min(...lat)}–${Math.max(...lat)}, lon ${Math.min(...lon)}–${Math.max(...lon)}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
