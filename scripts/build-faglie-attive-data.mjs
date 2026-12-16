/**
 * Dati della figura «Le sorgenti del DISS e i terremoti forti del passato» (articolo «Le faglie attive d’Italia»).
 * Uso: node scripts/build-faglie-attive-data.mjs percorso/CPTI15_v4.0.xlsx
 *
 * Fonti:
 * - Sorgenti sismogenetiche: DISS Working Group (2025), Database of Individual Seismogenic Sources (DISS), versione
 *   3.3.1, INGV, https://doi.org/10.13127/diss3.3.1, licenza CC BY 4.0, servizio WFS. Tre strati:
 *   composite (csspln331: il piano di faglia proiettato in superficie), individuali (iss331: il rettangolo della
 *   rottura) e dibattute (dss331: sorgenti proposte in letteratura ma non accettate dal DISS, solo il contorno).
 * - Terremoti storici: il Catalogo Parametrico dei Terremoti Italiani CPTI15 v4.0 (Rovida e altri 2022, INGV, CC BY 4.0),
 *   file Excel ufficiale da https://emidius.mi.ingv.it/CPTI15-DBMI15/data/CPTI15_v4.0.xlsx.
 *
 * Cosa facciamo noi (è un'analisi nostra, non un risultato di uno studio):
 * - teniamo le sorgenti che toccano il riquadro dell'Italia e semplifichiamo i contorni per il disegno;
 * - teniamo i terremoti di magnitudo momento (MwDef) 5,5 o più dal 1600 al 2020 con epicentro nel riquadro;
 * - per ognuno misuriamo la distanza dell'epicentro dal contorno della sorgente DISS più vicina (0 se cade dentro);
 *   la distanza è in km su una proiezione piana locale, quindi approssimata ma buona su poche centinaia di km.
 * Gli epicentri dei terremoti storici hanno incertezze di decine di km e molte sorgenti del DISS sono state disegnate
 * proprio a partire da questi terremoti: la coincidenza non è una prova indipendente. Il testo lo dice.
 */
import fs from 'node:fs';
import { leggiCPTI15 } from './lib/cpti15.mjs';

const SRC = process.argv[2];
if (!SRC) throw new Error('Uso: node scripts/build-faglie-attive-data.mjs percorso/CPTI15_v4.0.xlsx');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/faglie-attive.json', import.meta.url);

const RIQUADRO = { minLat: 36.3, maxLat: 47.2, minLon: 6.5, maxLon: 19 }; // come la mappa di «Le faglie»
const SOGLIA_MW = 5.5;
const ANNI = [1600, 2020];
const PASSO_SEMPLIFICA = 0.03; // gradi (circa 3 km): il disegno è piccolo
const SOGLIE_KM = [10, 25];

const r2 = (x) => Math.round(x * 100) / 100;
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

const anelliDi = (g) => (g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map((p) => p[0]));
const nelRiquadro = ([lo, la]) => lo >= RIQUADRO.minLon && lo <= RIQUADRO.maxLon && la >= RIQUADRO.minLat && la <= RIQUADRO.maxLat;

function semplifica(anello) {
  const out = [anello[0]];
  for (const p of anello.slice(1, -1)) {
    const q = out[out.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= PASSO_SEMPLIFICA) out.push(p);
  }
  out.push(anello[anello.length - 1]);
  return out.map(([lo, la]) => [r3(lo), r3(la)]);
}

/** Il verso del movimento, dal rake: inverso, normale o trascorrente (le stesse soglie dello script della Padana). */
function tipoDaRake(rake) {
  const r = ((rake + 540) % 360) - 180;
  if (r >= 45 && r <= 135) return 'inversa';
  if (r <= -45 && r >= -135) return 'normale';
  return 'trascorrente';
}

/* ---------- Sorgenti DISS ---------- */

