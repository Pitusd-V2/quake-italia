/**
 * Dati della figura dell'articolo «1968, il Belice».
 *
 *   node scripts/build-belice1968-data.mjs percorso/DBMI15_v4.0.ods
 *
 * Dal Database Macrosismico Italiano DBMI15 v4.0 (INGV, CC BY 4.0):
 *  1. le sei scosse tra il 14 e il 25 gennaio 1968 che hanno un quadro degli effetti, con il grado di ogni paese. Le due
 *     del 15 vengono da uno studio che usa la scala Mercalli-Cancani-Sieberg (CFTI4med), le altre quattro da uno studio
 *     che usa la scala MSK-64 (BARAL980): i gradi sono confrontabili solo alla buona, e la figura lo dice;
 *  2. dov'erano e dove sono oggi Gibellina, Poggioreale e Salaparuta.
 * L'epicentro della scossa più forte è quello del catalogo CPTI15, già in src/data/learn/forti-mappa.json.
 *
 * Calcoli nostri: la scelta dei paesi (grado 8 o più in almeno una delle sei scosse), l'unione dei nomi che il database
 * scrive in due modi («Poggioreale» e «Poggioreale [vecchio]»), l'ora italiana e le distanze in linea d'aria.
 *
 * Scrive src/data/learn/belice1968.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI)) {
  console.error('Uso: node scripts/build-belice1968-data.mjs <DBMI15_v4.0.ods>');
  process.exit(2);
}
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'belice1968.json');

/** Le sei scosse: identificativo nella versione 4.0, giorno e ora italiana (un'ora più di quella del database). */
const SCOSSE = [
  { id: '19680114_1228_000', giorno: 14, ora: '13:28', attese: 15 },
  { id: '19680114_1548_000', giorno: 14, ora: '16:48', attese: 18 },
  { id: '19680115_0133_000', giorno: 15, ora: '2:33', attese: 15 },
  { id: '19680115_0201_000', giorno: 15, ora: '3:01', attese: 162 },
  { id: '19680116_1642_000', giorno: 16, ora: '17:42', attese: 17 },
  { id: '19680125_0956_000', giorno: 25, ora: '10:56', attese: 32 },
];
const PRINCIPALE = '19680115_0201_000';
const SOGLIA = 8;
const SCALE = { 'MCS': 'Mercalli-Cancani-Sieberg', 'MSK-64': 'MSK-64' };

/** Il nome del paese, senza «vecchio», «vecchia», «Vecchia». */
const paeseDi = (nome) => nome.replace(/ (\[vecchi[oa]\]|Vecchia)$/, '');

const SPOSTATI = [
  { nome: 'Gibellina', vecchio: 'Gibellina Vecchia', nuovo: 'Gibellina Nuova' },
  { nome: 'Poggioreale', vecchio: 'Poggioreale [vecchio]', nuovo: 'Poggioreale' },
  { nome: 'Salaparuta', vecchio: 'Salaparuta [vecchia]', nuovo: 'Salaparuta' },
];
/** Altri paesi da segnare sulla mappa, come riferimento. */
const RIFERIMENTO = ['Santa Ninfa', 'Partanna', 'Montevago', 'Santa Margherita di Belice', 'Salemi'];

const arr = (v) => Math.round(v * 10000) / 10000;
const km = ([la1, lo1], [la2, lo2]) => {
  const g = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * g) / 2) ** 2 + Math.cos(la1 * g) * Math.cos(la2 * g) * Math.sin(((lo2 - lo1) * g) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

const osservazioni = new Map(SCOSSE.map((s) => [s.id, []]));
/** La posizione di ogni luogo del database con il nome cercato, nell'ovest della Sicilia. */
const posizioni = new Map();
const cercati = new Set([...SPOSTATI.flatMap((s) => [s.vecchio, s.nuovo]), ...RIFERIMENTO]);
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'RefM', 'MDPsetScale', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  const nome = c[col.MDPplaceName];
  const luogo = [Number(c[col.MDPlat]), Number(c[col.MDPlon])];
  if (cercati.has(nome) && luogo[0] > 37.4 && luogo[0] < 38.1 && luogo[1] > 12.4 && luogo[1] < 13.4) posizioni.set(nome, luogo);
  const lista = osservazioni.get(c[col.EqID]);
  if (lista) lista.push({ nome, sigla: c[col.MDPint], grado: Number(c[col.MDPintNum]), studio: c[col.RefM], scala: c[col.MDPsetScale] });
}

