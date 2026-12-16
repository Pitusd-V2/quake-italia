/**
 * Dati della figura «La mappa del 2004 e quella del 2019» (articolo «La mappa di pericolosità»).
 * Uso: node scripts/build-pericolosita-data.mjs percorso/map_PGA.xlsx [percorso/OPCM3519_1B_ag_005_txt.zip]
 *      (il secondo file, se manca, si scarica da zonesismiche.mi.ingv.it; CACHE_DIR=<cartella> riusa i file scaricati)
 *
 * Fonti:
 * - MPS19: Meletti, C., Marzocchi, W., D'Amico, V., Lanzano, G., Luzi, L., Martinelli, F., Pace, B., Rovida, A., Taroni, M.,
 *   Visini, F. e il Gruppo di Lavoro MPS19 (2022), «MPS19 seismic hazard model of Italy results», INGV, Zenodo,
 *   https://doi.org/10.5281/zenodo.7032251, licenza CC BY 4.0. Il file map_PGA.xlsx ha un foglio per la media e uno per
 *   ogni percentile (2,5°, 16°, 84°, 97,5°); per ogni nodo di una griglia a 0,05° dà l'accelerazione di picco (PGA) su
 *   roccia (classe A dell'Eurocodice 8, media geometrica delle componenti orizzontali) per 10 probabilità di
 *   superamento in 50 anni. Noi usiamo la colonna del 10% in 50 anni (periodo di ritorno di 475 anni).
 *   Il file NON ha il 50° percentile: ha la media.
 * - MPS04: Gruppo di Lavoro MPS (2004), mappa di pericolosità sismica MPS04 (OPCM 3519/2006, Allegato 1B), INGV,
 *   https://doi.org/10.13127/sh/mps04/ag, licenza CC BY 4.0 (l'INGV chiede di non usarla a fini commerciali): per ogni
 *   punto, ag con il 10% di probabilità di superamento in 50 anni, su roccia, con il 16° e l'84° percentile. Il valore
 *   «centrale» di MPS04 è dunque (secondo il file) il valore centrale della distribuzione dei risultati, non la media.
 *   Nella pagina di download dell'INGV la Sardegna risulta «n.d.»: il file non ha punti in Sardegna né in alcune celle di confine alpine, e il confronto le esclude.
 * - Coste e terre: Natural Earth 1:50m v5.1.2 (pubblico dominio).
 *
 * Cosa facciamo noi (è un'analisi nostra, non un risultato dell'INGV):
 * - le due griglie non coincidono (MPS04 ha passo di circa 5,5 km, MPS19 di 0,05°): portiamo entrambe su celle di 0,1°
 *   (circa 8 × 11 km) facendo la media dei punti che cadono in ogni cella;
 * - teniamo le celle che contengono terra o sono a meno di 15 km dalla costa;
 * - per ogni cella calcoliamo la differenza MPS19 (media) meno MPS04 (valore centrale) e la mettiamo in tre classi:
 *   «più alta» (oltre +0,03 g), «più bassa» (oltre −0,03 g), «quasi uguale»;
 * - per alcuni luoghi di esempio diamo i valori del nodo più vicino di ciascuna mappa.
 * Il confronto non è alla pari: metodi, catalogo, faglie e formule sono diversi, e media e valore centrale non sono la
 * stessa statistica. Il testo lo dice.
 */
import fs from 'node:fs';
import path from 'node:path';
import { leggiZip } from './lib/cpti15.mjs';
import { leggiFoglio, nomiFogli } from './lib/xlsx-fogli.mjs';

const SRC19 = process.argv[2];
if (!SRC19) throw new Error('Uso: node scripts/build-pericolosita-data.mjs percorso/map_PGA.xlsx [percorso/OPCM3519_1B_ag_005_txt.zip]');
const SRC04 = process.argv[3];
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
const OUT = new URL('../src/data/learn/pericolosita.json', import.meta.url);

const URL_MPS04 = 'https://zonesismiche.mi.ingv.it/elaborazioni/dati/OPCM3519_1B_ag_005_txt.zip';
const URL_TERRE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson';
const RIQUADRO = { minLat: 35.3, maxLat: 47.2, minLon: 6.5, maxLon: 19 };
const CELLA = 0.1; // gradi
const COLONNA_10 = 8; // colonne del foglio: lon, lat, poi le probabilità 81, 63, 50, 39, 30, 22, 10, 5, 2, 1 (% in 50 anni)
const SOGLIA_G = 0.03;
const MARGINE_COSTA_KM = 15;
const FOGLI = { media: 'mean', p16: '16pct', p84: '84pct' };