const richieste = { composite: wfs('csspln331'), individuali: wfs('iss331'), dibattute: wfs('dss331') };
const grezze = {};
for (const [livello, url] of Object.entries(richieste)) grezze[livello] = JSON.parse(await prendi(url, `DISS ${livello}`)).features;

const sorgenti = [];
for (const [livello, features] of Object.entries(grezze)) {
  for (const f of features) {
    const p = f.properties;
    const anelli = anelliDi(f.geometry);
    if (!anelli.some((a) => a.some(nelRiquadro))) continue;
    const rake = livello === 'composite' ? (p.rakemin + p.rakemax) / 2 : livello === 'individuali' ? p.rake : null;
    sorgenti.push({
      id: p.idsource,
      nome: p.sourcename,
      livello,
      tipo: rake == null ? null : tipoDaRake(rake),
      magnitudoMax: p.maxmag ?? null,
      anelliCompleti: anelli,
      contorno: anelli.map(semplifica),
    });
  }
}
const conta = (livello) => sorgenti.filter((s) => s.livello === livello).length;
for (const livello of Object.keys(richieste)) {
  if (conta(livello) < 10) throw new Error(`Troppo poche sorgenti «${livello}» nel riquadro: ${conta(livello)}`);
}

/* ---------- Distanza dal contorno più vicino ---------- */

/** Distanza in km di un punto da un anello (0 se dentro), su una proiezione piana attorno al punto. */
function distanzaKm(lat, lon, anello) {
  const kx = 111.2 * Math.cos((lat * Math.PI) / 180);
  const ky = 111.2;
  const P = anello.map(([lo, la]) => [(lo - lon) * kx, (la - lat) * ky]);
  let dentro = false;
  let minimo = Infinity;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [x1, y1] = P[j];
    const [x2, y2] = P[i];
    if (y1 > 0 !== y2 > 0 && (x2 - x1) * (0 - y1) / (y2 - y1) + x1 > 0) dentro = !dentro;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / l2));
    minimo = Math.min(minimo, Math.hypot(x1 + t * dx, y1 + t * dy));
  }
  return dentro ? 0 : minimo;
}

function piuVicina(lat, lon, filtro = () => true) {
  let migliore = { km: Infinity, id: null, nome: null, livello: null };
  for (const s of sorgenti) {
    if (!filtro(s)) continue;
    for (const a of s.anelliCompleti) {
      const km = distanzaKm(lat, lon, a);
      if (km < migliore.km) migliore = { km, id: s.id, nome: s.nome, livello: s.livello };
    }
  }
  return migliore;
}

/* ---------- Terremoti CPTI15 ---------- */

const { righe, col } = leggiCPTI15(SRC);
const tutti = righe.slice(1).filter((r) => typeof r[col.Year] === 'number');
const forti = tutti
  .filter((r) => typeof r[col.MwDef] === 'number' && r[col.MwDef] >= SOGLIA_MW)
  .filter((r) => r[col.Year] >= ANNI[0] && r[col.Year] <= ANNI[1])
  .filter((r) => nelRiquadro([r[col.LonDef], r[col.LatDef]]))
  .sort((a, b) => a[col.Year] - b[col.Year] || (a[col.Mo] ?? 0) - (b[col.Mo] ?? 0) || (a[col.Da] ?? 0) - (b[col.Da] ?? 0))
  .map((r) => {
    const v = piuVicina(r[col.LatDef], r[col.LonDef]);
    const tuttiTranneDibattute = piuVicina(r[col.LatDef], r[col.LonDef], (s) => s.livello !== 'dibattute');
    return {
      anno: r[col.Year],
      mese: r[col.Mo] ?? null,
      giorno: r[col.Da] ?? null,
      area: String(r[col.EpicentralArea] ?? '').trim(),
      mw: r2(r[col.MwDef]),
      lat: r3(r[col.LatDef]),
      lon: r3(r[col.LonDef]),
      /** Distanza dalla sorgente più vicina tra tutte (composite, individuali, dibattute). */
      km: Math.round(v.km * 10) / 10,
      sorgente: v.id,
      /** Distanza dalla sorgente più vicina tra le sole accettate dal DISS (composite e individuali). */
      kmAccettate: Math.round(tuttiTranneDibattute.km * 10) / 10,
    };
  });

