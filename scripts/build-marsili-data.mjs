/**
 * Dati dell'articolo sul Marsili.
 * Uso: node scripts/build-marsili-data.mjs     (CACHE_DIR=<cartella> riusa la risposta già scaricata)
 *
 * Fonte: EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM), servizio REST «depth_profile».
 *
 * Cosa calcoliamo noi: il profilo del fondale lungo una linea che va da ovest, nel Tirreno, attraverso il punto più
 * alto del Marsili in questo modello (39,282 N 14,396 E) fino alla costa della Calabria vicino a Paola. La linea è una
 * scelta nostra. Teniamo un punto ogni tanto e misuriamo le distanze lungo i due tratti.
 */
import fs from 'node:fs';
import path from 'node:path';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/marsili.json', import.meta.url);
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const PUNTI = [
  [13.7, 39.2817],
  [14.396, 39.2817],
  [16.07, 39.36],
];

const km = ([lo1, la1], [lo2, la2]) => {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(la2 - la1) / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(r(lo2 - lo1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

async function tratto(a, b, i) {
  const url = `https://rest.emodnet-bathymetry.eu/depth_profile?geom=${encodeURIComponent(`LINESTRING(${a.join(' ')},${b.join(' ')})`)}`;
  const file = CACHE ? path.join(CACHE, `marsili-tratto${i}.json`) : null;
  let testo;
  if (file && fs.existsSync(file)) testo = fs.readFileSync(file, 'utf8');
  else {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok) throw new Error(`EMODnet: risposta ${res.status}`);
    testo = await res.text();
    if (file) fs.writeFileSync(file, testo);
  }
  const v = JSON.parse(testo);
  const lunga = km(a, b);
  return { url, punti: v.map((z, j) => [(lunga * j) / (v.length - 1), z]), lunga };
}

const uno = await tratto(PUNTI[0], PUNTI[1], 1);
const due = await tratto(PUNTI[1], PUNTI[2], 2);
let tutti = [...uno.punti, ...due.punti.slice(1).map(([d, z]) => [d + uno.lunga, z])];
// Ci fermiamo alla costa: il primo punto a terra, o senza fondale, dopo il vulcano.
const costa = tutti.findIndex(([d, z]) => d > uno.lunga && (z == null || z >= 0));
if (costa > 0) tutti = tutti.slice(0, costa);
if (tutti.some(([, z]) => z == null)) throw new Error('Buchi nel profilo');
const cima = tutti.reduce((m, p) => (p[1] > m[1] && p[0] < uno.lunga + 20 ? p : m), [0, -1e9]);
const piuFondo = tutti.reduce((m, p) => (p[1] < m[1] ? p : m), [0, 0]);

const PASSO = 0.5;
const profilo = [];
let prossimo = 0;
for (const [d, z] of tutti) {
  if (d >= prossimo || d === cima[0]) {
    profilo.push([Math.round(d * 10) / 10, Math.round(z)]);
    prossimo = d + PASSO;
  }
}
const fine = tutti.at(-1);
const out = {
  titolo: 'Profilo del fondale del Tirreno attraverso il Marsili, fino alla costa della Calabria',
  fonte: 'EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM)',
  scaricato: new Date().toISOString().slice(0, 10),
  richieste: [uno.url, due.url],
  punti: PUNTI,
  cimaKm: Math.round(cima[0] * 10) / 10,
  cimaProfondita: Math.round(-cima[1]),
  fondoProfondita: Math.round(-piuFondo[1]),
  lunghezzaKm: Math.round(fine[0]),
  cimaCostaKm: Math.round(fine[0] - cima[0]),
  profilo,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log('cima', out.cimaProfondita, 'm a km', out.cimaKm, 'fondo', out.fondoProfondita, 'lunghezza', out.lunghezzaKm, 'cima-costa', out.cimaCostaKm, 'punti', profilo.length, 'ultimo', JSON.stringify(profilo.at(-1)));
