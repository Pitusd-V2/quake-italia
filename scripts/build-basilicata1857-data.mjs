/**
 * Dati della figura dell'articolo «1857, la Basilicata e Robert Mallet».
 *
 *   node scripts/build-basilicata1857-data.mjs percorso/DBMI15_v4.0.ods
 *
 *  1. Le località con il loro grado d'intensità per il terremoto del 16 dicembre 1857 (Database Macrosismico
 *     Italiano DBMI15 v4.0, che per questo terremoto riprende lo studio del CFTI).
 *  2. Due posti per il «centro»: Caggiano, dove Mallet pose il punto sopra l'origine («passes nearly through
 *     Caggiano», Mallet 1862, citato da Burrato e Valensise 2008), e l'epicentro del catalogo CPTI15.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 * L'unico calcolo nostro è la distanza tra i due punti. L'epicentro CPTI15 è letto da src/data/learn/forti-mappa.json.
 *
 * Scrive src/data/learn/basilicata1857.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const DBMI = process.argv[2];
if (!DBMI || !fs.existsSync(DBMI)) {
  console.error('Uso: node scripts/build-basilicata1857-data.mjs <DBMI15_v4.0.ods>');
  process.exit(2);
}
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'basilicata1857.json');

/** Identificativo e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const ID = '18571216_2115_001';
const ATTESE = 340;

/** Le località da nominare sulla mappa. */
const NOMINATE = ['Caggiano', 'Polla', 'Montemurro', 'Grumento Nova', 'Potenza'];

const cpti = JSON.parse(fs.readFileSync(path.join(LEARN, 'forti-mappa.json'), 'utf8'));
const lista = Object.values(cpti).find((v) => Array.isArray(v) && v.some((e) => e && e.anno === 1857));
const epicentro = lista?.find((e) => e.anno === 1857 && e.mese === 12 && e.giorno === 16);
if (!epicentro) throw new Error('In forti-mappa.json manca il terremoto del 16 dicembre 1857.');

const osservazioni = [];
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  if (c[col.EqID] !== ID) continue;
  const nome = c[col.MDPplaceName];
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  const sigla = c[col.MDPint];
  const grado = Number(c[col.MDPintNum]);
  if (!(lat > 30 && lon > 5 && grado > 0)) throw new Error(`Osservazione senza coordinate o senza grado: ${nome}.`);
  osservazioni.push({ nome, lat, lon, grado, sigla });
}
if (osservazioni.length !== ATTESE) throw new Error(`Le osservazioni sono ${osservazioni.length}, attese ${ATTESE}.`);

/** D (danni), F (sentito) e NF (non sentito) non sono gradi: stanno in una classe a parte. */
const SENZA_GRADO = new Set(['D', 'F', 'NF']);
const CLASSI = [
  ['10 o più', 10],
  ['9 e 9-10', 9],
  ['da 7 a 8-9', 7],
  ['da 5 a 6-7', 5],
  ['sotto il 5', 0],
];
const SENZA = 'senza un grado';
const classeDi = (p) => (SENZA_GRADO.has(p.sigla) ? CLASSI.length : CLASSI.findIndex(([, da]) => p.grado >= da));
const nomiClassi = [...CLASSI.map(([n]) => n), SENZA];
const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
for (const p of osservazioni) perGrado[nomiClassi[classeDi(p)]] += 1;

const arr = (v) => Math.round(v * 1000) / 1000;
const trova = (nome) => {
  const o = osservazioni.find((p) => p.nome === nome);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  return o;
};
const localita = NOMINATE.map((nome) => {
  const o = trova(nome);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], grado: o.sigla };
});

const km = ([la1, lo1], [la2, lo2]) => {
  const r = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const mallet = localita[0].luogo;
const catalogo = [epicentro.lat, epicentro.lon];

const max = Math.max(...osservazioni.map((p) => p.grado));
const piuColpiti = osservazioni.filter((p) => p.grado === max);

const json = {
  titolo: '1857: i gradi d’intensità luogo per luogo e il centro secondo Mallet e secondo il catalogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  studio: 'https://www.earth-prints.org/server/api/core/bitstreams/dcd60646-17e5-4a50-a9e2-46554f137a25/content',
  id: ID,
  osservazioni: osservazioni.length,
  perGrado,
  massimo: piuColpiti[0].sigla,
  piuColpiti: piuColpiti.map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
  daDieci: osservazioni.filter((p) => !SENZA_GRADO.has(p.sigla) && p.grado >= 10).length,
  /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
  punti: osservazioni.map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
  localita,
  centro: { mallet, catalogo, distanzaKm: Math.round(km(mallet, catalogo)) },
};

fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${json.osservazioni} osservazioni, massimo ${json.massimo} (${json.piuColpiti.join(', ')}), da X in su: ${json.daDieci}`);
console.log(JSON.stringify(json.perGrado));
for (const l of localita) console.log(`${l.nome}: ${l.grado} ${l.luogo}`);
console.log(`Centro: Mallet ${mallet}, CPTI15 ${catalogo}, distanza ${json.centro.distanzaKm} km`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
