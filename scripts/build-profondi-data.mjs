/**
 * Dati della figura sui terremoti profondi: una sezione dallo Ionio al Tirreno, attraverso la Calabria.
 *
 *   node scripts/build-profondi-data.mjs <ne_10m_coastline.geojson>
 *
 * Catalogo INGV (CC BY 4.0): le scosse di magnitudo 2,5 o più dal 2006 al 2025 entro 80 km da una linea scelta da noi.
 * Costa di Natural Earth (pubblico dominio). Scrive src/data/learn/profondi.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ritagliaCoste } from './lib/dbmi-mappa.mjs';

const coste = process.argv[2];
if (!coste || !fs.existsSync(coste)) {
  console.error('Uso: node scripts/build-profondi-data.mjs <ne_10m_coastline.geojson>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'profondi.json');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const A = { lat: 38.3, lon: 17.2 };
const B = { lat: 40.9, lon: 13.2 };
const FASCIA_KM = 80;
const SOGLIA = 2.5;
const [DA, FINO] = [2006, 2025];
const riquadro = { minLat: 37.4, maxLat: 41.4, minLon: 12.4, maxLon: 18.2 };

const url = `https://webservices.ingv.it/fdsnws/event/1/query?starttime=${DA}-01-01&endtime=${FINO}-12-31T23:59:59&minlat=36.5&maxlat=42.5&minlon=11.5&maxlon=19&minmag=${SOGLIA}&format=text`;
const res = await fetch(url, { headers: { 'User-Agent': UA } });
if (!res.ok) throw new Error(`Catalogo INGV: risposta ${res.status}`);
const scosse = (await res.text())
  .split(/\r?\n/)
  .slice(1)
  .filter(Boolean)
  .map((l) => l.split('|'))
  .map((c) => ({ ora: c[1].slice(0, 19), lat: Number(c[2]), lon: Number(c[3]), z: Number(c[4]), tipo: c[9], m: Number(c[10]) }));

// Coordinate in chilometri su un piano: per 450 km di linea l'errore è trascurabile.
const KX = 111.32 * Math.cos((39.6 * Math.PI) / 180);
const km = (p) => ({ x: (p.lon - A.lon) * KX, y: (p.lat - A.lat) * 111.2 });
const b = km(B);
const lunghezza = Math.hypot(b.x, b.y);
const lungo = (p) => (p.x * b.x + p.y * b.y) / lunghezza;
const accanto = (p) => (p.x * b.y - p.y * b.x) / lunghezza;

const fascia = scosse
  .map((s) => ({ ...s, d: lungo(km(s)), f: accanto(km(s)) }))
  .filter((s) => s.d >= 0 && s.d <= lunghezza && Math.abs(s.f) <= FASCIA_KM);
const profonda = fascia.reduce((a, s) => (s.z > a.z ? s : a));

const costa = ritagliaCoste(coste, riquadro, false);
// Dove la linea attraversa la costa: la distanza da A di ogni incrocio.
const incroci = [];
for (const tratto of costa) {
  for (let i = 1; i < tratto.length; i++) {
    const p = km({ lon: tratto[i - 1][0], lat: tratto[i - 1][1] });
    const q = km({ lon: tratto[i][0], lat: tratto[i][1] });
    const [fp, fq] = [accanto(p), accanto(q)];
    if (fp === fq || fp > 0 === fq > 0) continue;
    const t = fp / (fp - fq);
    const d = lungo({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
    if (d >= 0 && d <= lunghezza) incroci.push(Math.round(d));
  }
}
incroci.sort((x, y) => x - y);

const json = {
  titolo: 'Le scosse sotto la Calabria e il Tirreno, viste in sezione',
  fonte: 'Catalogo dei terremoti INGV, CC BY 4.0; costa di Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  url,
  da: DA,
  fino: FINO,
  soglia: SOGLIA,
  A,
  B,
  lunghezzaKm: Math.round(lunghezza),
  fasciaKm: FASCIA_KM,
  terra: incroci,
  totale: fascia.length,
  oltre100: fascia.filter((s) => s.z > 100).length,
  oltre300: fascia.filter((s) => s.z > 300).length,
  piuProfonda: { km: Math.round(profonda.z), magnitudo: profonda.m, tipo: profonda.tipo, ora: profonda.ora },
  punti: fascia.map((s) => [Math.round(s.d), Math.round(s.z), s.m]),
  riquadro,
  coste: costa,
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log('nella fascia', json.totale, 'oltre 100 km', json.oltre100, 'oltre 300 km', json.oltre300);
console.log('più profonda', JSON.stringify(json.piuProfonda), 'incroci con la costa', incroci.join(' '), 'file KB', Math.round(fs.statSync(OUT).size / 1024));
