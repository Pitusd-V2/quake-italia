/**
 * Dati dell'articolo su Friuli e Alpi orientali: quanto si avvicinano la pianura e le montagne (GPS), e dove sono le
 * sorgenti sismogenetiche e i terremoti forti del passato.
 * Uso: node scripts/build-nordest-data.mjs     (CACHE_DIR=<cartella> riusa il file GPS già scaricato)
 *
 * Fonti:
 * - Velocità delle stazioni GPS: Serpelloni e altri (2022), Frontiers in Earth Science 10:907897, file supplementare
 *   «DatasetS2» su FigShare, DOI 10.3389/feart.2022.907897.s004, CC BY 4.0 (lo stesso dell'articolo sull'Appennino).
 * - Sorgenti del DISS 3.3.1 e terremoti del CPTI15 v4.0 (INGV, CC BY 4.0): presi da src/data/learn/faglie-attive.json,
 *   quindi solo i terremoti di magnitudo momento 5,5 o più dal 1600 al 2020.
 * - Costa: Natural Earth, già ritagliata in src/data/learn/irpinia1980.json.
 *
 * Cosa calcoliamo noi: portiamo le velocità «con l'Europa ferma» (polo di rotazione ITRF2014 della placca euroasiatica,
 * Altamimi e altri 2017, controllato su una stazione di Monaco di Baviera); teniamo le stazioni con almeno 6 anni di
 * misure in una striscia larga 100 km attorno a una linea da sud a nord lungo il meridiano 12,9° E, e per ognuna la
 * velocità verso nord. La linea, la sua larghezza e i due tratti di cui facciamo le mediane sono una scelta nostra.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { leggiZip } from './lib/cpti15.mjs';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/nordest.json', import.meta.url);
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });
const leggi = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));

const GPS = { url: 'https://ndownloader.figshare.com/files/35496260', doi: 'https://doi.org/10.3389/feart.2022.907897.s004', md5: '2ab3c69b3774fef7ee5796d0163e97aa', file: 'DatasetS2' };
const LINEA = { lon: 12.9, latSud: 45.3, latNord: 47.1, mezzaLarghezzaKm: 50 };
const ANNI_MIN = 6;
/** I due tratti di cui facciamo la mediana: la pianura a sud e le montagne a nord della fascia del cambiamento. */
const PIANURA = [45.3, 45.95];
const MONTAGNE = [46.6, 47.1];
const RIQUADRO = { minLat: 45.3, maxLat: 46.9, minLon: 11.3, maxLon: 14.2 };

const rad = (d) => (d * Math.PI) / 180;
const kmPerGrado = 111.2;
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
  const [lon, lat, ve, vn, , sn, , , nome, t1, t2] = l.trim().split(/\s+/);
  return { lon: +lon, lat: +lat, ve: +ve, vn: +vn, sn: +sn, nome, t1: +t1, t2: +t2 };
});

const monaco = stazioni.find((s) => s.nome === '0256_GPS');
if (!monaco) throw new Error('Manca la stazione di controllo 0256_GPS');
const em = velocitaEurasia(monaco.lat, monaco.lon);
const residuoMonaco = Math.hypot(monaco.ve - em.est, monaco.vn - em.nord);
if (residuoMonaco > 0.5) throw new Error(`Il polo euroasiatico non torna: Monaco si muove di ${residuoMonaco.toFixed(2)} mm/anno`);

const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
const kmLon = kmPerGrado * Math.cos(rad((LINEA.latSud + LINEA.latNord) / 2));
let corte = 0;
const gps = [];
for (const s of stazioni) {
  const d = (s.lon - LINEA.lon) * kmLon;
  if (s.lat < LINEA.latSud || s.lat > LINEA.latNord || Math.abs(d) > LINEA.mezzaLarghezzaKm) continue;
  if (s.t2 - s.t1 < ANNI_MIN) {
    corte++;
    continue;
  }
  // [latitudine, longitudine, velocità verso nord con l'Europa ferma (mm/anno), incertezza]
  gps.push([r3(s.lat), r3(s.lon), r2(s.vn - velocitaEurasia(s.lat, s.lon).nord), r2(s.sn)]);
}
gps.sort((a, b) => a[0] - b[0]);
const mediana = (xs) => {
  const o = [...xs].sort((p, q) => p - q);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
};
const tratto = ([da, a]) => {
  const v = gps.filter((g) => g[0] >= da && g[0] < a).map((g) => g[2]);
  return { da, a, stazioni: v.length, mediana: r2(mediana(v)) };
};

const faglie = leggi('../src/data/learn/faglie-attive.json');
const tocca = (anello) => anello.some(([lo, la]) => lo >= RIQUADRO.minLon && lo <= RIQUADRO.maxLon && la >= RIQUADRO.minLat && la <= RIQUADRO.maxLat);
const sorgenti = faglie.sorgenti
  .filter((s) => s.livello !== 'dibattute' && s.contorno.some(tocca))
  .map((s) => ({ id: s.id, nome: s.nome, livello: s.livello, tipo: s.tipo, contorno: s.contorno }));
const terremoti = faglie.terremoti
  .filter((q) => q.lat >= RIQUADRO.minLat && q.lat <= RIQUADRO.maxLat && q.lon >= RIQUADRO.minLon && q.lon <= RIQUADRO.maxLon)
  .map((q) => ({ anno: q.anno, mese: q.mese, giorno: q.giorno, area: q.area, mw: q.mw, lat: q.lat, lon: q.lon }));
const coste = leggi('../src/data/learn/irpinia1980.json')
  .coste.map((c) => c.filter(([lo, la]) => lo >= RIQUADRO.minLon - 0.2 && lo <= RIQUADRO.maxLon + 0.2 && la >= RIQUADRO.minLat - 0.2 && la <= RIQUADRO.maxLat))
  .filter((c) => c.length > 1);

const out = {
  titolo: 'Friuli e Alpi orientali: velocità GPS verso nord, sorgenti del DISS 3.3.1 e terremoti CPTI15 di Mw 5,5 o più',
  fonte: 'Serpelloni e altri (2022), CC BY 4.0; DISS Working Group (2025), DISS 3.3.1 e Rovida e altri (2022), CPTI15 v4.0, INGV, CC BY 4.0; coste Natural Earth. Elaborazione di Quake Italia',
  scaricato: new Date().toISOString().slice(0, 10),
  gpsDoi: GPS.doi,
  linea: LINEA,
  anniMinimi: ANNI_MIN,
  riquadro: RIQUADRO,
  residuoMonaco: r2(residuoMonaco),
  stazioni: gps.length,
  stazioniEscluseCorte: corte,
  pianura: tratto(PIANURA),
  montagne: tratto(MONTAGNE),
  gps,
  sorgenti,
  terremoti,
  coste,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log('Monaco', out.residuoMonaco, 'stazioni', out.stazioni, 'escluse', corte, 'pianura', JSON.stringify(out.pianura), 'montagne', JSON.stringify(out.montagne));
console.log(gps.map((g) => `${g[0]}:${g[2]}`).join(' '));
console.log('sorgenti', sorgenti.length, 'terremoti', terremoti.length, 'coste', coste.length, (fs.statSync(OUT).size / 1024).toFixed(0), 'KB');
