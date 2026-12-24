/**
 * Dati dell'articolo sulle onde di Stromboli del 30 dicembre 2002.
 * Uso: node scripts/build-stromboli-data.mjs     (CACHE_DIR=<cartella> riusa le risposte già scaricate)
 *
 * Fonti:
 *  - INGV, Italian Tsunami Effects Database (ITED), servizio WFS (CC BY 4.0): i punti osservati e l'altezza
 *    raggiunta dall'acqua (run-up, metri sul livello del mare);
 *  - OpenStreetMap (© contributori di OpenStreetMap, licenza ODbL), tramite Overpass: la costa dell'isola, il
 *    contorno della Sciara del Fuoco e la posizione delle località.
 *
 * Cosa facciamo noi: nessun calcolo sulle altezze, che sono quelle del database. Per disegnare la mappa mettiamo ogni
 * località sul punto della costa più vicino alla sua posizione in OpenStreetMap: le coordinate di ITED sono
 * arrotondate e alcune cadrebbero in mare o nell'interno.
 */
import fs from 'node:fs';
import path from 'node:path';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/stromboli.json', import.meta.url);
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const ITED = `https://services.tsunamidata.org/ITED-EMTC/ows?${new URLSearchParams({
  service: 'WFS',
  version: '2.0.0',
  request: 'GetFeature',
  typeNames: 'ITED-EMTC:ited_v1',
  outputFormat: 'application/json',
  CQL_FILTER: 'emtc_year=2002 AND emtc_month=12 AND emtc_day=30',
})}`;

const OVERPASS = 'https://overpass-api.de/api/interpreter';
const ISOLA = '38.75,15.15,38.84,15.28';
const DOMANDA = `[out:json][timeout:60];(way["natural"="coastline"](${ISOLA});relation["name"="Sciara del Fuoco"](${ISOLA});nwr["name"~"^(Spiaggia Lunga|Ficogrande|Piscità|Scari|La Petrazza|Punta Lena|Ginostra)$"](${ISOLA}););out geom;`;

async function scarica(nome, url, opzioni) {
  const file = CACHE ? path.join(CACHE, nome) : null;
  if (file && fs.existsSync(file)) return { json: JSON.parse(fs.readFileSync(file, 'utf8')), quando: fs.statSync(file).mtime };
  for (let prova = 1; ; prova++) {
    const res = await fetch(url, { ...opzioni, headers: { 'User-Agent': UA, ...opzioni?.headers } });
    if (res.ok) {
      const testo = await res.text();
      const json = JSON.parse(testo);
      if (file) fs.writeFileSync(file, testo);
      return { json, quando: new Date() };
    }
    if (prova === 5) throw new Error(`${nome}: risposta ${res.status}`);
    await new Promise((r) => setTimeout(r, 10_000));
  }
}

const ited = await scarica('stromboli-ited.json', ITED);
const osm = await scarica('stromboli-osm.json', OVERPASS, {
  method: 'POST',
  body: new URLSearchParams({ data: DOMANDA }),
});

const r5 = (v) => Math.round(v * 1e5) / 1e5;
const coppia = (p) => [r5(p.lon), r5(p.lat)];
const uguali = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Unisce i pezzi di una linea che si toccano agli estremi. */
function unisci(pezzi) {
  const resto = pezzi.map((p) => [...p]);
  const anelli = [];
  while (resto.length) {
    let linea = resto.shift();
    for (let i = 0; i < resto.length && !uguali(linea[0], linea.at(-1)); ) {
      const p = resto[i];
      if (uguali(linea.at(-1), p[0])) linea = linea.concat(p.slice(1));
      else if (uguali(linea.at(-1), p.at(-1))) linea = linea.concat(p.slice(0, -1).reverse());
      else {
        i++;
        continue;
      }
      resto.splice(i, 1);
      i = 0;
    }
    anelli.push(linea);
  }
  return anelli.sort((a, b) => b.length - a.length);
}

const costa = unisci(osm.json.elements.filter((e) => e.tags?.natural === 'coastline').map((e) => e.geometry.map(coppia)));
if (!uguali(costa[0][0], costa[0].at(-1))) throw new Error('La costa dell’isola non si chiude');
const sciaraRel = osm.json.elements.find((e) => e.type === 'relation' && e.tags?.name === 'Sciara del Fuoco');
const sciara = unisci(sciaraRel.members.filter((m) => m.role === 'outer').map((m) => m.geometry.map(coppia)))[0];

const km = ([lo1, la1], [lo2, la2]) => Math.hypot((lo2 - lo1) * 111.2 * Math.cos((la1 * Math.PI) / 180), (la2 - la1) * 111.2);
const vicino = (punti, p) => punti.reduce((m, q) => (km(p, q) < km(p, m) ? q : m));
const centro = (e) =>
  e.lon != null
    ? [e.lon, e.lat]
    : (e.geometry ?? []).reduce((s, p, _, a) => [s[0] + p.lon / a.length, s[1] + p.lat / a.length], [0, 0]);

/** Nome di ITED -> [nome mostrato, nome in OpenStreetMap]. */
const LUOGHI = {
  'Stromboli-Spiaggia Longa': ['Spiaggia Longa', 'Spiaggia Lunga'],
  'Stromboli-Piscità': ['Piscità', 'Piscità'],
  'Stromboli-Ficogrande': ['Ficogrande', 'Ficogrande'],
  'Stromboli-Punta Lena': ['Punta Lena', 'Punta Lena'],
  'Stromboli-Scari': ['Scari', 'Scari'],
  'Stromboli-La Petrazza': ['La Petrazza', 'La Petrazza'],
  'Stromboli-Ginostra': ['Ginostra', 'Ginostra'],
};

const punti = ited.json.features
  .map((f) => f.properties)
  .map((p) => {
    const voce = LUOGHI[p.op_place];
    let pos = null;
    if (voce) {
      const itedPos = [p.op_lon, p.op_lat];
      const trovati = osm.json.elements.filter((e) => e.tags?.name === voce[1]).map(centro);
      if (!trovati.length) throw new Error(`OpenStreetMap non ha ${voce[1]}`);
      pos = vicino(costa[0], vicino(trovati, itedPos));
    }
    return {
      nome: voce ? voce[0] : p.op_place.replace('-San Pietro', ', San Pietro'),
      isola: Boolean(voce),
      runup: p.ited_runup,
      allagati: p.ited_inundation_mt,
      pos,
      scheda: p.url,
    };
  })
  .sort((a, b) => (b.runup ?? -1) - (a.runup ?? -1));
if (punti.length !== 10) throw new Error(`Attesi 10 punti, trovati ${punti.length}`);

const out = {
  titolo: 'Onde del 30 dicembre 2002: punti osservati e altezza raggiunta dall’acqua',
  fonte: 'INGV, Italian Tsunami Effects Database (ITED) (CC BY 4.0)',
  doi: '10.13127/tsunami/ited.1.0',
  richiesta: ITED,
  scaricato: ited.quando.toISOString().slice(0, 10),
  luoghiFonte: '© contributori di OpenStreetMap (ODbL), tramite Overpass',
  punti,
  cratere: [15.21085, 38.79303],
  costa: costa.filter((a) => a.length > 20),
  sciara,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(punti.map((p) => `${p.nome}: ${p.runup} ${p.pos ?? ''}`).join('\n'));
console.log('anelli di costa', out.costa.map((a) => a.length), 'sciara', sciara.length);