const LUOGHI = [
  { nome: 'San Giuliano di Puglia', lat: 41.6853, lon: 14.9575 },
  { nome: 'L’Aquila', lat: 42.351, lon: 13.398 },
  { nome: 'Mirandola', lat: 44.887, lon: 11.066 },
  { nome: 'Roma', lat: 41.893, lon: 12.483 },
  { nome: 'Cagliari', lat: 39.2238, lon: 9.1217 },
  { nome: 'Catania', lat: 37.5079, lon: 15.083 },
];

const r3 = (x) => Math.round(x * 1000) / 1000;
const g = (x) => Math.round(x * 1000); // millesimi di g

async function prendi(url, nome) {
  const file = CACHE ? path.join(CACHE, nome) : null;
  if (file && fs.existsSync(file)) return fs.readFileSync(file);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${nome}: risposta ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (file) {
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, buf);
  }
  return buf;
}

/* ---------- MPS19 ---------- */

const fogli = nomiFogli(SRC19);
for (const f of Object.values(FOGLI)) if (!fogli.includes(f)) throw new Error(`Foglio «${f}» mancante in ${SRC19}: ${fogli.join(', ')}`);
const intest = leggiFoglio(SRC19, FOGLI.media)[0].map(String);
if (intest[0] !== 'lon' || intest[1] !== 'lat' || Number(intest[COLONNA_10]) !== 10) {
  throw new Error(`Colonne del foglio MPS19 cambiate (attesa la colonna del 10% in 50 anni): ${intest.join(' ')}`);
}
const leggi19 = (nome) => leggiFoglio(SRC19, nome).slice(1).map((r) => ({ lon: r[0], lat: r[1], v: r[COLONNA_10] }));
const mps19 = { media: leggi19(FOGLI.media), p16: leggi19(FOGLI.p16), p84: leggi19(FOGLI.p84) };
if (mps19.media.length !== mps19.p16.length || mps19.media.length !== mps19.p84.length) throw new Error('I fogli MPS19 hanno righe diverse');
if (mps19.media.some((p, i) => p.lon !== mps19.p16[i].lon || p.lat !== mps19.p16[i].lat || p.lon !== mps19.p84[i].lon)) {
  throw new Error('I fogli MPS19 non hanno gli stessi nodi nello stesso ordine');
}

/* ---------- MPS04 ---------- */

const zip04 = leggiZip(SRC04 ? fs.readFileSync(SRC04) : await prendi(URL_MPS04, 'OPCM3519_1B_ag_005_txt.zip'));
const nome04 = Object.keys(zip04).find((k) => k.toLowerCase().endsWith('.txt'));
const righe04 = zip04[nome04].split(/\r?\n/);
if (!/16perc/.test(righe04[0]) || !/84perc/.test(righe04[0])) throw new Error(`Intestazione MPS04 cambiata: ${righe04[0]}`);
const mps04 = righe04
  .slice(1)
  .map((r) => r.trim().split(/\s+/).map(Number))
  .filter((r) => r.length >= 6 && r.every(Number.isFinite))
  .map(([, lon, lat, ag, p16, p84]) => ({ lon, lat, ag, p16, p84 }));

/* ---------- Terre emerse (per tenere solo l'Italia e un margine di mare) ---------- */

const terre = JSON.parse((await prendi(URL_TERRE, 'ne_50m_land.geojson')).toString('utf8')).features
  .flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.coordinates.map((p) => p[0])))
  .filter((anello) => anello.some(([lo, la]) => lo >= RIQUADRO.minLon - 1 && lo <= RIQUADRO.maxLon + 1 && la >= RIQUADRO.minLat - 1 && la <= RIQUADRO.maxLat + 1));

function distanzaDaAnello(lat, lon, anello) {
  const kx = 111.2 * Math.cos((lat * Math.PI) / 180);
  const ky = 111.2;
  let dentro = false;
  let minimo = Infinity;
  for (let i = 0, j = anello.length - 1; i < anello.length; j = i++) {
    const x1 = (anello[j][0] - lon) * kx;
    const y1 = (anello[j][1] - lat) * ky;
    const x2 = (anello[i][0] - lon) * kx;
    const y2 = (anello[i][1] - lat) * ky;
    if (y1 > 0 !== y2 > 0 && ((x2 - x1) * (0 - y1)) / (y2 - y1) + x1 > 0) dentro = !dentro;
    if (Math.abs(x1) > 400 && Math.abs(x2) > 400) continue; // segmenti lontani: non servono per la distanza
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / l2));
    minimo = Math.min(minimo, Math.hypot(x1 + t * dx, y1 + t * dy));
  }
  return { dentro, km: minimo };
}

