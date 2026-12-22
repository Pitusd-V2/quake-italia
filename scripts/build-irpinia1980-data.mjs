/**
 * Dati della mappa dell'articolo «1980, l'Irpinia».
 *
 *   node scripts/build-irpinia1980-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per la scossa del 23 novembre 1980 (Database Macrosismico Italiano
 *     DBMI15 v4.0).
 *  2. Quanti luoghi arrivano almeno al grado 8 e al grado 9, in quanti comuni e province, e la distanza in linea d'aria
 *     tra i due più lontani (conto nostro).
 *  3. L'epicentro del catalogo CPTI15, letto da src/data/learn/forti-mappa.json.
 *  4. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve solo per orientarsi.
 *
 * I numeri sui sepolti della stessa figura NON passano di qui: vengono da uno studio © OMS e stanno, con la citazione,
 * in src/learn/figures30.tsx. Non sono un dato aperto del sito.
 *
 * Dati: INGV, CC BY 4.0, con citazione obbligatoria (scritta in src/data/pageSources.ts e nella voce di openData.ts).
 *
 * Scrive src/data/learn/irpinia1980.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, COSTE] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI) || !COSTE || !fs.existsSync(COSTE)) {
  console.error('Uso: node scripts/build-irpinia1980-data.mjs <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src', 'data', 'learn', 'irpinia1980.json');

/** Identificativo e numero di osservazioni nella versione 4.0 (se cambiano, il file è un altro). */
const SCOSSA = { id: '19801123_1834_000', attese: 1394 };

/** I paesi da nominare sulla mappa. */
const NOMINATE = ['Napoli', 'Avellino', 'Salerno', 'Potenza', "Sant'Angelo dei Lombardi", 'Laviano', 'Balvano'];

const cpti = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'learn', 'forti-mappa.json'), 'utf8'));
const lista = Object.values(cpti).find((v) => Array.isArray(v) && v.some((e) => e && e.anno === 1980));
const evento = (lista ?? []).find((e) => e.anno === 1980 && e.mese === 11 && e.giorno === 23);
if (!evento) throw new Error('Nel file del catalogo non trovo il 23 novembre 1980.');

const oss = [];
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum', 'MDPprovince', 'MDPistat2015'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  if (c[col.EqID] !== SCOSSA.id) continue;
  const p = {
    nome: c[col.MDPplaceName],
    lat: Number(c[col.MDPlat]),
    lon: Number(c[col.MDPlon]),
    sigla: c[col.MDPint],
    grado: Number(c[col.MDPintNum]),
    provincia: c[col.MDPprovince],
    comune: c[col.MDPistat2015],
  };
  if (!(p.lat > 30 && p.lon > 5)) throw new Error(`Osservazione senza coordinate: ${p.nome}.`);
  oss.push(p);
}
if (oss.length !== SCOSSA.attese) throw new Error(`Le osservazioni sono ${oss.length}, attese ${SCOSSA.attese}.`);

/** NF (non sentito) e HD (danni gravi, senza grado) non sono numeri: stanno in una classe a parte. */
const SENZA_GRADO = new Set(['NF', 'HD', 'D', 'F']);
const CLASSI = [
  ['9 e 10', 9],
  ['8 e 8-9', 8],
  ['7 e 7-8', 7],
  ['6 e 6-7', 6],
  ['sotto il 6', 0],
];
const SENZA = 'non sentito o senza un grado';
const conNumero = (p) => !SENZA_GRADO.has(p.sigla);
const classeDi = (p) => {
  if (!conNumero(p)) return CLASSI.length;
  if (!(p.grado > 0)) throw new Error(`Grado non riconosciuto per ${p.nome}: ${p.sigla}.`);
  return CLASSI.findIndex(([, da]) => p.grado >= da);
};
const nomiClassi = [...CLASSI.map(([n]) => n), SENZA];
const arr = (v) => Math.round(v * 1000) / 1000;

const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
for (const p of oss) perGrado[nomiClassi[classeDi(p)]] += 1;

/** Distanza in linea d'aria, in chilometri. */
const km = (a, b) => {
  const r = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const PROVINCE = { AV: 'Avellino', SA: 'Salerno', PZ: 'Potenza' };
const da = (soglia) => {
  const forti = oss.filter((p) => conNumero(p) && p.grado >= soglia);
  const province = {};
  for (const p of forti) {
    const nome = PROVINCE[p.provincia];
    if (!nome) throw new Error(`Provincia non prevista per ${p.nome}: ${p.provincia}.`);
    province[nome] = (province[nome] ?? 0) + 1;
  }
  let estensione = 0;
  for (const a of forti) for (const b of forti) estensione = Math.max(estensione, km(a, b));
  return {
    luoghi: forti.length,
    comuni: new Set(forti.map((p) => p.comune)).size,
    province: Object.entries(province)
      .sort((a, b) => b[1] - a[1])
      .map(([nome, luoghi]) => ({ nome, luoghi })),
    estensioneKm: Math.round(estensione),
  };
};

const massimoNumero = Math.max(...oss.filter(conNumero).map((p) => p.grado));
const piuColpiti = oss.filter((p) => conNumero(p) && p.grado === massimoNumero);

const paesi = NOMINATE.map((nome) => {
  const o = oss.find((p) => p.nome === nome);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], grado: o.sigla };
});

/** La costa dentro il riquadro dei luoghi, con un margine. */
const lat = oss.map((p) => p.lat);
const lon = oss.map((p) => p.lon);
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
  titolo: '23 novembre 1980: i gradi d’intensità luogo per luogo',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  classi: nomiClassi,
  osservazioni: oss.length,
  perGrado,
  massimo: piuColpiti[0].sigla,
  piuColpiti: piuColpiti.map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
  nonSentito: oss.filter((p) => p.sigla === 'NF').length,
  da8: da(8),
  da9: da(9),
  paesi,
  epicentro: { luogo: [evento.lat, evento.lon], mw: evento.mw },
  /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
  punti: oss.map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
  coste,
};

fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${json.osservazioni} luoghi, massimo ${json.massimo}: ${json.piuColpiti.join(', ')}`);
console.log(JSON.stringify(perGrado));
console.log('Grado 8 o più:', JSON.stringify(json.da8));
console.log('Grado 9 o più:', JSON.stringify(json.da9));
for (const p of paesi) console.log(`${p.nome}: ${p.grado} ${p.luogo}`);
console.log(JSON.stringify(json.epicentro), 'non sentito', json.nonSentito);
console.log(`Riquadro: lat ${Math.min(...lat)}–${Math.max(...lat)}, lon ${Math.min(...lon)}–${Math.max(...lon)}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB, ${coste.length} tratti di costa`);
