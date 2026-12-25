/**
 * Dati dell'articolo sullo Stretto di Messina e la Sicilia orientale: come si muovono le due sponde (GPS), e dove sono
 * le sorgenti sismogenetiche e i terremoti forti del passato.
 * Uso: node scripts/build-stretto-data.mjs percorso/ne_10m_coastline.geojson
 *      (CACHE_DIR=<cartella> riusa il file GPS già scaricato)
 *
 * Fonti:
 * - Velocità delle stazioni GPS: Serpelloni e altri (2022), Frontiers in Earth Science 10:907897, file supplementare
 *   «DatasetS2» su FigShare, DOI 10.3389/feart.2022.907897.s004, CC BY 4.0.
 * - Sorgenti del DISS 3.3.1 e terremoti del CPTI15 v4.0 (INGV, CC BY 4.0): presi da src/data/learn/faglie-attive.json,
 *   quindi solo i terremoti di magnitudo momento 5,5 o più dal 1600 al 2020.
 * - Costa: Natural Earth 1:10 milioni (pubblico dominio), ritagliata.
 *
 * Cosa calcoliamo noi: portiamo le velocità «con l'Europa ferma» (polo di rotazione ITRF2014 della placca euroasiatica,
 * Altamimi e altri 2017, controllato su una stazione di Monaco di Baviera); teniamo le stazioni con almeno 6 anni di
 * misure; per le due sponde dello Stretto facciamo la mediana delle stazioni in due riquadri e la loro differenza. I
 * riquadri sono una scelta nostra. Sulla mappa disegniamo una stazione sola per ogni quadratino, quella con più anni.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { leggiZip } from './lib/cpti15.mjs';

const fileCoste = process.argv[2];
if (!fileCoste || !fs.existsSync(fileCoste)) {
  console.error('Uso: node scripts/build-stretto-data.mjs <ne_10m_coastline.geojson>');
  process.exit(2);
}
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/stretto.json', import.meta.url);
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const GPS = { url: 'https://ndownloader.figshare.com/files/35496260', doi: 'https://doi.org/10.3389/feart.2022.907897.s004', md5: '2ab3c69b3774fef7ee5796d0163e97aa', file: 'DatasetS2' };
const ANNI_MIN = 6;
const RIQUADRO = { minLat: 36.65, maxLat: 38.85, minLon: 14.2, maxLon: 16.7 };
/** Le due sponde di cui facciamo la mediana. */
const SICILIA = { minLat: 37.95, maxLat: 38.3, minLon: 15.1, maxLon: 15.62 };
const CALABRIA = { minLat: 37.9, maxLat: 38.35, minLon: 15.64, maxLon: 16.15 };
const CELLA = 0.17;

const rad = (d) => (d * Math.PI) / 180;
const MAS = Math.PI / 180 / 3600 / 1000;
const POLO_EURASIA = [-0.085 * MAS, -0.531 * MAS, 0.77 * MAS];
function velocitaEurasia(lat, lon) {
  const la = rad(lat);
  const lo = rad(lon);
  const r = [6371e3 * Math.cos(la) * Math.cos(lo), 6371e3 * Math.cos(la) * Math.sin(lo), 6371e3 * Math.sin(la)];
  const [wx, wy, wz] = POLO_EURASIA;
  const v = [wy * r[2] - wz * r[1], wz * r[0] - wx * r[2], wx * r[1] - wy * r[0]];
  const est = -Math.sin(lo) * v[0] + Math.cos(lo) * v[1];
  const nord = -Math.sin(la) * Math.cos(lo) * v[0] - Math.sin(la) * Math.sin(lo) * v[1] + Math.cos(la) * v[2];
  return { est: est * 1000, nord: nord * 1000 };
}

const fileZip = CACHE ? path.join(CACHE, 'serpelloni.zip') : null;
let zip;
if (fileZip && fs.existsSync(fileZip)) zip = fs.readFileSync(fileZip);
else {
  const res = await fetch(GPS.url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`FigShare: risposta ${res.status}`);
  zip = Buffer.from(await res.arrayBuffer());
  if (fileZip) fs.writeFileSync(fileZip, zip);
}
const md5 = crypto.createHash('md5').update(zip).digest('hex');
if (md5 !== GPS.md5) throw new Error(`Il file di FigShare è cambiato (md5 ${md5}): ricontrollare formato e licenza`);
const righe = leggiZip(zip)[GPS.file].split(/\r?\n/).filter((l) => l.trim());
if (righe[0].trim().split(/\s+/).join(' ') !== '* lon lat Ve Vn Se Sn Vu Su site t1 t2') throw new Error(`Colonne inattese: ${righe[0]}`);
const stazioni = righe.slice(1).map((l) => {
  const [lon, lat, ve, vn, , , , , nome, t1, t2] = l.trim().split(/\s+/);
  return { lon: +lon, lat: +lat, ve: +ve, vn: +vn, nome, anni: +t2 - +t1 };
});