/** Vero se il punto è su terra o a meno di MARGINE_COSTA_KM dalla costa. */
function suTerraOVicino(lat, lon) {
  let vicino = false;
  for (const anello of terre) {
    const { dentro, km } = distanzaDaAnello(lat, lon, anello);
    if (dentro) return true;
    if (km <= MARGINE_COSTA_KM) vicino = true;
  }
  return vicino;
}

/* ---------- Celle di 0,1° ---------- */

const chiave = (lon, lat) => `${Math.floor(lon / CELLA + 1e-9)},${Math.floor(lat / CELLA + 1e-9)}`;
function raggruppa(punti, valore) {
  const m = new Map();
  for (const p of punti) {
    const k = chiave(p.lon, p.lat);
    const a = m.get(k) ?? [0, 0];
    a[0] += valore(p);
    a[1]++;
    m.set(k, a);
  }
  return new Map([...m].map(([k, [s, n]]) => [k, s / n]));
}
const c04 = raggruppa(mps04, (p) => p.ag);
const c04_16 = raggruppa(mps04, (p) => p.p16);
const c04_84 = raggruppa(mps04, (p) => p.p84);
const c19 = raggruppa(mps19.media, (p) => p.v);
const c19_16 = raggruppa(mps19.p16, (p) => p.v);
const c19_84 = raggruppa(mps19.p84, (p) => p.v);

const celle = [];
for (const k of c19.keys()) {
  const [ix, iy] = k.split(',').map(Number);
  const lon = (ix + 0.5) * CELLA;
  const lat = (iy + 0.5) * CELLA;
  if (lon < RIQUADRO.minLon || lon > RIQUADRO.maxLon || lat < RIQUADRO.minLat || lat > RIQUADRO.maxLat) continue;
  if (!suTerraOVicino(lat, lon)) continue;
  celle.push({ k, ix, iy, a04: c04.get(k) ?? null, a19: c19.get(k), in04: [c04_16.get(k), c04_84.get(k)], in19: [c19_16.get(k), c19_84.get(k)] });
}
celle.sort((p, q) => q.iy - p.iy || p.ix - q.ix);
if (celle.length < 2500) throw new Error(`Troppe poche celle (${celle.length}): controllare i file`);

/* ---------- Numeri per il testo ---------- */

const confrontabili = celle.filter((c) => c.a04 != null);
const classe = (c) => (c.a19 - c.a04 > SOGLIA_G ? 'piu' : c.a19 - c.a04 < -SOGLIA_G ? 'meno' : 'uguale');
const conta = { piu: 0, meno: 0, uguale: 0 };
for (const c of confrontabili) conta[classe(c)]++;
const quota = (n) => Math.round((1000 * n) / confrontabili.length) / 10;

const media = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const mx = media(confrontabili.map((c) => c.a04));
const my = media(confrontabili.map((c) => c.a19));
const correlazione =
  confrontabili.reduce((s, c) => s + (c.a04 - mx) * (c.a19 - my), 0) /
  Math.sqrt(confrontabili.reduce((s, c) => s + (c.a04 - mx) ** 2, 0) * confrontabili.reduce((s, c) => s + (c.a19 - my) ** 2, 0));
const dentro04in19 = confrontabili.filter((c) => c.a04 >= c.in19[0] && c.a04 <= c.in19[1]).length;

const piuAlta = (campo) => confrontabili.reduce((m, c) => (c[campo] > m[campo] ? c : m));
const centro = (c) => ({ lon: r3((c.ix + 0.5) * CELLA), lat: r3((c.iy + 0.5) * CELLA) });
const massimo04 = piuAlta('a04');
const massimo19 = piuAlta('a19');

/** Il nodo più vicino di ciascuna mappa a un luogo (distanza in km su piano locale). */
function piuVicino(punti, lat, lon) {
  const kx = 111.2 * Math.cos((lat * Math.PI) / 180);
  let migliore = null;
  let km = Infinity;
  punti.forEach((p, i) => {
    const d = Math.hypot((p.lon - lon) * kx, (p.lat - lat) * 111.2);
    if (d < km) {
      km = d;
      migliore = i;
    }
  });
  return { i: migliore, km: Math.round(km * 10) / 10 };
}
const luoghi = LUOGHI.map((l) => {
  const a = piuVicino(mps04, l.lat, l.lon);
  const b = piuVicino(mps19.media, l.lat, l.lon);
  const p4 = mps04[a.i];
  return {
    nome: l.nome,
    lat: l.lat,
    lon: l.lon,
    mps04: a.km > 30 ? null : { centrale: p4.ag, p16: p4.p16, p84: p4.p84, kmDalNodo: a.km },
    mps19: { media: mps19.media[b.i].v, p16: mps19.p16[b.i].v, p84: mps19.p84[b.i].v, kmDalNodo: b.km },
  };
});

