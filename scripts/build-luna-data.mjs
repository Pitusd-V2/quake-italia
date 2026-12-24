/**
 * Dati dell'articolo «La Luna e le maree».
 * Uso: node scripts/build-luna-data.mjs     (CACHE_DIR=<cartella> riusa lo zip già scaricato)
 *
 * Fonte: il catalogo omogeneo HORUS (Lolli e altri 2020, CC BY 4.0), 1960-2025, magnitudo momento (Mw).
 *
 * Cosa calcoliamo noi (non è un risultato pubblicato):
 *  - i terremoti di Mw 3 o più con l'epicentro sulla terraferma italiana (colonna Geo-Ita), esclusi i non terremoti;
 *  - per ognuno la fase della Luna, cioè l'angolo tra Luna e Sole visto dalla Terra (termini principali delle serie di
 *    Meeus, «Astronomical Algorithms», errore sotto mezzo grado), divisa in otto fasi uguali;
 *  - quanti ne toccherebbero a ogni fase se contasse solo il tempo che la Luna ci passa (campionato ogni ora);
 *  - gli stessi conti senza le repliche (Gardner e Knopoff 1974, finestre di van Stiphout e altri 2012);
 *  - l'intervallo in cui cade il 95% dei risultati se gli eventi fossero distribuiti a caso (binomiale, approssimata).
 * La fase della Luna NON è la spinta della marea su una faglia: questo conto non mette alla prova quella.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const HORUS_URL = 'https://horus.bo.ingv.it/DataFolder/HORUS_Ita_Catalog.zip';
const HORUS_FILE = 'HORUS_Ita_Catalog.txt';
const OUT = new URL('../src/data/learn/luna.json', import.meta.url);
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const ANNI = [1960, 2025];
const SOGLIE = [3, 4];

async function scarica() {
  const file = CACHE ? path.join(CACHE, 'HORUS_Ita_Catalog.zip') : null;
  if (file && fs.existsSync(file)) return { buf: fs.readFileSync(file), quando: fs.statSync(file).mtime.toISOString().slice(0, 10) };
  const res = await fetch(HORUS_URL, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HORUS: risposta ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (file) fs.writeFileSync(file, buf);
  return { buf, quando: new Date().toISOString().slice(0, 10) };
}

/** Legge un file da uno zip (solo «deflate» o nessuna compressione), come in build-bath-data.mjs. */
function leggiDaZip(buf, nome) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Zip non valido');
  const voci = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let k = 0; k < voci; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Indice dello zip non valido');
    const metodo = buf.readUInt16LE(p + 10);
    const dim = buf.readUInt32LE(p + 20);
    const lNome = buf.readUInt16LE(p + 28);
    const lExtra = buf.readUInt16LE(p + 30);
    const lComm = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42);
    if (buf.toString('utf8', p + 46, p + 46 + lNome) === nome) {
      const inizio = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
      const dati = buf.subarray(inizio, inizio + dim);
      if (metodo === 0) return dati.toString('latin1');
      if (metodo === 8) return zlib.inflateRawSync(dati).toString('latin1');
      throw new Error(`Compressione ${metodo} non gestita`);
    }
    p += 46 + lNome + lExtra + lComm;
  }
  throw new Error(`${nome} non trovato nello zip`);
}

/* ---------- La fase della Luna ---------- */

const rad = (d) => (d * Math.PI) / 180;
const mod360 = (v) => ((v % 360) + 360) % 360;

/** Angolo Luna − Sole in gradi: 0 = Luna nuova, 180 = Luna piena. */
function elongazione(ms) {
  // Secoli giuliani dal 1 gennaio 2000, 12 h (la differenza tra UTC e tempo dinamico, circa un minuto, qui non conta).
  const T = (ms / 86_400_000 + 2440587.5 - 2451545) / 36525;
  const L = 218.3164477 + 481267.88123421 * T;
  const D = rad(297.8501921 + 445267.1114034 * T);
  const M = rad(357.5291092 + 35999.0502909 * T);
  const Mp = rad(134.9633964 + 477198.8675055 * T);
  const F = rad(93.272095 + 483202.0175233 * T);
  const luna =
    L +
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M);
  const sole = 280.46646 + 36000.76983 * T + 1.914602 * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  return mod360(luna - sole);
}

/** Controllo con due date note: se le serie fossero sbagliate, ci si ferma qui. */
for (const [quando, atteso] of [
  ['2000-01-06T18:14:00Z', 0],
  ['2024-04-23T23:49:00Z', 180],
]) {
  const scarto = Math.abs(((elongazione(Date.parse(quando)) - atteso + 540) % 360) - 180);
  if (scarto > 1) throw new Error(`Fase della Luna sbagliata di ${scarto.toFixed(2)}° il ${quando}`);
}

/** Otto fasi di 45°, centrate su Luna nuova, primo quarto, piena, ultimo quarto e le intermedie. */
const fase = (ms) => Math.floor(mod360(elongazione(ms) + 22.5) / 45) % 8;

/* ---------- Terremoti ---------- */

