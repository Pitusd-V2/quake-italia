/**
 * Dati della figura «Dove l'Appennino si allarga» (articolo «L'Appennino che si allarga»).
 * Uso: node scripts/build-appennino-data.mjs
 *
 * Fonti:
 * - Velocità delle stazioni GPS: Serpelloni, E. e altri (2022), «Surface Velocities and Strain-Rates in the
 *   Euro-Mediterranean Region From Massive GPS Data Processing», Frontiers in Earth Science 10:907897. Il file delle
 *   velocità («Supplementary Data S2» nel testo dell'articolo) è su FigShare come DataSheet4, con il DOI
 *   10.3389/feart.2022.907897.s004 e licenza CC BY 4.0. Dentro lo ZIP c'è il file «DatasetS2»: per ogni stazione
 *   longitudine, latitudine, velocità verso est e verso nord con le loro incertezze (mm/anno), velocità verticale,
 *   nome della stazione, inizio e fine delle misure (anno decimale). Le velocità del file sono nel sistema globale ITRF.
 * - Terremoti: catalogo INGV (servizio web FDSN), licenza CC BY 4.0.
 *
 * Cosa facciamo noi:
 * - portiamo le velocità «con l'Europa ferma», con il polo di rotazione della placca euroasiatica di ITRF2014
 *   (Altamimi e altri 2017), lo stesso che gli autori usano per le loro mappe; per controllo, una stazione di Monaco di
 *   Baviera, sulla parte stabile dell'Europa, deve risultare quasi ferma;
 * - teniamo le stazioni con almeno 6 anni di misure, la durata minima che gli autori indicano per una velocità
 *   orizzontale affidabile, dentro una striscia larga 100 km attorno a un profilo dal Tirreno all'Adriatico che passa
 *   tra L'Aquila e Norcia, di traverso alla catena;
 * - per ogni stazione calcoliamo la distanza lungo il profilo e la parte della velocità nella direzione del profilo
 *   (verso nord-est), con la sua incertezza;
 * - mettiamo i terremoti della stessa striscia lungo lo stesso profilo, con la loro profondità.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import zlib from 'node:zlib';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/appennino.json', import.meta.url);

const GPS = {
  url: 'https://ndownloader.figshare.com/files/35496260',
  doi: 'https://doi.org/10.3389/feart.2022.907897.s004',
  md5: '2ab3c69b3774fef7ee5796d0163e97aa',
  file: 'DatasetS2',
};
const ANNI_MIN = 6;
const MAG_MIN = 3;
/** I due lati del profilo per le mediane: scelti guardando i dati, ai bordi della fascia in cui la velocità cambia. */
const LATO_TIRRENICO_KM = [0, 100];
const LATO_ADRIATICO_KM = [140, Infinity];
const MEZZA_LARGHEZZA_KM = 50;

/** Il profilo: dalla costa tirrenica (A) all'Adriatico (B), di traverso alla catena, a metà tra L'Aquila e Norcia. */
const A = { lat: 42.0, lon: 12.0 };
const B = { lat: 42.95, lon: 14.15 };

/** Luoghi da segnare sul profilo (coordinate dei centri abitati). */
const LUOGHI = [
  { nome: 'Roma', lat: 41.893, lon: 12.483 },
  { nome: 'Rieti', lat: 42.404, lon: 12.857 },
  { nome: 'Norcia', lat: 42.792, lon: 13.093 },
  { nome: 'L’Aquila', lat: 42.351, lon: 13.398 },
  { nome: 'Amatrice', lat: 42.628, lon: 13.292 },
  { nome: 'Teramo', lat: 42.659, lon: 13.704 },
  { nome: 'Pescara', lat: 42.464, lon: 14.214 },
  { nome: 'Giulianova', lat: 42.753, lon: 13.958 },
];

/* ---------- Geometria ---------- */