const monaco = stazioni.find((s) => s.nome === '0256_GPS');
if (!monaco) throw new Error('Manca la stazione di controllo 0256_GPS');
const em = velocitaEurasia(monaco.lat, monaco.lon);
if (Math.hypot(monaco.ve - em.est, monaco.vn - em.nord) > 0.5) throw new Error('Il polo euroasiatico non torna');

const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
const dentro = (s, q) => s.lat >= q.minLat && s.lat <= q.maxLat && s.lon >= q.minLon && s.lon <= q.maxLon;
const buone = stazioni
  .filter((s) => dentro(s, RIQUADRO) && s.anni >= ANNI_MIN)
  .map((s) => {
    const e = velocitaEurasia(s.lat, s.lon);
    return { ...s, est: s.ve - e.est, nord: s.vn - e.nord };
  });

const mediana = (xs) => {
  const o = [...xs].sort((p, q) => p - q);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
};
const sponda = (q) => {
  const v = buone.filter((s) => dentro(s, q));
  return { riquadro: q, stazioni: v.length, est: r2(mediana(v.map((s) => s.est))), nord: r2(mediana(v.map((s) => s.nord))) };
};
const sicilia = sponda(SICILIA);
const calabria = sponda(CALABRIA);
const dEst = calabria.est - sicilia.est;
const dNord = calabria.nord - sicilia.nord;

const celle = new Map();
for (const s of [...buone].sort((a, b) => b.anni - a.anni)) {
  const k = `${Math.floor(s.lat / CELLA)}|${Math.floor(s.lon / CELLA)}`;
  if (!celle.has(k)) celle.set(k, s);
}
// [latitudine, longitudine, velocità verso est, velocità verso nord] in mm/anno, con l'Europa ferma
const gps = [...celle.values()].map((s) => [r3(s.lat), r3(s.lon), r2(s.est), r2(s.nord)]).sort((a, b) => a[0] - b[0]);

const faglie = JSON.parse(fs.readFileSync(new URL('../src/data/learn/faglie-attive.json', import.meta.url), 'utf8'));
const tocca = (anello) => anello.some(([lo, la]) => dentro({ lat: la, lon: lo }, RIQUADRO));
const sorgenti = faglie.sorgenti
  .filter((s) => s.livello !== 'dibattute' && s.contorno.some(tocca))
  .map((s) => ({ id: s.id, nome: s.nome, livello: s.livello, tipo: s.tipo, contorno: s.contorno }));
const terremoti = faglie.terremoti
  .filter((q) => dentro(q, RIQUADRO))
  .map((q) => ({ anno: q.anno, mese: q.mese, giorno: q.giorno, area: q.area, mw: q.mw, lat: q.lat, lon: q.lon }));

const coste = [];
const m = 0.15;
const vicino = ([lo, la]) => lo >= RIQUADRO.minLon - m && lo <= RIQUADRO.maxLon + m && la >= RIQUADRO.minLat - m && la <= RIQUADRO.maxLat + m;
for (const f of JSON.parse(fs.readFileSync(fileCoste, 'utf8')).features) {
  const linee = f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const linea of linee) {
    let tratto = [];
    for (const p of linea) {
      if (vicino(p)) tratto.push([r3(p[0]), r3(p[1])]);
      else {
        if (tratto.length > 1) coste.push(tratto);
        tratto = [];
      }
    }
    if (tratto.length > 1) coste.push(tratto);
  }
}
if (!coste.length) throw new Error('Nessun tratto di costa nel riquadro');

const out = {
  titolo: 'Stretto di Messina e Sicilia orientale: velocità GPS, sorgenti del DISS 3.3.1 e terremoti CPTI15 di Mw 5,5 o più',
  fonte: 'Serpelloni e altri (2022), CC BY 4.0; DISS Working Group (2025), DISS 3.3.1 e Rovida e altri (2022), CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth. Elaborazione di Quake Italia',
  scaricato: new Date().toISOString().slice(0, 10),
  gpsDoi: GPS.doi,
  anniMinimi: ANNI_MIN,
  riquadro: RIQUADRO,
  stazioni: buone.length,
  disegnate: gps.length,
  sicilia,
  calabria,
  /** Come si muove la sponda calabrese rispetto a quella siciliana. */
  differenza: { est: r2(dEst), nord: r2(dNord), totale: r2(Math.hypot(dEst, dNord)) },
  gps,
  sorgenti,
  terremoti,
  coste,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log('stazioni', out.stazioni, 'disegnate', out.disegnate, 'Sicilia', JSON.stringify(sicilia), 'Calabria', JSON.stringify(calabria), 'diff', JSON.stringify(out.differenza));
console.log(buone.filter((s) => dentro(s, SICILIA)).map((s) => `S ${s.nome} ${r2(s.est)},${r2(s.nord)}`).join('; '));
console.log(buone.filter((s) => dentro(s, CALABRIA)).map((s) => `C ${s.nome} ${r2(s.est)},${r2(s.nord)}`).join('; '));
console.log('sorgenti', sorgenti.map((s) => `${s.tipo}:${s.nome}`).join('; '));
console.log('terremoti', terremoti.map((q) => `${q.anno} ${q.mw}`).join('; '), 'coste', coste.length, (fs.statSync(OUT).size / 1024).toFixed(0), 'KB');