function haversineKm(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const gkKm = (m) => 10 ** (0.1238 * m + 0.983);
const gkDays = (m) => (m >= 6.5 ? 10 ** (0.032 * m + 2.7389) : 10 ** (0.5409 * m - 0.547));

/** Come in build-aumentati-data.mjs: dalla scossa più forte, tutto quello che cade nella sua finestra è una replica. */
function dipendenti(events) {
  const dep = new Uint8Array(events.length);
  const order = events.map((_, i) => i).sort((a, b) => events[b].mag - events[a].mag || events[a].time - events[b].time);
  for (const i of order) {
    if (dep[i]) continue;
    const e = events[i];
    const dt = gkDays(e.mag) * 86_400_000;
    const km = gkKm(e.mag);
    for (let j = 0; j < events.length; j++) {
      if (j === i || dep[j] || events[j].mag > e.mag || Math.abs(events[j].time - e.time) > dt) continue;
      if (haversineKm(e, events[j]) <= km) dep[j] = 1;
    }
  }
  return dep;
}

const { buf, quando } = await scarica();
const righe = leggiDaZip(buf, HORUS_FILE).split(/\r?\n/);
const intest = righe[0].split('\t').map((s) => s.trim());
const ATTESE = ['Year', 'Mo', 'Da', 'Ho', 'Mi', 'Se', 'Lat', 'Lon', 'Depth', 'Mw', 'sigMw', 'Geo-Ita', 'Geo-CPTI15', 'Ev. type', 'Iside n.'];
ATTESE.forEach((c, i) => {
  if (intest[i] !== c) throw new Error(`Colonna ${i + 1} di HORUS: attesa «${c}», trovata «${intest[i]}»`);
});

const ev = [];
for (const l of righe.slice(1)) {
  if (!l.trim()) continue;
  const c = l.split('\t');
  const v = (i) => Number(c[i]);
  const anno = Math.round(v(0));
  if (anno < ANNI[0] || anno > ANNI[1] || (c[13] ?? '').trim() === 'x') continue;
  const time = Date.UTC(anno, Math.round(v(1)) - 1, Math.round(v(2)), Math.round(v(3)), Math.round(v(4))) + v(5) * 1000;
  const mag = v(9);
  if (Number.isFinite(mag) && mag >= SOGLIE[0]) ev.push({ time, lat: v(6), lon: v(7), mag, ita: (c[11] ?? '').trim() === '*' });
}
ev.sort((a, b) => a.time - b.time);

// Le repliche si cercano su tutti gli eventi, anche in mare e oltre confine; poi teniamo la terraferma.
const dep = dipendenti(ev);

// Quanto tempo la Luna passa in ogni fase nel periodo: un campione all'ora.
const ore = new Array(8).fill(0);
for (let t = Date.UTC(ANNI[0], 0, 1); t < Date.UTC(ANNI[1] + 1, 0, 1); t += 3_600_000) ore[fase(t)]++;
const totOre = ore.reduce((a, b) => a + b, 0);
const quota = ore.map((n) => n / totOre);

function conta(lista) {
  const n = new Array(8).fill(0);
  for (const e of lista) n[fase(e.time)]++;
  const tot = lista.length;
  const fasi = n.map((osservati, i) => {
    const attesi = tot * quota[i];
    const margine = 1.96 * Math.sqrt(tot * quota[i] * (1 - quota[i]));
    return { osservati, attesi: Math.round(attesi * 10) / 10, basso: Math.round(attesi - margine), alto: Math.round(attesi + margine) };
  });
  const chi2 = n.reduce((s, o, i) => s + (o - tot * quota[i]) ** 2 / (tot * quota[i]), 0);
  return { totale: tot, chiQuadrato: Math.round(chi2 * 100) / 100, fasi };
}

const serie = {};
for (const s of SOGLIE) {
  const sopra = (senza) => ev.filter((e, i) => e.ita && e.mag >= s && (!senza || !dep[i]));
  serie[`m${s}`] = { senzaRepliche: conta(sopra(true)), conRepliche: conta(sopra(false)) };
}

// Quanto pesa un solo mese: le scosse di Mw 3 o più a Luna nuova, con le repliche, mese per mese.
const perMese = {};
for (const e of ev) if (e.ita && fase(e.time) === 0) perMese[new Date(e.time).toISOString().slice(0, 7)] = (perMese[new Date(e.time).toISOString().slice(0, 7)] ?? 0) + 1;
const [mese, quante] = Object.entries(perMese).sort((x, y) => y[1] - x[1])[0];
if (mese !== '2016-10') throw new Error(`Il mese che pesa di più a Luna nuova è ${mese}: il testo della figura parla di ottobre 2016`);

const out = {
  titolo: 'Terremoti sulla terraferma italiana (1960-2025) secondo la fase della Luna',
  fonte: 'Lolli, Randazzo, Vannucci e Gasperini (2020), catalogo HORUS, INGV (CC BY 4.0)',
  doi: '10.13127/HORUS',
  richiesta: HORUS_URL,
  scaricato: quando,
  metodo: {
    anni: ANNI,
    soglie: SOGLIE,
    fasi: 'otto fasi di 45°, da quella centrata sulla Luna nuova, in ordine di tempo',
    repliche: 'Gardner e Knopoff (1974), forma di van Stiphout e altri (2012)',
    solo: 'terraferma italiana (colonna Geo-Ita), esclusi i non terremoti',
    intervallo: '95% atteso per caso (approssimazione normale della binomiale); chi quadrato con 7 gradi di libertà, soglia 14,07',
  },
  quota: quota.map((q) => Math.round(q * 10000) / 10000),
  serie,
  lunaNuovaMese: { mese, scosse: quante },
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
for (const [k, v] of Object.entries(serie))
  for (const [j, s] of Object.entries(v)) console.log(k, j, s.totale, 'chi2', s.chiQuadrato, s.fasi.map((f) => `${f.osservati}[${f.basso}-${f.alto}]`).join(' '));