const R = 6371;
const rad = (d) => (d * Math.PI) / 180;
/** Proiezione semplice (equirettangolare) in km attorno ad A: va bene su poche centinaia di km. */
const toXY = (p) => ({ x: rad(p.lon - A.lon) * R * Math.cos(rad(A.lat)), y: rad(p.lat - A.lat) * R });
const b = toXY(B);
const LUNGHEZZA = Math.hypot(b.x, b.y);
const ux = b.x / LUNGHEZZA;
const uy = b.y / LUNGHEZZA;
const AZIMUT = (Math.atan2(ux, uy) * 180) / Math.PI;
/** Distanza lungo il profilo (s) e distanza dalla linea (d, positiva a nord-ovest), in km. */
function proietta(p) {
  const { x, y } = toXY(p);
  return { s: x * ux + y * uy, d: -x * uy + y * ux };
}
const nelProfilo = ({ s, d }) => s >= 0 && s <= LUNGHEZZA && Math.abs(d) <= MEZZA_LARGHEZZA_KM;

/** Velocità della placca euroasiatica in un punto (mm/anno, est e nord), dal polo ITRF2014 di Altamimi e altri (2017). */
const MAS = Math.PI / 180 / 3600 / 1000; // milliarcosecondi in radianti
const POLO_EURASIA = [-0.085 * MAS, -0.531 * MAS, 0.77 * MAS]; // rad/anno, assi x, y, z
function velocitaEurasia(lat, lon) {
  const la = rad(lat);
  const lo = rad(lon);
  const r = [6371e3 * Math.cos(la) * Math.cos(lo), 6371e3 * Math.cos(la) * Math.sin(lo), 6371e3 * Math.sin(la)];
  const [wx, wy, wz] = POLO_EURASIA;
  const v = [wy * r[2] - wz * r[1], wz * r[0] - wx * r[2], wx * r[1] - wy * r[0]]; // m/anno
  const est = -Math.sin(lo) * v[0] + Math.cos(lo) * v[1];
  const nord = -Math.sin(la) * Math.cos(lo) * v[0] - Math.sin(la) * Math.sin(lo) * v[1] + Math.cos(la) * v[2];
  return { est: est * 1000, nord: nord * 1000 };
}

/* ---------- Velocità GPS ---------- */

/** Legge un file da un archivio ZIP (metodo «stored» o «deflate»), senza librerie esterne. */
function leggiZip(buf, nome) {
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('ZIP non valido: manca la fine della directory');
  const n = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < n; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('ZIP non valido: directory centrale');
    const metodo = buf.readUInt16LE(p + 10);
    const compressi = buf.readUInt32LE(p + 20);
    const lNome = buf.readUInt16LE(p + 28);
    const lExtra = buf.readUInt16LE(p + 30);
    const lCommento = buf.readUInt16LE(p + 32);
    const locale = buf.readUInt32LE(p + 42);
    const qui = buf.toString('utf8', p + 46, p + 46 + lNome);
    if (qui === nome) {
      const inizio = locale + 30 + buf.readUInt16LE(locale + 26) + buf.readUInt16LE(locale + 28);
      const dati = buf.subarray(inizio, inizio + compressi);
      if (metodo === 0) return dati.toString('utf8');
      if (metodo === 8) return zlib.inflateRawSync(dati).toString('utf8');
      throw new Error(`ZIP: metodo di compressione ${metodo} non gestito`);
    }
    p += 46 + lNome + lExtra + lCommento;
  }
  throw new Error(`Nello ZIP manca il file ${nome}`);
}

const res = await fetch(GPS.url, { headers: { 'User-Agent': UA } });
if (!res.ok) throw new Error(`FigShare: risposta ${res.status}`);
const zip = Buffer.from(await res.arrayBuffer());
const md5 = crypto.createHash('md5').update(zip).digest('hex');
if (md5 !== GPS.md5) throw new Error(`Il file di FigShare è cambiato (md5 ${md5}, atteso ${GPS.md5}): ricontrollare formato e licenza`);
const righe = leggiZip(zip, GPS.file).split(/\r?\n/).filter((l) => l.trim());
const intestazione = righe[0].trim().split(/\s+/);
const COLONNE = ['*', 'lon', 'lat', 'Ve', 'Vn', 'Se', 'Sn', 'Vu', 'Su', 'site', 't1', 't2'];
if (intestazione.join(' ') !== COLONNE.join(' ')) throw new Error(`Colonne inattese nel file delle velocità: ${righe[0]}`);
const stazioni = righe.slice(1).map((l) => {
  const [lon, lat, ve, vn, se, sn, , , nome, t1, t2] = l.trim().split(/\s+/);
  return { lon: +lon, lat: +lat, ve: +ve, vn: +vn, se: +se, sn: +sn, nome, t1: +t1, t2: +t2 };
});

