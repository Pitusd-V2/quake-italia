/**
 * Dati della figura «Sotto una pianura piatta» (articolo «Le faglie nascoste sotto la Pianura Padana»).
 * Uso: node scripts/build-padana-data.mjs
 *
 * Fonti:
 * - Sorgenti sismogenetiche composite: DISS Working Group (2025), Database of Individual Seismogenic Sources (DISS),
 *   versione 3.3.1, INGV, https://doi.org/10.13127/diss3.3.1, licenza CC BY 4.0, servizio WFS. Di ogni sorgente si usano
 *   il rettangolo del piano di faglia proiettato in superficie (strato csspln331), il suo bordo più alto (csstop331), la
 *   profondità minima e massima, la pendenza, il verso del movimento (rake) e la magnitudo massima stimata.
 * - Terremoti: catalogo INGV (servizio web FDSN), licenza CC BY 4.0.
 *
 * Cosa facciamo noi:
 * - tagliamo la pianura lungo un meridiano (da sud a nord, per Finale Emilia) e, per ogni sorgente attraversata,
 *   ricaviamo la traccia del piano in profondità: il bordo alto alla profondità minima, il bordo basso alla massima;
 *   controlliamo che la pendenza che ne risulta sia quella dichiarata dal DISS;
 * - mettiamo sullo stesso taglio le scosse del 2012 entro 15 km dal meridiano;
 * - per la mappa teniamo le sorgenti che toccano il riquadro.
 */
import fs from 'node:fs';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/padana.json', import.meta.url);

/** Il taglio: un meridiano dal margine dell'Appennino a nord del Po. */
const TAGLIO = { lon: 11.2, latSud: 44.35, latNord: 45.25 };
const MEZZA_LARGHEZZA_KM = 15;
const MAG_MIN = 2.5;
const PERIODO = ['2012-05-01', '2012-12-31'];
/** Il riquadro della mappa che mostra dove passa il taglio. */
const MAPPA = { minLon: 9.9, maxLon: 12.4, minLat: 44.2, maxLat: 45.4 };

/** Centri abitati per orientarsi (coordinate dei centri). */
const LUOGHI = [
  { nome: 'Bologna', lat: 44.494, lon: 11.343 },
  { nome: 'Modena', lat: 44.647, lon: 10.925 },
  { nome: 'Ferrara', lat: 44.838, lon: 11.62 },
  { nome: 'Mirandola', lat: 44.887, lon: 11.066 },
  { nome: 'Finale Emilia', lat: 44.833, lon: 11.294 },
  { nome: 'Mantova', lat: 45.156, lon: 10.791 },
  { nome: 'Parma', lat: 44.801, lon: 10.328 },
];

const KM_PER_GRADO = 111.2;
const kmNord = (lat) => (lat - TAGLIO.latSud) * KM_PER_GRADO;
const kmEst = (lon, lat) => (lon - TAGLIO.lon) * KM_PER_GRADO * Math.cos((lat * Math.PI) / 180);

const r1 = (x) => Math.round(x * 10) / 10;
const r3 = (x) => Math.round(x * 1000) / 1000;