/** D, HD (danni), F (sentito) e NF (non sentito) non sono gradi. */
const SENZA_GRADO = new Set(['D', 'HD', 'F', 'NF']);
const conGrado = (p) => !SENZA_GRADO.has(p.sigla) && p.grado > 0;

const scosse = SCOSSE.map(({ id, giorno, ora, attese }) => {
  const lista = osservazioni.get(id);
  if (lista.length !== attese) throw new Error(`${id}: le osservazioni sono ${lista.length}, attese ${attese}.`);
  const { studio, scala } = lista[0];
  if (!SCALE[scala]) throw new Error(`${id}: scala non prevista, ${scala}.`);
  return { giorno, ora, studio, scala, luoghi: lista.length };
});

const nomiPaesi = new Set(
  SCOSSE.flatMap(({ id }) => osservazioni.get(id).filter((p) => conGrado(p) && p.grado >= SOGLIA).map((p) => paeseDi(p.nome))),
);
const iPrincipale = SCOSSE.findIndex((s) => s.id === PRINCIPALE);
const paesi = [...nomiPaesi]
  .map((nome) => {
    const gradi = SCOSSE.map(({ id }) => {
      const trovati = osservazioni.get(id).filter((p) => paeseDi(p.nome) === nome && conGrado(p));
      if (trovati.length > 1) throw new Error(`${id}: due valori per ${nome}.`);
      return trovati[0] ? { sigla: trovati[0].sigla, valore: trovati[0].grado } : null;
    });
    return { nome, gradi };
  })
  .sort((a, b) => (b.gradi[iPrincipale]?.valore ?? 0) - (a.gradi[iPrincipale]?.valore ?? 0) || a.nome.localeCompare(b.nome, 'it'));

const posizione = (nome) => {
  const p = posizioni.get(nome);
  if (!p) throw new Error(`Manca la posizione di ${nome}.`);
  return [arr(p[0]), arr(p[1])];
};
const spostati = SPOSTATI.map((s) => {
  const vecchio = posizione(s.vecchio);
  const nuovo = posizione(s.nuovo);
  return { nome: s.nome, vecchio, nuovo, km: Math.round(km(vecchio, nuovo) * 10) / 10 };
});

const cpti = JSON.parse(fs.readFileSync(path.join(LEARN, 'forti-mappa.json'), 'utf8'));
const eventi = Object.values(cpti).find((v) => Array.isArray(v) && v.some((e) => e && e.anno === 1968));
const forte = eventi?.filter((e) => e.anno === 1968 && e.mese === 1 && e.giorno === 15).sort((a, b) => b.mw - a.mw)[0];
if (!forte) throw new Error('In forti-mappa.json manca il terremoto del 15 gennaio 1968.');

/** Quanti luoghi per grado nella scossa più forte. */
const perGrado = {};
for (const p of [...osservazioni.get(PRINCIPALE)].sort((a, b) => b.grado - a.grado)) {
  const chiave = conGrado(p) ? p.sigla : 'senza un grado';
  perGrado[chiave] = (perGrado[chiave] ?? 0) + 1;
}

const json = {
  titolo: '1968, il Belice: sei scosse paese per paese e i paesi ricostruiti altrove',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022), INGV, CC BY 4.0; epicentro dal CPTI15',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  soglia: SOGLIA,
  scosse,
  principale: iPrincipale,
  paesi,
  perGrado,
  epicentro: [forte.lat, forte.lon],
  magnitudo: forte.mw,
  spostati,
  riferimento: RIFERIMENTO.map((nome) => ({ nome, luogo: posizione(nome) })),
};

fs.writeFileSync(OUT, JSON.stringify(json));
for (const s of scosse) console.log(`${s.giorno} gennaio ${s.ora}: ${s.luoghi} luoghi, ${s.studio}, ${s.scala}`);
for (const p of paesi) console.log(`${p.nome}: ${p.gradi.map((g) => g?.sigla ?? '—').join(' | ')}`);
for (const s of spostati) console.log(`${s.nome}: ${s.km} km`);
console.log(JSON.stringify(perGrado));
console.log(`Epicentro ${json.epicentro}, Mw ${json.magnitudo}. File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