// Controllo del polo: Monaco di Baviera (stazione 0256), sulla parte stabile dell'Europa, deve risultare quasi ferma.
const monaco = stazioni.find((s) => s.nome === '0256_GPS');
if (!monaco) throw new Error('Manca la stazione di controllo 0256_GPS');
const em = velocitaEurasia(monaco.lat, monaco.lon);
const residuoMonaco = Math.hypot(monaco.ve - em.est, monaco.vn - em.nord);
if (residuoMonaco > 0.5) throw new Error(`Il polo euroasiatico non torna: Monaco si muove di ${residuoMonaco.toFixed(2)} mm/anno`);

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
let corte = 0;
const gps = [];
for (const st of stazioni) {
  const pos = proietta(st);
  if (!nelProfilo(pos)) continue;
  if (st.t2 - st.t1 < ANNI_MIN) {
    corte++;
    continue;
  }
  const eu = velocitaEurasia(st.lat, st.lon);
  const est = st.ve - eu.est;
  const nord = st.vn - eu.nord;
  // Parte della velocità lungo il profilo (positiva verso l'Adriatico) e la sua incertezza (errori est e nord separati).
  const v = est * ux + nord * uy;
  const sv = Math.hypot(st.se * ux, st.sn * uy);
  gps.push([st.nome.replace(/_GPS$/, ''), r1(pos.s), r1(pos.d), r2(v), r2(sv), r1(st.t1), r1(st.t2)]);
}
gps.sort((p, q) => p[1] - q[1]);

/* ---------- Terremoti INGV ---------- */

const minlat = Math.floor(Math.min(A.lat, B.lat) * 10) / 10 - 0.6;
const maxlat = Math.ceil(Math.max(A.lat, B.lat) * 10) / 10 + 0.6;
const minlon = Math.floor(Math.min(A.lon, B.lon) * 10) / 10 - 0.7;
const maxlon = Math.ceil(Math.max(A.lon, B.lon) * 10) / 10 + 0.7;
const richiestaIngv = `https://webservices.ingv.it/fdsnws/event/1/query?${new URLSearchParams({
  format: 'text',
  orderby: 'time-asc',
  limit: '20000',
  starttime: '2005-01-01',
  endtime: '2026-01-01',
  minmag: String(MAG_MIN),
  minlat: String(minlat),
  maxlat: String(maxlat),
  minlon: String(minlon),
  maxlon: String(maxlon),
})}`;
const ri = await fetch(richiestaIngv, { headers: { 'User-Agent': UA } });
if (!ri.ok) throw new Error(`INGV: risposta ${ri.status}`);
const eventi = (await ri.text())
  .trim()
  .split('\n')
  .slice(1)
  .map((r) => r.split('|'))
  .map((c) => ({ lat: +c[2], lon: +c[3], prof: +c[4], mag: +c[10] }))
  .filter((e) => Number.isFinite(e.mag) && Number.isFinite(e.prof));
if (eventi.length >= 20000) throw new Error('Il catalogo INGV ha restituito il massimo di righe: dividere la richiesta');
const terremoti = [];
for (const e of eventi) {
  const pos = proietta(e);
  if (nelProfilo(pos)) terremoti.push([Math.round(pos.s), r1(e.prof), r1(e.mag)]);
}
const profondita = terremoti.map((t) => t[1]).sort((p, q) => p - q);
const quantile = (xs, q) => xs[Math.min(xs.length - 1, Math.floor(q * xs.length))];

/* ---------- Riassunto ---------- */