const out = {
  titolo: 'Pericolosità sismica in Italia: la mappa del 2004 (MPS04) e quella del 2019 (MPS19), accelerazione di picco su roccia con il 10% di probabilità di superamento in 50 anni',
  fonte:
    'MPS19: Meletti e altri (2022), INGV, Zenodo (CC BY 4.0); MPS04: Gruppo di Lavoro MPS (2004), INGV (CC BY 4.0, l’INGV chiede di non usarla a fini commerciali); terre e coste: Natural Earth (pubblico dominio) — elaborazione di Quake Italia',
  mps19: {
    doi: 'https://doi.org/10.5281/zenodo.7032251',
    articolo: 'https://doi.org/10.4401/ag-8579',
    file: 'map_PGA.xlsx (fogli mean, 16pct, 84pct; colonna 10% in 50 anni)',
    nodi: mps19.media.length,
    passoGradi: 0.05,
  },
  mps04: { doi: 'https://doi.org/10.13127/sh/mps04/ag', url: URL_MPS04, punti: mps04.length },
  scaricato: new Date().toISOString().slice(0, 10),
  cellaGradi: CELLA,
  sogliaG: SOGLIA_G,
  margineCostaKm: MARGINE_COSTA_KM,
  riquadro: RIQUADRO,
  statistiche: {
    celle: celle.length,
    celleConfrontabili: confrontabili.length,
    celleSenzaMps04: celle.length - confrontabili.length,
    piuAlta2019: { celle: conta.piu, quotaPercento: quota(conta.piu) },
    piuBassa2019: { celle: conta.meno, quotaPercento: quota(conta.meno) },
    quasiUguale: { celle: conta.uguale, quotaPercento: quota(conta.uguale) },
    correlazione: Math.round(correlazione * 1000) / 1000,
    centraleMps04DentroFasciaMps19: { celle: dentro04in19, quotaPercento: quota(dentro04in19) },
    massimoMps04: { g: r3(massimo04.a04), ...centro(massimo04) },
    massimoMps19: { g: r3(massimo19.a19), ...centro(massimo19) },
    nota: 'Valori medi per cella di 0,1°: i massimi dei singoli nodi sono più alti (MPS04: 0,278 g; MPS19: 0,493 g, media).',
  },
  luoghi,
  /** [colonna, riga, MPS04 (-1 se manca: Sardegna), MPS19] in millesimi di g; colonna = floor(lon/0,1), riga = floor(lat/0,1) */
  celle: celle.map((c) => [c.ix, c.iy, c.a04 == null ? -1 : g(c.a04), g(c.a19)]),
};
const nodoMax04 = Math.max(...mps04.map((p) => p.ag));
const nodoMax19 = Math.max(...mps19.media.map((p) => p.v));
out.statistiche.massimoNodoMps04 = nodoMax04;
out.statistiche.massimoNodoMps19 = nodoMax19;
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);

console.log(`Celle senza MPS04 (Sardegna): ${celle.length - confrontabili.length}`);
console.log(`Nodi: MPS04 ${mps04.length}, MPS19 ${mps19.media.length}; celle di ${CELLA}° su terra o a meno di ${MARGINE_COSTA_KM} km dalla costa: ${celle.length}`);
console.log(`MPS19 più alta di oltre ${SOGLIA_G} g: ${quota(conta.piu)}%; più bassa: ${quota(conta.meno)}%; quasi uguale: ${quota(conta.uguale)}%`);
console.log(`Correlazione tra le due mappe: ${out.statistiche.correlazione}; valore centrale MPS04 dentro la fascia 16°–84° di MPS19: ${quota(dentro04in19)}%`);
console.log(`Massimi di cella: MPS04 ${r3(massimo04.a04)} g a ${JSON.stringify(centro(massimo04))}; MPS19 ${r3(massimo19.a19)} g a ${JSON.stringify(centro(massimo19))}`);
console.log(`Massimi di nodo: MPS04 ${nodoMax04} g; MPS19 ${nodoMax19} g`);
for (const l of luoghi) console.log(`${l.nome}: MPS04 ${l.mps04 ? `${l.mps04.centrale} (${l.mps04.p16}–${l.mps04.p84}) a ${l.mps04.kmDalNodo} km` : "senza dati"}; MPS19 ${l.mps19.media} (${l.mps19.p16}–${l.mps19.p84}) a ${l.mps19.kmDalNodo} km`);
console.log(`File: ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
