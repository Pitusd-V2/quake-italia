/**
 * Dati dell'articolo «I Colli Albani».
 * Uso: node scripts/build-collialbani-data.mjs     (CACHE_DIR=<cartella> riusa la risposta già scaricata)
 *
 * Fonte: il catalogo dell'INGV (ISIDe, servizio FDSN degli eventi, CC BY 4.0).
 *
 * Cosa calcoliamo noi: i terremoti localizzati in un riquadro intorno ai Colli Albani (41,63-41,87 N; 12,55-12,90 E)
 * dal 16 aprile 2005 (nuova rete) al 30 novembre 2026, e quanti per ogni anno. Il riquadro è una scelta nostra: non è
 * il confine del vulcano. Esclusi gli eventi che il catalogo segna come non terremoti.
 *
 * Per orientarsi, la posizione di alcuni paesi e dei due laghi viene da OpenStreetMap (© contributori di
 * OpenStreetMap, licenza ODbL), chiesta al servizio Photon di komoot, lo stesso della ricerca dei Comuni del sito.
 */
import fs from 'node:fs';
import path from 'node:path';

const INGV = 'https://webservices.ingv.it/fdsnws/event/1/query';
const OUT = new URL('../src/data/learn/collialbani.json', import.meta.url);
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const RIQUADRO = { minlat: '41.63', maxlat: '41.87', minlon: '12.55', maxlon: '12.90' };
const DA = '2005-04-16T00:00:00';
const A = '2026-11-30T23:59:59';

const url = `${INGV}?${new URLSearchParams({ format: 'text', orderby: 'time-asc', limit: '20000', ...RIQUADRO, starttime: DA, endtime: A })}`;
const file = CACHE ? path.join(CACHE, 'collialbani.txt') : null;
let testo;
let quando = new Date().toISOString().slice(0, 10);
if (file && fs.existsSync(file)) {
  testo = fs.readFileSync(file, 'utf8');
  quando = fs.statSync(file).mtime.toISOString().slice(0, 10);
} else {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`INGV: risposta ${res.status}`);
  testo = await res.text();
  if (file) fs.writeFileSync(file, testo);
}

const righe = testo.trim().split(/\r?\n/).filter((l) => !l.startsWith('#'));
if (righe.length >= 20000) throw new Error('Risposta tagliata al limite del servizio');

const eventi = [];
for (const r of righe) {
  const c = r.split('|');
  const tipo = (c[13] ?? '').trim();
  if (tipo && tipo !== 'earthquake') continue;
  const mag = c[10] === '' ? null : Number(c[10]);
  eventi.push({ tempo: c[1].slice(0, 19), lat: Number(c[2]), lon: Number(c[3]), prof: Number(c[4]), tipoMag: c[9], mag });
}

const anni = [];
for (let a = 2005; a <= 2026; a++) {
  const del = eventi.filter((e) => e.tempo.startsWith(String(a)));
  anni.push({ anno: a, tutti: del.length, m2: del.filter((e) => e.mag >= 2).length });
}
const forte = eventi.reduce((m, e) => (e.mag != null && (!m || e.mag > m.mag) ? e : m), null);
const prof = eventi.map((e) => e.prof).sort((a, b) => a - b);
const r3 = (v) => Math.round(v * 1000) / 1000;

// I nomi sulla mappa: [nome mostrato, ricerca].
const LUOGHI = [
  ['Roma', 'Piazza del Campidoglio, Roma'],
  ['Ciampino', 'Ciampino'],
  ['Frascati', 'Frascati'],
  ['Rocca di Papa', 'Rocca di Papa'],
  ['Albano', 'Albano Laziale'],
  ['Velletri', 'Velletri'],
  ['Lago Albano', 'Lago Albano'],
  ['Lago di Nemi', 'Lago di Nemi'],
];
const fileLuoghi = CACHE ? path.join(CACHE, 'collialbani-luoghi.json') : null;
let luoghi = fileLuoghi && fs.existsSync(fileLuoghi) ? JSON.parse(fs.readFileSync(fileLuoghi, 'utf8')) : null;
if (!luoghi) {
  luoghi = [];
  for (const [nome, q] of LUOGHI) {
    const res = await fetch(`https://photon.komoot.io/api/?${new URLSearchParams({ q, limit: '1', bbox: '12.3,41.5,13.0,42.0' })}`, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`Photon: risposta ${res.status} per ${q}`);
    const f = (await res.json()).features[0];
    if (!f) throw new Error(`Photon non trova ${q}`);
    const [lon, lat] = f.geometry.coordinates;
    console.log('luogo', nome, '->', f.properties.name, f.properties.osm_value, lat, lon);
    luoghi.push({ nome, lon: r3(lon), lat: r3(lat) });
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (fileLuoghi) fs.writeFileSync(fileLuoghi, JSON.stringify(luoghi));
}

const out = {
  titolo: 'Terremoti localizzati dall’INGV intorno ai Colli Albani (16 aprile 2005 - 30 novembre 2026)',
  fonte: 'INGV, Italian Seismological Instrumental and Parametric Database (ISIDe), servizio FDSN (CC BY 4.0)',
  doi: '10.13127/ISIDe',
  richiesta: url,
  scaricato: quando,
  riquadro: RIQUADRO,
  totale: eventi.length,
  m2: eventi.filter((e) => e.mag >= 2).length,
  m3: eventi.filter((e) => e.mag >= 3).length,
  profonditaMediana: prof[Math.floor(prof.length / 2)],
  piuForte: forte,
  anni,
  luoghi,
  luoghiFonte: '© contributori di OpenStreetMap (ODbL), tramite Photon',
  // [lon, lat, profondità km, magnitudo]
  punti: eventi.map((e) => [r3(e.lon), r3(e.lat), e.prof, e.mag]),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(out.totale, 'eventi; M≥2', out.m2, 'M≥3', out.m3, 'prof. mediana', out.profonditaMediana, 'più forte', JSON.stringify(forte));
console.log(anni.map((a) => `${a.anno}:${a.tutti}/${a.m2}`).join(' '));
