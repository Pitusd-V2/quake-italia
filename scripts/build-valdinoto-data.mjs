/**
 * Dati della figura dell'articolo «1693, il Val di Noto».
 *
 *   node scripts/build-valdinoto-data.mjs percorso/DBMI15_v4.0.ods
 *
 * Tre viste:
 *  1. e 2. Le località con il loro grado d'intensità per le scosse dell'11 e del 9 gennaio 1693 (osservazioni del
 *     Database Macrosismico Italiano DBMI15 v4.0).
 *  3. Le città: le otto del tardo barocco iscritte nel patrimonio mondiale UNESCO e le tre rifondate in un altro posto,
 *     con il vecchio e il nuovo sito. Le coordinate sono quelle del DBMI15: il vecchio sito è la località delle
 *     osservazioni del 1693, il nuovo è la località con il nome di oggi nelle osservazioni dei terremoti successivi.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 * Non c'è nessun calcolo nostro: si scelgono e si contano le osservazioni.
 *
 * Scrive src/data/learn/valdinoto.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const DBMI = process.argv[2];
if (!DBMI || !fs.existsSync(DBMI)) {
  console.error('Uso: node scripts/build-valdinoto-data.mjs <DBMI15_v4.0.ods>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'valdinoto.json');

/** Le due scosse: identificativi e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const SCOSSE = {
  gennaio11: { id: '16930111_1330_000', giorno: 11, attese: 179 },
  gennaio9: { id: '16930109_2100_000', giorno: 9, attese: 30 },
};

/**
 * Le otto città del sito «Late Baroque Towns of the Val di Noto (South-Eastern Sicily)», UNESCO n. 1024rev, 2002
 * (https://whc.unesco.org/en/list/1024/). `dbmi` è il nome della località nelle osservazioni del 1693.
 */
const UNESCO = [
  { nome: 'Caltagirone', dbmi: 'Caltagirone' },
  { nome: 'Catania', dbmi: 'Catania' },
  { nome: 'Militello in Val di Catania', dbmi: 'Militello in Val di Catania' },
  { nome: 'Modica', dbmi: 'Modica' },
  { nome: 'Noto', dbmi: 'Noto Antica' },
  { nome: 'Palazzolo Acreide', dbmi: 'Palazzolo Acreide' },
  { nome: 'Ragusa', dbmi: 'Ragusa' },
  { nome: 'Scicli', dbmi: 'Scicli' },
];

/** Città rifondate in un altro posto: località del 1693 e località di oggi. */
const SPOSTATE = [
  { nome: 'Noto', prima: 'Noto Antica', dopo: 'Noto' },
  { nome: 'Avola', prima: 'Avola Antica', dopo: 'Avola' },
  { nome: 'Grammichele', prima: 'Occhiolà', dopo: 'Grammichele' },
];

const nomiOggi = new Set(SPOSTATE.map((s) => s.dopo));
const oggi = new Map();
const osservazioni = { gennaio11: [], gennaio9: [] };

let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'Year', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  const nome = c[col.MDPplaceName];
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  if (nomiOggi.has(nome) && Number(c[col.Year]) > 1700 && lat && lon) oggi.set(nome, [lat, lon]);
  for (const [k, s] of Object.entries(SCOSSE)) {
    if (c[col.EqID] !== s.id) continue;
    const grado = Number(c[col.MDPintNum]);
    if (!(lat > 30 && lon > 5 && grado > 0)) throw new Error(`Osservazione senza coordinate o senza grado: ${nome}.`);
    osservazioni[k].push({ nome, lat, lon, grado, sigla: c[col.MDPint] });
  }
}

for (const [k, s] of Object.entries(SCOSSE))
  if (osservazioni[k].length !== s.attese) throw new Error(`Il ${s.giorno} gennaio le osservazioni sono ${osservazioni[k].length}, attese ${s.attese}.`);

const trova = (k, nome) => {
  const o = osservazioni[k].find((p) => p.nome === nome);
  if (!o && k === 'gennaio11') throw new Error(`Nel 1693 manca la località ${nome}.`);
  return o ?? null;
};
const arr = (v) => Math.round(v * 1000) / 1000;

const citta = [...new Set([...UNESCO.map((u) => u.nome), ...SPOSTATE.map((s) => s.nome)])].sort((a, b) => a.localeCompare(b, 'it')).map((nome) => {
  const u = UNESCO.find((x) => x.nome === nome);
  const s = SPOSTATE.find((x) => x.nome === nome);
  const nelTerremoto = s ? s.prima : u.dbmi;
  const o11 = trova('gennaio11', nelTerremoto);
  const o9 = trova('gennaio9', nelTerremoto);
  if (s && !oggi.has(s.dopo)) throw new Error(`Non trovo la posizione di oggi di ${s.dopo}.`);
  return {
    nome,
    nel1693: nelTerremoto,
    unesco: Boolean(u),
    luogo1693: [arr(o11.lat), arr(o11.lon)],
    /** Solo per le città spostate: la posizione di oggi. */
    luogoOggi: s ? oggi.get(s.dopo).map(arr) : null,
    grado11: o11.sigla,
    grado11Num: o11.grado,
    grado9: o9?.sigla ?? null,
  };
});

const CLASSI = [
  ['10 o più', 10],
  ['9 o 9-10', 9],
  ['da 7 a 8-9', 7],
  ['da 4-5 a 6-7', 4],
];
const perGrado = (v) => {
  const out = Object.fromEntries(CLASSI.map(([n]) => [n, 0]));
  for (const p of v) {
    const c = CLASSI.find(([, da]) => p.grado >= da);
    if (!c) throw new Error(`Grado fuori dalle classi: ${p.sigla} a ${p.nome}.`);
    out[c[0]] += 1;
  }
  return out;
};

const scossa = (k) => {
  const v = osservazioni[k];
  const max = Math.max(...v.map((p) => p.grado));
  return {
    giorno: SCOSSE[k].giorno,
    id: SCOSSE[k].id,
    osservazioni: v.length,
    perGrado: perGrado(v),
    massimo: v.find((p) => p.grado === max).sigla,
    piuColpiti: v.filter((p) => p.grado === max).map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
    /** [latitudine, longitudine, grado numerico (i gradi incerti, come 10-11, valgono x,5)] */
    punti: v.map((p) => [arr(p.lat), arr(p.lon), p.grado]),
  };
};

const json = {
  titolo: '1693: le due scosse luogo per luogo e le città ricostruite',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022), INGV, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  unesco: 'https://whc.unesco.org/en/list/1024/',
  gennaio11: scossa('gennaio11'),
  gennaio9: scossa('gennaio9'),
  citta,
};

fs.writeFileSync(OUT, JSON.stringify(json));
for (const k of Object.keys(SCOSSE)) {
  const s = json[k];
  console.log(`${s.giorno} gennaio: ${s.osservazioni} osservazioni, massimo ${s.massimo} (${s.piuColpiti.join(', ')})`, JSON.stringify(s.perGrado));
}
for (const c of citta) console.log(`${c.nome}: 11/1 ${c.grado11}, 9/1 ${c.grado9 ?? '—'}${c.luogoOggi ? `, spostata ${c.luogo1693} → ${c.luogoOggi}` : ''}${c.unesco ? ' (UNESCO)' : ''}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