const luoghi = LUOGHI.map((l) => ({ ...l, ...proietta(l) }))
  .filter((l) => l.s >= 0 && l.s <= LUNGHEZZA)
  .map((l) => ({ nome: l.nome, km: Math.round(l.s), daLineaKm: Math.round(l.d) }));
const mediana = (xs) => {
  const o = [...xs].sort((p, q) => p - q);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
};
/** Mediana delle velocità a passi di 20 km, per la tabella «Vedi i numeri». */
const tratti = [];
for (let da = 0; da < LUNGHEZZA; da += 20) {
  const qui = gps.filter((g) => g[1] >= da && g[1] < da + 20).map((g) => g[3]);
  if (qui.length) tratti.push([da, Math.min(da + 20, Math.round(LUNGHEZZA)), qui.length, r2(mediana(qui))]);
}

/** Mediana delle velocità e numero di stazioni in un tratto del profilo. */
function lato([da, a]) {
  const v = gps.filter((g) => g[1] >= da && g[1] < a).map((g) => g[3]);
  return { daKm: da, aKm: Number.isFinite(a) ? a : Math.round(LUNGHEZZA), stazioni: v.length, medianaMmAnno: r2(mediana(v)) };
}

const out = {
  titolo: 'Velocità GPS e terremoti lungo un profilo dal Tirreno all’Adriatico, tra L’Aquila e Norcia',
  fonte:
    'Velocità GPS: Serpelloni e altri (2022), Frontiers in Earth Science, dati supplementari su FigShare (CC BY 4.0); terremoti: INGV, servizio web FDSN (CC BY 4.0) — elaborazione di Quake Italia',
  scaricato: new Date().toISOString().slice(0, 10),
  richieste: [GPS.url, richiestaIngv],
  gpsDoi: GPS.doi,
  profilo: {
    da: A,
    a: B,
    lunghezzaKm: Math.round(LUNGHEZZA),
    azimutGradi: Math.round(AZIMUT),
    mezzaLarghezzaKm: MEZZA_LARGHEZZA_KM,
  },
  criteri: { anniMinimiGps: ANNI_MIN, magnitudoMinima: MAG_MIN, periodoTerremoti: ['2005-01-01', '2025-12-31'] },
  controlloPolo: { stazione: '0256 (Monaco di Baviera)', residuoMmAnno: r2(residuoMonaco) },
  statistiche: {
    stazioni: gps.length,
    stazioniEscluseCorte: corte,
    terremoti: terremoti.length,
    profonditaMedianaKm: quantile(profondita, 0.5),
    profondita90Km: quantile(profondita, 0.9),
    latoTirrenico: lato(LATO_TIRRENICO_KM),
    latoAdriatico: lato(LATO_ADRIATICO_KM),
  },
  luoghi,
  /** [distanza lungo il profilo (km), stazioni, mediana della velocità (mm/anno)] a passi di 20 km */
  tratti,
  /** [stazione, km lungo il profilo, km dalla linea (+ nord-ovest), velocità verso l'Adriatico (mm/anno), incertezza, inizio, fine] */
  gps,
  /** [km lungo il profilo, profondità (km), magnitudo] */
  terremoti,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`Profilo ${out.profilo.lunghezzaKm} km, azimut ${out.profilo.azimutGradi}°, striscia ±${MEZZA_LARGHEZZA_KM} km`);
console.log(`Controllo Monaco: ${r2(residuoMonaco)} mm/anno`);
console.log(`Stazioni GPS: ${gps.length} (escluse ${corte} con meno di ${ANNI_MIN} anni); terremoti: ${terremoti.length} su ${eventi.length}`);
console.log('Luoghi:', luoghi.map((l) => `${l.nome} km ${l.km} (${l.daLineaKm})`).join(', '));
console.log('Tratti:', tratti.map((t) => `${t[0]}-${t[1]}: ${t[2]} st., ${t[3]}`).join(' | '));
console.log('Lati:', JSON.stringify(out.statistiche.latoTirrenico), JSON.stringify(out.statistiche.latoAdriatico));
console.log(`Profondità: mediana ${out.statistiche.profonditaMedianaKm} km, 90% entro ${out.statistiche.profondita90Km} km`);