const entro = (soglia, campo = 'km') => forti.filter((e) => e[campo] <= soglia).length;
const dentro = forti.filter((e) => e.km === 0).length;
const lontane = forti
  .filter((e) => e.km > SOGLIE_KM[1])
  .sort((a, b) => b.mw - a.mw)
  .map((e) => ({ anno: e.anno, area: e.area, mw: e.mw, km: e.km }));

const quantiMw6 = forti.filter((e) => e.mw >= 6);
const statistiche = {
  sorgenti: { composite: conta('composite'), individuali: conta('individuali'), dibattute: conta('dibattute') },
  terremoti: forti.length,
  dentro,
  entro10: entro(SOGLIE_KM[0]),
  entro25: entro(SOGLIE_KM[1]),
  oltre25: forti.length - entro(SOGLIE_KM[1]),
  entro25SoloAccettate: entro(SOGLIE_KM[1], 'kmAccettate'),
  almeno6: { terremoti: quantiMw6.length, entro25: quantiMw6.filter((e) => e.km <= SOGLIE_KM[1]).length },
  lontane,
};

const out = {
  titolo: 'Sorgenti del DISS 3.3.1 e terremoti di magnitudo momento 5,5 o più dal 1600 al 2020 (CPTI15)',
  fonte:
    'Sorgenti: DISS Working Group (2025), DISS 3.3.1, INGV (CC BY 4.0); terremoti: Rovida e altri (2022), CPTI15 v4.0, INGV (CC BY 4.0) — elaborazione di Quake Italia',
  dissDoi: 'https://doi.org/10.13127/diss3.3.1',
  cptiDoi: 'https://doi.org/10.13127/CPTI/CPTI15.4',
  cptiUrl: 'https://emidius.mi.ingv.it/CPTI15-DBMI15/data/CPTI15_v4.0.xlsx',
  scaricato: new Date().toISOString().slice(0, 10),
  scaricatoCpti: new Date(fs.statSync(SRC).mtime).toISOString().slice(0, 10),
  richieste,
  riquadro: RIQUADRO,
  criteri: { magnitudoMinima: SOGLIA_MW, anni: ANNI, sogliaKm: SOGLIE_KM },
  statistiche,
  sorgenti: sorgenti.map(({ anelliCompleti, ...resto }) => resto),
  terremoti: forti,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);

console.log(`Sorgenti nel riquadro: composite ${statistiche.sorgenti.composite}, individuali ${statistiche.sorgenti.individuali}, dibattute ${statistiche.sorgenti.dibattute}`);
console.log(`Terremoti CPTI15 Mw ≥ ${SOGLIA_MW}, ${ANNI.join('–')}: ${forti.length} (di ${tutti.length} nel catalogo)`);
console.log(`Dentro una sorgente: ${dentro}; entro ${SOGLIE_KM[0]} km: ${statistiche.entro10}; entro ${SOGLIE_KM[1]} km: ${statistiche.entro25}; oltre: ${statistiche.oltre25}`);
console.log(`Entro ${SOGLIE_KM[1]} km da una sorgente accettata (senza le dibattute): ${statistiche.entro25SoloAccettate}`);
console.log(`Mw ≥ 6: ${statistiche.almeno6.terremoti}, di cui entro ${SOGLIE_KM[1]} km: ${statistiche.almeno6.entro25}`);
console.log('Oltre 25 km (per magnitudo):');
for (const l of lontane) console.log(`  ${l.anno} ${l.area} Mw ${l.mw} a ${l.km} km`);
console.log(`File: ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
