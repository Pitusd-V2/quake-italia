/**
 * Dati della figura dell'articolo «1908, Messina e Reggio Calabria».
 *
 *   node scripts/build-messina1908-data.mjs percorso/DBMI15_v4.0.ods percorso/41598_2019_42915_MOESM2_ESM.xlsx percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità per il terremoto del 28 dicembre 1908 (Database Macrosismico
 *     Italiano DBMI15 v4.0, INGV, CC BY 4.0).
 *  2. Di quanto cambiò la quota dei punti di livellazione dell'Istituto Geografico Militare sulle due sponde dello
 *     Stretto: misure di Loperfido (1909), come le pubblica il file ESM1 dello studio di Meschis e altri (2019),
 *     Scientific Reports 9, 6481, https://doi.org/10.1038/s41598-019-42915-2, licenza CC BY 4.0. Il file si scarica
 *     dalla pagina dello studio, «Supplementary information». Il foglio segna anche i punti che gli autori hanno
 *     tolto dal loro modello perché forse spostati da frane o cedimenti: li segniamo, non li scartiamo.
 *  3. Le coste: Natural Earth 5.1.2 in scala 1:10 milioni, di pubblico dominio, ritagliate sull'area delle mappe. È più
 *     dettagliata di quella usata altrove sul sito (1:50 milioni), troppo grossolana per lo Stretto. Il file si scarica da
 *     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_coastline.geojson
 *
 * Calcoli nostri: conversione delle coordinate da UTM 33N a latitudine e longitudine (ellissoide WGS84; il file non
 * dichiara il sistema, lo scarto possibile è di qualche centinaio di metri), arrotondamento al centimetro, conteggi.
 *
 * Scrive src/data/learn/messina1908.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';
import { leggiFoglio } from './lib/xlsx-fogli.mjs';

const [DBMI, ESM, COSTE] = process.argv.slice(2);
if (![DBMI, ESM, COSTE].every((f) => f && fs.existsSync(f))) {
  console.error('Uso: node scripts/build-messina1908-data.mjs <DBMI15_v4.0.ods> <41598_2019_42915_MOESM2_ESM.xlsx> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const LEARN = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn');
const OUT = path.join(LEARN, 'messina1908.json');

/** Identificativo e numero di osservazioni nella versione 4.0, e punti di livellazione del file ESM1. */
const ID = '19081228_0420_000';
const ATTESE = 772;
const PUNTI_ATTESI = 114;
const TOLTI_ATTESI = 39;

/** Le località da nominare sulle mappe. */
const NOMINATE = ['Messina', 'Reggio di Calabria', 'Villa San Giovanni', 'Gioia Tauro', 'Melito di Porto Salvo'];

/** Da UTM fuso 33 nord a [latitudine, longitudine] (serie di Snyder, ellissoide WGS84). */
function daUtm33(est, nord) {
  const a = 6378137;
  const e2 = 0.00669437999014;
  const ep2 = e2 / (1 - e2);
  const mu = nord / 0.9996 / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const f =
    mu +
    ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) +
    ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) +
    ((151 * e1 ** 3) / 96) * Math.sin(6 * mu);
  const c = ep2 * Math.cos(f) ** 2;
  const t = Math.tan(f) ** 2;
  const n = a / Math.sqrt(1 - e2 * Math.sin(f) ** 2);
  const r = (a * (1 - e2)) / (1 - e2 * Math.sin(f) ** 2) ** 1.5;
  const d = (est - 500000) / (n * 0.9996);
  const lat =
    f -
    ((n * Math.tan(f)) / r) *
      (d ** 2 / 2 -
        ((5 + 3 * t + 10 * c - 4 * c ** 2 - 9 * ep2) * d ** 4) / 24 +
        ((61 + 90 * t + 298 * c + 45 * t ** 2 - 252 * ep2 - 3 * c ** 2) * d ** 6) / 720);
  const lon = (d - ((1 + 2 * t + c) * d ** 3) / 6 + ((5 - 2 * c + 28 * t - 3 * c ** 2 + 8 * ep2 + 24 * t ** 2) * d ** 5) / 120) / Math.cos(f);
  return [(lat * 180) / Math.PI, 15 + (lon * 180) / Math.PI];
}

const km = ([la1, lo1], [la2, lo2]) => {
  const g = Math.PI / 180;
  const h = Math.sin(((la2 - la1) * g) / 2) ** 2 + Math.cos(la1 * g) * Math.cos(la2 * g) * Math.sin(((lo2 - lo1) * g) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const arr = (v) => Math.round(v * 10000) / 10000;

// --- Intensità ---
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
  if (!(lat > 30 && lon > 5)) throw new Error(`Osservazione senza coordinate: ${nome}.`);
  osservazioni.push({ nome, lat, lon, grado: Number(c[col.MDPintNum]), sigla: c[col.MDPint] });
}
if (osservazioni.length !== ATTESE) throw new Error(`Le osservazioni sono ${osservazioni.length}, attese ${ATTESE}.`);

/** D, HD (danni), F (sentito) e NF (non sentito) non sono gradi: stanno in una classe a parte. */
const SENZA_GRADO = new Set(['D', 'HD', 'F', 'NF']);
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
for (const p of osservazioni) {
  if (!SENZA_GRADO.has(p.sigla) && !(p.grado > 0)) throw new Error(`Grado non letto: ${p.nome} ${p.sigla}.`);
  perGrado[nomiClassi[classeDi(p)]] += 1;
}

const localita = NOMINATE.map((nome) => {
  const o = osservazioni.find((p) => p.nome === nome);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], grado: o.sigla };
});

