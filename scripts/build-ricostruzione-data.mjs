/**
 * Dati della figura dell'articolo «Come si ricostruisce un terremoto di 500 anni fa».
 *
 *   node scripts/build-ricostruzione-data.mjs percorso/DBMI15_v4.0.ods percorso/CPTI15_v4.0.xlsx
 *
 * Due viste:
 *  1. Un terremoto, punto per punto: le località con il loro grado di danno (osservazioni del Database Macrosismico
 *     Italiano DBMI15 v4.0) e l'epicentro e la magnitudo del catalogo CPTI15 v4.0. Il terremoto è l'Asolano del
 *     25 febbraio 1695 (107 osservazioni, grado massimo 10).
 *  2. Quanti documenti servono: tutti i terremoti di magnitudo momento 5,5 o più prima del 1900 la cui magnitudo il
 *     catalogo ricava dagli effetti (tipo «Mdm»), con il numero di osservazioni e l'incertezza dichiarata sulla magnitudo.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 * Non c'è nessun calcolo nostro sul metodo: l'epicentro e la magnitudo sono quelli del catalogo; qui si contano soltanto
 * le osservazioni e si raggruppano le incertezze.
 *
 * Scrive src/data/learn/ricostruzione.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { leggiCPTI15 } from './lib/cpti15.mjs';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, CPTI] = process.argv.slice(2);
if (!DBMI || !CPTI || !fs.existsSync(DBMI) || !fs.existsSync(CPTI)) {
  console.error('Uso: node scripts/build-ricostruzione-data.mjs <DBMI15_v4.0.ods> <CPTI15_v4.0.xlsx>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'ricostruzione.json');

/** Il terremoto del caso: l'identificativo è quello comune a DBMI15 e CPTI15. */
const CASO_ID = '16950225_0530_000';
/** Terremoti del grafico: magnitudo momento minima e anno massimo (esclusi). */
const MW_MIN = 5.5;
const ANNO_MAX = 1900;

/* ---------- CPTI15: epicentro del caso e terremoti del grafico ---------- */

const { righe } = leggiCPTI15(CPTI);
const H = righe[0];
const idx = (n) => {
  const i = H.indexOf(n);
  if (i < 0) throw new Error(`Nel catalogo CPTI15 manca la colonna ${n}: il formato è cambiato.`);
  return i;
};
const C = Object.fromEntries(
  ['Year', 'Mo', 'Da', 'Ho', 'Mi', 'EpicentralArea', 'MdpN', 'Imax', 'IoDef', 'LatDef', 'LonDef', 'MwDef', 'ErMwDef', 'TMwDef', 'TepiM', 'EqID'].map((n) => [n, idx(n)]),
);
const dati = righe.slice(1);

const rc = dati.find((r) => r[C.EqID] === CASO_ID);
if (!rc) throw new Error(`Il terremoto ${CASO_ID} non è nel catalogo.`);
const caso = {
  id: CASO_ID,
  anno: Number(rc[C.Year]),
  mese: Number(rc[C.Mo]),
  giorno: Number(rc[C.Da]),
  ora: Number(rc[C.Ho]),
  minuti: Number(rc[C.Mi]),
  area: rc[C.EpicentralArea],
  osservazioni: Number(rc[C.MdpN]),
  imax: rc[C.Imax],
  mw: Number(rc[C.MwDef]),
  erroreMw: Number(rc[C.ErMwDef]),
  tipoMw: rc[C.TMwDef],
  tipoEpicentro: rc[C.TepiM],
  epicentro: { lat: Number(rc[C.LatDef]), lon: Number(rc[C.LonDef]) },
};

const grafico = dati
  .map((r) => ({
    anno: Number(r[C.Year]),
    area: r[C.EpicentralArea],
    n: Number(r[C.MdpN]),
    mw: Number(r[C.MwDef]),
    er: Number(r[C.ErMwDef]),
    tm: r[C.TMwDef],
    id: r[C.EqID],
  }))
  .filter((e) => e.anno < ANNO_MAX && e.mw >= MW_MIN && e.tm === 'Mdm' && Number.isFinite(e.n) && Number.isFinite(e.er) && e.n > 0)
  .sort((a, b) => a.anno - b.anno);

/* ---------- DBMI15: le osservazioni del caso ---------- */