async function prendi(url, nome) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${nome}: risposta ${res.status}`);
  return res.text();
}

const wfs = (strato) =>
  `https://services.seismofaults.eu/DISS331/ows?${new URLSearchParams({
    service: 'WFS',
    version: '2.0.0',
    request: 'GetFeature',
    typeName: `DISS331:${strato}`,
    outputFormat: 'application/json',
  })}`;

/* ---------- Sorgenti DISS ---------- */

const piani = JSON.parse(await prendi(wfs('csspln331'), 'DISS, piani')).features;
const tetti = JSON.parse(await prendi(wfs('csstop331'), 'DISS, bordi alti')).features;
const tettoDi = new Map(tetti.map((f) => [f.properties.idsource, f.geometry.coordinates]));

const anelliDi = (g) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0]));
const lineeDi = (c) => (Array.isArray(c[0][0]) ? c : [c]);

/** Le latitudini in cui una spezzata attraversa il meridiano del taglio. */
function incroci(linea) {
  const out = [];
  for (let i = 1; i < linea.length; i++) {
    const [x1, y1] = linea[i - 1];
    const [x2, y2] = linea[i];
    if ((x1 - TAGLIO.lon) * (x2 - TAGLIO.lon) > 0 || x1 === x2) continue;
    out.push(y1 + ((TAGLIO.lon - x1) / (x2 - x1)) * (y2 - y1));
  }
  return out;
}

/** Semplifica una spezzata: toglie i punti a meno di `passo` gradi dal precedente (il disegno è piccolo). */
function semplifica(linea, passo = 0.012) {
  const out = [linea[0]];
  for (const p of linea.slice(1, -1)) {
    const q = out[out.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= passo) out.push(p);
  }
  out.push(linea[linea.length - 1]);
  return out.map(([lo, la]) => [r3(lo), r3(la)]);
}

/** Il verso del movimento, dal rake medio: inverso, normale o trascorrente. */
function tipo(p) {
  const rake = (((p.rakemin + p.rakemax) / 2 + 540) % 360) - 180;
  if (rake >= 45 && rake <= 135) return 'inversa';
  if (rake <= -45 && rake >= -135) return 'normale';
  return 'trascorrente';
}

const nelRiquadro = ([lo, la]) => lo >= MAPPA.minLon && lo <= MAPPA.maxLon && la >= MAPPA.minLat && la <= MAPPA.maxLat;

const sorgenti = [];
const sezione = [];
for (const f of piani) {
  const p = f.properties;
  const anelli = anelliDi(f.geometry);
  const tetto = tettoDi.get(p.idsource);
  if (!tetto) throw new Error(`${p.idsource}: manca il bordo alto`);
  if (anelli.some((a) => a.some(nelRiquadro))) {
    sorgenti.push({
      id: p.idsource,
      nome: p.sourcename,
      tipo: tipo(p),
      profonditaKm: [p.mindepth, p.maxdepth],
      pendenzaGradi: [p.dipmin, p.dipmax],
      magnitudoMax: p.maxmag,
      contorno: anelli.map((a) => semplifica(a)),
      bordoAlto: lineeDi(tetto).map((l) => semplifica(l)),
    });
  }

  // La traccia sul taglio: il piano attraversa il meridiano tra due latitudini; una sta sul bordo alto.
  const bordi = anelli.flatMap(incroci);
  const alti = lineeDi(tetto).flatMap(incroci);
  if (bordi.length < 2 || alti.length === 0) continue;
  const yAlto = alti[0];
  const yBasso = bordi.reduce((far, y) => (Math.abs(y - yAlto) > Math.abs(far - yAlto) ? y : far), yAlto);
  if (yAlto < TAGLIO.latSud || yAlto > TAGLIO.latNord) continue;
  const larghezza = Math.abs(yBasso - yAlto) * KM_PER_GRADO;
  const pendenza = (Math.atan2(p.maxdepth - p.mindepth, larghezza) * 180) / Math.PI;
  // Il taglio non è sempre perpendicolare alla faglia: la pendenza apparente può solo essere un po' più dolce.
  if (pendenza > p.dipmax + 3 || pendenza < p.dipmin - 12) {
    throw new Error(`${p.idsource}: pendenza sul taglio ${pendenza.toFixed(0)}°, dichiarata ${p.dipmin}-${p.dipmax}°`);
  }
  sezione.push({
    id: p.idsource,
    nome: p.sourcename,
    tipo: tipo(p),
    /** [km da sud lungo il taglio, profondità in km]: prima il bordo alto, poi il basso. */
    alto: [r1(kmNord(yAlto)), p.mindepth],
    basso: [r1(kmNord(yBasso)), p.maxdepth],
    pendenzaSulTaglio: Math.round(pendenza),
    pendenzaGradi: [p.dipmin, p.dipmax],
    magnitudoMax: p.maxmag,
  });
}
sezione.sort((a, b) => a.alto[0] - b.alto[0]);
if (!['ITCS051', 'ITCS103'].every((id) => sezione.some((s) => s.id === id))) {
  throw new Error('Sul taglio mancano le sorgenti attese: controllare il meridiano o una nuova versione del DISS');
}

/* ---------- Terremoti INGV ---------- */

const richiestaIngv = `https://webservices.ingv.it/fdsnws/event/1/query?${new URLSearchParams({
  format: 'text',
  orderby: 'time-asc',
  limit: '20000',
  starttime: PERIODO[0],
  endtime: '2013-01-01',
  minmag: String(MAG_MIN),
  minlat: String(TAGLIO.latSud),
  maxlat: String(TAGLIO.latNord),
  minlon: '10.9',
  maxlon: '11.5',
})}`;
const eventi = (await prendi(richiestaIngv, 'INGV'))
  .trim()
  .split('\n')
  .slice(1)
  .map((r) => r.split('|'))
  .map((c) => ({ tempo: c[1], lat: +c[2], lon: +c[3], prof: +c[4], tipoMag: c[9], mag: +c[10] }))
  .filter((e) => Number.isFinite(e.mag) && Number.isFinite(e.prof));
if (eventi.length >= 20000) throw new Error('Il catalogo INGV ha restituito il massimo di righe: dividere la richiesta');
const vicini = eventi.filter((e) => Math.abs(kmEst(e.lon, e.lat)) <= MEZZA_LARGHEZZA_KM);
const principali = vicini
  .filter((e) => e.mag >= 5.5)
  .map((e) => ({
    tempo: e.tempo.slice(0, 19),
    km: r1(kmNord(e.lat)),
    profonditaKm: e.prof,
    mag: e.mag,
    tipoMag: e.tipoMag,
    daTaglioKm: r1(kmEst(e.lon, e.lat)),
    lat: r3(e.lat),
    lon: r3(e.lon),
  }));
if (principali.length !== 2) throw new Error(`Attese le due scosse principali del 20 e 29 maggio, trovate ${principali.length}`);
const terremoti = vicini.map((e) => [r1(kmNord(e.lat)), r1(e.prof), r1(e.mag)]);
const profondita = terremoti.map((t) => t[1]).sort((p, q) => p - q);
const quantile = (q) => profondita[Math.min(profondita.length - 1, Math.floor(q * profondita.length))];

const out = {
  titolo: 'Sorgenti sismiche sepolte sotto la Pianura Padana e scosse del 2012 lungo un taglio da sud a nord',
  fonte:
    'Sorgenti sismogenetiche composite: DISS Working Group (2025), DISS 3.3.1, INGV (CC BY 4.0); terremoti: INGV, servizio web FDSN (CC BY 4.0) — elaborazione di Quake Italia',
  scaricato: new Date().toISOString().slice(0, 10),
  richieste: [wfs('csspln331'), richiestaIngv, wfs('csstop331')],
  dissDoi: 'https://doi.org/10.13127/diss3.3.1',
  taglio: { ...TAGLIO, lunghezzaKm: Math.round(kmNord(TAGLIO.latNord)), mezzaLarghezzaKm: MEZZA_LARGHEZZA_KM },
  criteri: { magnitudoMinima: MAG_MIN, periodoTerremoti: PERIODO },
  statistiche: {
    terremoti: terremoti.length,
    profonditaMedianaKm: quantile(0.5),
    profondita90Km: quantile(0.9),
  },
  luoghi: LUOGHI.map((l) => ({ ...l, km: r1(kmNord(l.lat)), daTaglioKm: r1(kmEst(l.lon, l.lat)) })),
  riquadro: MAPPA,
  principali,
  sezione,
  sorgenti,
  /** [km da sud lungo il taglio, profondità (km), magnitudo] */
  terremoti,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`Taglio di ${out.taglio.lunghezzaKm} km a ${TAGLIO.lon}° E; scosse entro ${MEZZA_LARGHEZZA_KM} km: ${terremoti.length} su ${eventi.length}`);
console.log(`Profondità: mediana ${out.statistiche.profonditaMedianaKm} km, 90% entro ${out.statistiche.profondita90Km} km`);
console.log('Principali:', JSON.stringify(principali));
for (const s of sezione) console.log(`${s.id} ${s.nome} (${s.tipo}): da km ${s.alto[0]} a ${s.alto[1]} km, a km ${s.basso[0]} a ${s.basso[1]} km (${s.pendenzaSulTaglio}°, DISS ${s.pendenzaGradi.join('-')}°, M max ${s.magnitudoMax})`);
console.log(`Sorgenti sulla mappa: ${sorgenti.length}`);