// --- Livellazione ---
const righe = leggiFoglio(ESM, 'Sorted values');
const misure = righe.filter((r) => typeof r[0] === 'number' && typeof r[1] === 'number' && typeof r[2] === 'number' && typeof r[3] === 'number');
if (misure.length !== PUNTI_ATTESI) throw new Error(`I punti di livellazione sono ${misure.length}, attesi ${PUNTI_ATTESI}.`);
/** Colonne K (numero del punto) e O (dati tolti dal modello dello studio). */
const tolti = new Map(righe.filter((r) => typeof r[10] === 'number' && typeof r[14] === 'number').map((r) => [r[10], r[14]]));
if (tolti.size !== TOLTI_ATTESI) throw new Error(`I punti tolti dallo studio sono ${tolti.size}, attesi ${TOLTI_ATTESI}.`);

const punti = misure.map(([id, nord, est, quota]) => {
  if (tolti.has(id) && tolti.get(id) !== nord) throw new Error(`Il punto ${id} tolto dal modello non coincide con la misura.`);
  const [lat, lon] = daUtm33(est, nord);
  if (!(lat > 37.8 && lat < 38.6 && lon > 15.3 && lon < 16)) throw new Error(`Punto ${id} fuori dallo Stretto: ${lat}, ${lon}.`);
  return { lat: arr(lat), lon: arr(lon), cm: Math.round(quota * 100), tolto: tolti.has(id) };
});

/** La variazione più forte misurata entro `raggio` km da una località. */
const vicino = (nome, raggio) => {
  const l = localita.find((x) => x.nome === nome);
  const dentro = punti.filter((p) => km([p.lat, p.lon], l.luogo) <= raggio);
  if (!dentro.length) return null;
  return { nome, raggioKm: raggio, punti: dentro.length, minCm: Math.min(...dentro.map((p) => p.cm)), maxCm: Math.max(...dentro.map((p) => p.cm)) };
};

// --- Coste ---
/** Solo i tratti che cadono nell'area di tutte le osservazioni, con un margine; si tiene un punto oltre il bordo. */
const BORDO = 0.4;
const area = {
  minLon: Math.min(...osservazioni.map((p) => p.lon)) - BORDO,
  maxLon: Math.max(...osservazioni.map((p) => p.lon)) + BORDO,
  minLat: Math.min(...osservazioni.map((p) => p.lat)) - BORDO,
  maxLat: Math.max(...osservazioni.map((p) => p.lat)) + BORDO,
};
const nellArea = ([lon, lat]) => lon >= area.minLon && lon <= area.maxLon && lat >= area.minLat && lat <= area.maxLat;
const coste = [];
for (const f of JSON.parse(fs.readFileSync(COSTE, 'utf8')).features) {
  for (const linea of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) {
    let tratto = [];
    const chiudi = () => {
      if (tratto.length > 1) coste.push(tratto);
      tratto = [];
    };
    linea.forEach((p, i) => {
      if (nellArea(p) || (i > 0 && nellArea(linea[i - 1])) || (i + 1 < linea.length && nellArea(linea[i + 1])))
        tratto.push([arr(p[0]), arr(p[1])]);
      else chiudi();
    });
    chiudi();
  }
}
if (!coste.length) throw new Error('Nessun tratto di costa nell’area: il file non è quello atteso.');

const max = Math.max(...osservazioni.filter((p) => !SENZA_GRADO.has(p.sigla)).map((p) => p.grado));
const piuColpiti = osservazioni.filter((p) => !SENZA_GRADO.has(p.sigla) && p.grado === max);
const cm = punti.map((p) => p.cm);

const json = {
  titolo: '1908: i gradi d’intensità luogo per luogo e le quote cambiate sulle sponde dello Stretto',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022), INGV; Loperfido (1909) nel file ESM1 di Meschis e altri (2019); CC BY 4.0. Coste: Natural Earth, pubblico dominio',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  studio: 'https://doi.org/10.1038/s41598-019-42915-2',
  id: ID,
  osservazioni: osservazioni.length,
  perGrado,
  massimo: piuColpiti[0].sigla,
  nMassimo: piuColpiti.length,
  /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
  intensita: osservazioni.map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
  localita,
  livellazione: {
    punti: punti.length,
    tolti: punti.filter((p) => p.tolto).length,
    minCm: Math.min(...cm),
    maxCm: Math.max(...cm),
    presso: [vicino('Messina', 3), vicino('Reggio di Calabria', 3), vicino('Villa San Giovanni', 3), vicino('Melito di Porto Salvo', 3), vicino('Gioia Tauro', 3)].filter(Boolean),
    /** [latitudine, longitudine, variazione in cm, 1 se lo studio l'ha tolto dal modello] */
    valori: punti.map((p) => [p.lat, p.lon, p.cm, p.tolto ? 1 : 0]),
  },
  /** Tratti di costa: [longitudine, latitudine] */
  coste,
};

fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${json.osservazioni} osservazioni, massimo ${json.massimo} in ${json.nMassimo} località`);
console.log(JSON.stringify(perGrado));
for (const l of localita) console.log(`${l.nome}: ${l.grado} ${l.luogo}`);
console.log(`Livellazione: ${punti.length} punti, ${json.livellazione.tolti} tolti dallo studio, da ${json.livellazione.minCm} a ${json.livellazione.maxCm} cm`);
for (const p of json.livellazione.presso) console.log(JSON.stringify(p));
console.log(`Coste: ${coste.length} tratti, ${coste.reduce((n, c) => n + c.length, 0)} punti`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