const punti = [];
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  if (c[col.EqID] !== CASO_ID) continue;
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  const grado = Number(c[col.MDPintNum]);
  punti.push({ nome: c[col.MDPplaceName], lat, lon, sigla: c[col.MDPint], grado, ok: Number.isFinite(lat) && Number.isFinite(lon) && lat > 30 && lon > 5 && Number.isFinite(grado) });
}
if (punti.length !== caso.osservazioni) throw new Error(`Le osservazioni sono ${punti.length}, il catalogo ne dichiara ${caso.osservazioni}.`);
const buoni = punti.filter((p) => p.ok);

/** Due inquadrature: «ampio» con i luoghi di grado 6 o più (più lontano restano solo segnalazioni lievi), «vicino» con quelli di grado 7 o più. */
const riquadroDa = (grado, margine) => {
  const v = buoni.filter((p) => p.grado >= grado);
  return {
    minLon: Math.floor((Math.min(...v.map((p) => p.lon)) - margine) * 20) / 20,
    maxLon: Math.ceil((Math.max(...v.map((p) => p.lon)) + margine) * 20) / 20,
    minLat: Math.floor((Math.min(...v.map((p) => p.lat)) - margine) * 20) / 20,
    maxLat: Math.ceil((Math.max(...v.map((p) => p.lat)) + margine) * 20) / 20,
  };
};
const riquadro = { ampio: riquadroDa(6, 0.1), vicino: riquadroDa(7, 0.06) };
const dentro = (p) => p.lon >= riquadro.ampio.minLon && p.lon <= riquadro.ampio.maxLon && p.lat >= riquadro.ampio.minLat && p.lat <= riquadro.ampio.maxLat;

const arr = (v) => Math.round(v * 1000) / 1000;
const pesi = {};
for (const p of punti) {
  const k = !p.ok ? 'senza coordinate' : p.grado >= 9 ? '9 o 10' : p.grado >= 7 ? 'da 7 a 8,5' : p.grado >= 5 ? 'da 5 a 6,5' : 'meno di 5';
  pesi[k] = (pesi[k] ?? 0) + 1;
}

/* ---------- Statistiche del grafico ---------- */

const mediana = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const FASCE = [
  { da: 1, a: 9, nome: 'meno di 10' },
  { da: 10, a: 29, nome: 'da 10 a 29' },
  { da: 30, a: 99, nome: 'da 30 a 99' },
  { da: 100, a: 9999, nome: '100 o più' },
];
const fasce = FASCE.map((f) => {
  const s = grafico.filter((e) => e.n >= f.da && e.n <= f.a);
  return { nome: f.nome, terremoti: s.length, erroreMediano: Math.round(mediana(s.map((e) => e.er)) * 100) / 100 };
});

const json = {
  titolo: 'Come si ricostruisce un terremoto di 500 anni fa: un caso e il quadro generale',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  cptiDoi: 'https://doi.org/10.13127/CPTI/CPTI15.4',
  mwMin: MW_MIN,
  annoMax: ANNO_MAX,
  caso,
  riquadro,
  fuoriRiquadro: buoni.filter((p) => !dentro(p)).length,
  senzaCoordinate: punti.length - buoni.length,
  perGrado: pesi,
  /** [latitudine, longitudine, grado numerico (3–10; i mezzi gradi valgono x,5)] */
  punti: buoni.filter(dentro).map((p) => [arr(p.lat), arr(p.lon), p.grado]),
  /** I luoghi dove il grado è più alto (nome, grado come scritto nel database). */
  piuColpiti: buoni
    .filter((p) => p.grado >= 9.5)
    .sort((a, b) => b.grado - a.grado || a.nome.localeCompare(b.nome))
    .map((p) => ({ nome: p.nome, grado: p.sigla })),
  fasce,
  /** [anno, osservazioni, magnitudo momento, incertezza, area epicentrale, identificativo] */
  grafico: grafico.map((e) => [e.anno, e.n, e.mw, e.er, e.area, e.id]),
};

fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`Caso: ${caso.area} ${caso.giorno}/${caso.mese}/${caso.anno}, Mw ${caso.mw} ± ${caso.erroreMw}, ${punti.length} osservazioni (${buoni.length} con coordinate, ${json.punti.length} nel riquadro, ${json.fuoriRiquadro} fuori).`);
console.log('Riquadro:', JSON.stringify(riquadro));
console.log('Per grado:', JSON.stringify(pesi));
console.log(`Grafico: ${grafico.length} terremoti; fasce:`, JSON.stringify(fasce));
console.log('Più colpiti:', json.piuColpiti.map((p) => `${p.nome} (${p.grado})`).join('; '));
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
