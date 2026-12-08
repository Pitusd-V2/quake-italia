/**
 * I nomi delle scosse e la correzione della formula dell'intensità: rifà tutto il calcolo dai dati pubblici.
 *
 *   CACHE_DIR=.cache/nomi node scripts/build-correzione-intensita.mjs
 *
 * Fonti: il database «Hai Sentito Il Terremoto» dell'INGV (HSIT, versione 4, 2007–2024, CC BY 4.0) e il catalogo INGV
 * (servizio FDSN, CC BY 4.0). Scrive src/data/learn/nomi-scosse.json, da cui `npm run dati` prepara le tabelle di /dati.
 * Le funzioni sono quelle del sito (src/lib/intensity.ts e src/lib/describe.ts, caricate con Vite): così i numeri
 * pubblicati sono proprio quelli di ciò che il sito mostra.
 *
 * 1) Correzione. Per ogni coppia comune–terremoto (comuni con almeno 3 questionari, entro 150 km; scosse nella crosta,
 *    fino a 40 km, magnitudo da 2 a 6,5) lo scarto tra l'intensità dei questionari e la formula di Allen, Wald & Worden
 *    (2012). Lo scarto è stimato con i minimi quadrati come k0 + k1·M + k2·ln r + vulcano·(k3 + k4·ln r), solo sulle
 *    scosse fino al 2018. I comuni «non sentito» dove anche la formula corretta dà meno di 1 non contano: lì la stima
 *    non può scendere sotto 1. I coefficienti devono essere quelli di src/lib/intensity.ts: se cambiano, lo script si
 *    ferma e dice di aggiornarli.
 * 2) Verifica sulle scosse dal 2019, mai usate per tarare: quante volte la classe d'intensità (II o meno, III, IV, V,
 *    VI o più) è giusta, troppo alta o troppo bassa, con la formula da sola e con quella del sito. Per mostrare perché
 *    la correzione si spegne tra 20 e 50 km dall'epicentro, c'è anche la correzione piena, su entrambi i periodi.
 * 3) Nomi. Le scosse del catalogo INGV dal 2013 in terra (almeno 3 comuni entro 10 km dall'epicentro), nella crosta,
 *    di magnitudo 2 o più: il nome del sito (magLevel) contro il grado più alto segnalato nei comuni entro 10 km (con
 *    almeno 3 questionari). Se nessun comune vicino ha 3 questionari, «quasi nessuno l'ha sentita»: vanno bene sia
 *    Microscossa sia Leggera; lo stesso per il II grado. Confronto con i nomi usati dal sito fino a dicembre 2026
 *    (solo la magnitudo, con un livello in più per le scosse molto superficiali da 3,8). Attenzione: nelle sequenze
 *    lunghe le persone smettono di compilare il questionario (nel 2016–2017, 866 scosse di magnitudo 3–3,9 su 872 non
 *    hanno risposte vicine), e la prova le conta come «quasi nessuno l'ha sentita». Il gruppo più affidabile è quello
 *    «con risposte vicine»; c'è anche il gruppo senza quella sequenza.
 * 4) Scosse profonde (oltre 70 km, magnitudo 3,5 o più): il grado più alto segnalato in Italia contro la stima a 3 km
 *    dall'epicentro. La mediana della differenza è il grado in più che il sito aggiunge (DEEP_BONUS in describe.ts).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src', 'data', 'learn', 'nomi-scosse.json');
const ZIP_URL = 'https://www.hsit.it/DOI/MacroseismicIntensities_2007-2024_HSIT_I.4.zip';
const FDSN = 'https://webservices.ingv.it/fdsnws/event/1/query';
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

/** Le scelte dell'analisi, tutte qui. */
const Q_MIN = 3; // questionari minimi perché l'intensità di un comune conti
const PROF_MAX = 40; // scosse nella crosta
const MAG = [2, 6.5];
const DIST_TARATURA = 150; // km dall'epicentro, per tarare
const DIST_VERIFICA = 400; // km, per verificare (anche dove la correzione non vale più)
const ANNO_VERIFICA = '2019';
const NOMI_DA = 2013; // il catalogo per la prova dei nomi
const NOMI_KM = 10; // «vicino all'epicentro» per la verità dei nomi
const PROFONDE = { km: 70, mag: 3.5 };
const ITALIA = { minlat: 36, maxlat: 47.2, minlon: 6.5, maxlon: 18.6 };

const vite = await createServer({
  root: ROOT,
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
  logLevel: 'error',
});
const { allenWaldWorden, intensityAtDistance, isVolcanic, CORREZIONE } = await vite.ssrLoadModule('/src/lib/intensity.ts');
const { magLevel, MAG_LEVELS, NEAR_KM, DEEP_KM, DEEP_BONUS } = await vite.ssrLoadModule('/src/lib/describe.ts');
await vite.close();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let scaricato = new Date().toISOString().slice(0, 10);
const richieste = [];

async function get(url, cacheName, binary = false) {
  richieste.push(url);
  const file = CACHE && cacheName ? path.join(CACHE, cacheName) : null;
  if (file && fs.existsSync(file)) {
    const giorno = fs.statSync(file).mtime.toISOString().slice(0, 10);
    if (giorno < scaricato) scaricato = giorno;
    return { ok: true, body: binary ? fs.readFileSync(file) : fs.readFileSync(file, 'utf8') };
  }
  for (let tentativo = 0; tentativo < 3; tentativo++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } }).catch(() => null);
    if (res?.status === 413) return { ok: false, troppi: true };
    if (res?.ok || res?.status === 204) {
      const body = res.status === 204 ? '' : binary ? Buffer.from(await res.arrayBuffer()) : await res.text();
      if (file) fs.writeFileSync(file, body);
      await sleep(400); // una richiesta alla volta, con calma
      return { ok: true, body };
    }
    await sleep(3000);
  }
  throw new Error(`Non risponde: ${url}`);
}

/** Legge i file di uno zip (solo «stored» o «deflate», come quello dell'INGV). */
function unzip(buf) {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Zip non valido');
  const voci = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = {};
  for (let i = 0; i < voci; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Directory centrale non valida');
    const metodo = buf.readUInt16LE(p + 10);
    const compresso = buf.readUInt32LE(p + 20);
    const nLen = buf.readUInt16LE(p + 28);
    const eLen = buf.readUInt16LE(p + 30);
    const cLen = buf.readUInt16LE(p + 32);
    const locale = buf.readUInt32LE(p + 42);
    const nome = buf.toString('utf8', p + 46, p + 46 + nLen);
    const inizio = locale + 30 + buf.readUInt16LE(locale + 26) + buf.readUInt16LE(locale + 28);
    const dati = buf.subarray(inizio, inizio + compresso);
    if (metodo === 0) files[nome] = dati;
    else if (metodo === 8) files[nome] = zlib.inflateRawSync(dati);
    else throw new Error(`Metodo di compressione ${metodo} non gestito (${nome})`);
    p += 46 + nLen + eLen + cLen;
  }
  return files;
}

/** Distanza in superficie tra due punti (km), come distanceKm di src/lib/geo.ts. */
function distanzaKm(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;
  const h = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const pct = (n, tot) => (tot ? Math.round((1000 * n) / tot) / 10 : null);
const r2 = (v) => Math.round(v * 100) / 100;
function mediana(xs) {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/* ---------- 1) Il database HSIT ---------- */

const zip = unzip((await get(ZIP_URL, 'hsit-I4.zip', true)).body);
const nomeCsv = Object.keys(zip).find((k) => k.toLowerCase().endsWith('.csv'));
const righe = zip[nomeCsv].toString('utf8').trim().split(/\r?\n/);
const intest = righe.shift().split(',');
const col = Object.fromEntries(intest.map((c, i) => [c, i]));
for (const c of ['IntensityMCS', 'QuestsNumberMCS', 'MunicipalityIstatCode', 'MunicipalityLatitude', 'MunicipalityLongitude', 'EventID', 'PreferredMagnitudeValue', 'EventDepth', 'EventUTCDateTime', 'EventLatitude', 'EventLongitude'])
  if (!(c in col)) throw new Error(`Manca la colonna ${c}`);

/** Le scosse del database, ognuna con i suoi comuni: [distanza dall'epicentro km, intensità, questionari]. */
const eventi = new Map();
/** Tutti i comuni del database (per riconoscere le scosse «in terra»). */
const comuni = new Map();
for (const riga of righe) {
  const f = riga.split(',');
  if (f.length !== intest.length) throw new Error(`Riga con ${f.length} campi: ${riga}`);
  const id = f[col.EventID];
  if (!eventi.has(id))
    eventi.set(id, {
      id,
      t: f[col.EventUTCDateTime],
      lat: Number(f[col.EventLatitude]),
      lon: Number(f[col.EventLongitude]),
      z: Number(f[col.EventDepth]),
      m: Number(f[col.PreferredMagnitudeValue]),
      com: [],
    });
  const e = eventi.get(id);
  const lat = Number(f[col.MunicipalityLatitude]);
  const lon = Number(f[col.MunicipalityLongitude]);
  comuni.set(f[col.MunicipalityIstatCode], [lat, lon]);
  const I = Number(f[col.IntensityMCS]);
  if (I < 1) continue; // −9: nessun dato valido
  e.com.push([distanzaKm(e.lat, e.lon, lat, lon), I, Number(f[col.QuestsNumberMCS])]);
}
console.log(`HSIT: ${eventi.size} scosse, ${comuni.size} comuni.`);

/* ---------- 2) La correzione, tarata fino al 2018 ---------- */

const vulcanica = (e) => isVolcanic({ lat: e.lat, lon: e.lon, depthKm: e.z });
const crosta = [...eventi.values()].filter((e) => e.z <= PROF_MAX && e.m >= MAG[0] && e.m <= MAG[1]);
const coppie = (lista, maxKm) =>
  lista.flatMap((e) =>
    e.com.filter((c) => c[2] >= Q_MIN && c[0] <= maxKm).map(([d, I]) => ({ m: e.m, z: e.z, d, r: Math.hypot(d, e.z), I, v: vulcanica(e) ? 1 : 0 })),
  );
const taratura = crosta.filter((e) => e.t < ANNO_VERIFICA);
const verifica = crosta.filter((e) => e.t >= ANNO_VERIFICA);
const train = coppie(taratura, DIST_TARATURA);

const awwRaw = (m, r) => {
  const rm = -0.209 + 2.042 * Math.exp(m - 5);
  let i = 2.085 + 1.428 * m - 1.402 * Math.log(Math.sqrt(r * r + rm * rm));
  if (r > 50) i += 0.078 * Math.log(r / 50);
  return i;
};
const feat = (x) => {
  const L = Math.log(Math.max(1, x.r));
  return [1, x.m, L, x.v, x.v * L];
};
/** Minimi quadrati con le equazioni normali (5 incognite). */
function minimiQuadrati(A, y) {
  const n = A[0].length;
  const M = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (let i = 0; i < A.length; i++)
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) M[j][k] += A[i][j] * A[i][k];
      M[j][n] += A[i][j] * y[i];
    }
  for (let j = 0; j < n; j++) {
    const p = M[j][j];
    for (let k = j; k <= n; k++) M[j][k] /= p;
    for (let i = 0; i < n; i++)
      if (i !== j) {
        const f = M[i][j];
        for (let k = j; k <= n; k++) M[i][k] -= f * M[j][k];
      }
  }
  return M.map((r) => r[n]);
}
const conK = (k, x) => awwRaw(x.m, x.r) + feat(x).reduce((s, v, i) => s + v * k[i], 0);
let k = minimiQuadrati(train.map(feat), train.map((x) => x.I - awwRaw(x.m, x.r)));
for (let giro = 0; giro < 5; giro++) {
  const tieni = train.filter((x) => !(x.I === 1 && conK(k, x) < 1));
  k = minimiQuadrati(tieni.map(feat), tieni.map((x) => x.I - awwRaw(x.m, x.r)));
}
k = k.map((v) => Math.round(v * 1e4) / 1e4);
console.log('Correzione:', k.join(' '));
if (k.some((v, i) => Math.abs(v - CORREZIONE.k[i]) > 1e-4))
  throw new Error(`I coefficienti sono cambiati: ${k.join(', ')}. Aggiorna CORREZIONE.k in src/lib/intensity.ts e rilancia.`);

/* ---------- 3) La verifica ---------- */

/** Classe d'intensità: II o meno, III, IV, V, VI o più. */
const classe = (I) => {
  const g = Math.round(I);
  return g <= 2 ? 0 : Math.min(g - 2, 4);
};
/** La correzione piena (senza spegnersi con la distanza): solo per mostrare perché il sito la spegne. */
const piena = (x) => {
  const L = Math.log(Math.max(1, x.r));
  let d = k[0] + k[1] * x.m + k[2] * L + x.v * (k[3] + k[4] * L);
  if (d < 0 && x.m > 4.5) d *= Math.max(0, (5 - x.m) / 0.5);
  return Math.max(1, awwRaw(x.m, x.r) + d);
};
const FORMULE = {
  formula: (x) => allenWaldWorden(x.m, x.z, x.d),
  sito: (x) => intensityAtDistance(x.m, x.z, x.d, x.v === 1),
  piena,
};
// Controllo: vicino all'epicentro la versione del sito e quella piena coincidono.
for (const x of train.filter((x) => x.d <= CORREZIONE.pienaKm).slice(0, 2000))
  if (Math.abs(FORMULE.sito(x) - piena(x)) > 1e-9) throw new Error('La formula del sito non è quella tarata qui');

const GRUPPI = [
  ['tutti', () => true],
  ['entro 10 km', (x) => x.d <= 10],
  ['10–30 km', (x) => x.d > 10 && x.d <= 30],
  ['30–80 km', (x) => x.d > 30 && x.d <= 80],
  ['80–150 km', (x) => x.d > 80 && x.d <= 150],
  ['150–400 km', (x) => x.d > 150],
  ['vulcani, entro 15 km', (x) => x.v === 1 && x.d <= 15],
  ['magnitudo 4,5 o più, entro 30 km', (x) => x.m >= 4.5 && x.d <= 30],
  ['magnitudo 4,5 o più, oltre 30 km', (x) => x.m >= 4.5 && x.d > 30],
];
function confronto(righe) {
  return GRUPPI.map(([gruppo, sel]) => {
    const s = righe.filter(sel);
    const out = { gruppo, coppie: s.length };
    for (const [nome, f] of Object.entries(FORMULE)) {
      let giusto = 0, alto = 0;
      for (const x of s) {
        const d = classe(f(x)) - classe(x.I);
        if (!d) giusto++;
        else if (d > 0) alto++;
      }
      out[nome] = { giusto: pct(giusto, s.length), alto: pct(alto, s.length), basso: pct(s.length - giusto - alto, s.length) };
    }
    return out;
  });
}
const verificaGruppi = confronto(coppie(verifica, DIST_VERIFICA));
const taraturaGruppi = confronto(coppie(taratura, DIST_VERIFICA));
for (const g of verificaGruppi) console.log(`${g.gruppo} (${g.coppie}): formula ${g.formula.giusto}% / alto ${g.formula.alto}%, sito ${g.sito.giusto}% / alto ${g.sito.alto}%`);

/* ---------- 4) I nomi ---------- */

/** Il catalogo INGV, a trimestri (o a mesi, se un trimestre ha troppe scosse per una richiesta sola). */
async function catalogo(da, a) {
  const params = { starttime: da, endtime: a, minmag: '2', ...Object.fromEntries(Object.entries(ITALIA).map(([k2, v]) => [k2, String(v)])), format: 'text', orderby: 'time-asc' };
  const url = `${FDSN}?${new URLSearchParams(params)}`;
  const res = await get(url, `fdsn-${da.slice(0, 10)}-${a.slice(0, 10)}.txt`);
  if (res.troppi) {
    richieste.pop();
    const meta = new Date((Date.parse(da) + Date.parse(a)) / 2).toISOString().slice(0, 10);
    return [...(await catalogo(da, `${meta}T00:00:00`)), ...(await catalogo(`${meta}T00:00:00`, a))];
  }
  return res.body
    .trim()
    .split(/\r?\n/)
    .filter((r) => r && !r.startsWith('#'))
    .map((r) => r.split('|'))
    .map((f) => ({ id: f[0], t: f[1], lat: Number(f[2]), lon: Number(f[3]), z: Number(f[4]), m: Number(f[10]) }));
}
const ultimoAnno = Number([...eventi.values()].reduce((a, e) => (e.t > a ? e.t : a), '0').slice(0, 4));
const scosse = [];
for (let anno = NOMI_DA; anno <= ultimoAnno; anno++)
  for (const [m1, m2] of [['01', '04'], ['04', '07'], ['07', '10'], ['10', null]])
    scosse.push(...(await catalogo(`${anno}-${m1}-01T00:00:00`, m2 ? `${anno}-${m2}-01T00:00:00` : `${anno + 1}-01-01T00:00:00`)));
const unici = [...new Map(scosse.map((q) => [q.id, q])).values()];
console.log(`Catalogo INGV dal ${NOMI_DA}: ${unici.length} scosse di magnitudo 2 o più.`);

const listaComuni = [...comuni.values()];
const inTerra = (q) => listaComuni.filter(([la, lo]) => Math.abs(la - q.lat) < 0.1 && Math.abs(lo - q.lon) < 0.14 && distanzaKm(q.lat, q.lon, la, lo) <= NOMI_KM).length >= 3;
const provaNomi = unici
  .filter((q) => q.z <= PROF_MAX && q.m >= 2 && inTerra(q))
  .map((q) => {
    const vicini = eventi.get(q.id)?.com.filter((c) => c[0] <= NOMI_KM && c[2] >= Q_MIN) ?? [];
    return { ...q, I0: vicini.length ? Math.max(...vicini.map((c) => c[1])) : null, v: vulcanica(q) ? 1 : 0 };
  });

/** I nomi giusti per una scossa, dal grado più alto segnalato vicino all'epicentro. */
const giusti = (q) => {
  if (q.I0 == null) return [0, 1];
  const g = Math.round(q.I0);
  return g <= 1 ? [0] : g === 2 ? [0, 1] : g === 3 ? [1] : g === 4 ? [2] : g === 5 ? [3] : g === 6 ? [4] : [5];
};
/** I nomi del sito fino a dicembre 2026, letti con il significato di oggi (Leggera = III, Moderata = IV…). */
const vecchio = (m, z) => {
  const soglie = [-Infinity, 2, 3, 4, 4.5, 5];
  let l = 0;
  for (let i = 5; i >= 0; i--)
    if (m >= soglie[i]) {
      l = i;
      break;
    }
  if (z <= 5 && m >= 3.8) l = Math.min(5, l + 1);
  return [0, 1, 1, 2, 4, 5][l]; // Microscossa, Molto leggera, Leggera, Moderata, Forte, Molto forte
};
const nuovo = (q) => magLevel(q.m, q.z, { lat: q.lat, lon: q.lon }).level;
/** La sequenza di Amatrice, Visso e Norcia: dal 24 agosto 2016 a fine 2017, nella zona dei tre epicentri. */
const SEQUENZA_2016 = (q) => q.t >= '2016-08-24' && q.t < '2018' && q.lat > 42.3 && q.lat < 43.2 && q.lon > 12.8 && q.lon < 13.6;
const NOMI_GRUPPI = [
  ['tutte', () => true],
  ['magnitudo 2–2,9', (q) => q.m < 3],
  ['magnitudo 3–3,9', (q) => q.m >= 3 && q.m < 4],
  ['magnitudo 4 o più', (q) => q.m >= 4],
  ['vulcani', (q) => q.v === 1],
  ['con risposte vicine', (q) => q.I0 != null],
  // Nella sequenza del Centro Italia quasi nessuno compilava più il questionario dopo ogni scossa: senza risposte
  // vicine la prova le conta come «quasi nessuno l'ha sentita», e questo premia i nomi più bassi.
  ['senza la sequenza del Centro Italia 2016–2017', (q) => !SEQUENZA_2016(q)],
];
function provaGruppi(lista) {
  return NOMI_GRUPPI.map(([gruppo, sel]) => {
    const s = lista.filter(sel);
    const out = { gruppo, scosse: s.length };
    for (const [nome, f] of [['prima', (q) => vecchio(q.m, q.z)], ['ora', nuovo]]) {
      let ok = 0, alto = 0;
      for (const q of s) {
        const n = f(q);
        const g = giusti(q);
        if (g.includes(n)) ok++;
        else if (n > g[g.length - 1]) alto++;
      }
      out[nome] = { giusto: pct(ok, s.length), alto: pct(alto, s.length), basso: pct(s.length - ok - alto, s.length) };
    }
    return out;
  });
}
const nomiPrima = provaNomi.filter((q) => q.t < ANNO_VERIFICA);
const nomiDopo = provaNomi.filter((q) => q.t >= ANNO_VERIFICA);
const nomi = {
  scosseTaratura: nomiPrima.length,
  scosseVerifica: nomiDopo.length,
  taratura: provaGruppi(nomiPrima),
  verifica: provaGruppi(nomiDopo),
};
for (const g of nomi.verifica) console.log(`Nomi, ${g.gruppo} (${g.scosse}): prima ${g.prima.giusto}%, ora ${g.ora.giusto}%`);

/* ---------- 5) Le scosse profonde ---------- */

const profonde = [...eventi.values()]
  .filter((e) => e.z > PROFONDE.km && e.m >= PROFONDE.mag)
  .map((e) => {
    const tutti = e.com.filter((c) => c[2] >= Q_MIN);
    return { e, Imax: tutti.length ? Math.max(...tutti.map((c) => c[1])) : null };
  })
  .filter((x) => x.Imax != null)
  .map(({ e, Imax }) => ({ data: e.t.slice(0, 10), mag: e.m, profKm: e.z, gradoMassimo: Imax, stima3km: r2(intensityAtDistance(e.m, e.z, NEAR_KM)) }));
const diffProfonde = r2(mediana(profonde.map((p) => p.gradoMassimo - p.stima3km)));
console.log(`Profonde: ${profonde.length} scosse, mediana ${diffProfonde} (nel sito: ${DEEP_BONUS})`);
if (Math.round(diffProfonde) !== DEEP_BONUS) throw new Error(`La differenza per le scosse profonde (${diffProfonde}) non è più ${DEEP_BONUS}: aggiorna DEEP_BONUS in describe.ts.`);

/* ---------- 6) Esempi e scrittura ---------- */

const ESEMPI = [
  [2, 10, null], [3, 10, null], [3.5, 10, null], [4.3, 10, null], [4.5, 10, null], [5, 10, null],
  [2.5, 17, null], [4.2, 25, null],
  [3.5, 2.6, 'Campi Flegrei'], [3.9, 2.6, 'Campi Flegrei'], [4.4, 3, 'Campi Flegrei'],
  [4.6, 100, null], [5.2, 300, null],
];
const PUNTI = { 'Campi Flegrei': { lat: 40.82, lon: 14.12 } };
const esempi = ESEMPI.map(([mag, profKm, area]) => {
  const l = magLevel(mag, profKm, area ? PUNTI[area] : undefined);
  return { mag, profKm, area, gradoVicino: r2(l.intensity), nome: l.name, mcs: l.mcs };
});

const file = {
  fonti: {
    hsit: {
      citazione: 'Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV.',
      doi: 'https://doi.org/10.13127/HSIT/I.4',
      licenza: 'CC BY 4.0',
    },
    catalogo: { citazione: 'ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV.', doi: 'https://doi.org/10.13127/ISIDE', licenza: 'CC BY 4.0' },
    formula: { citazione: 'Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3).', doi: 'https://doi.org/10.1007/s10950-012-9278-7' },
  },
  scaricato,
  richieste: [...new Set(richieste)],
  script: 'scripts/build-correzione-intensita.mjs',
  scelte: { questionariMinimi: Q_MIN, profonditaMaxKm: PROF_MAX, magnitudo: MAG, distanzaTaraturaKm: DIST_TARATURA, distanzaVerificaKm: DIST_VERIFICA, annoVerifica: Number(ANNO_VERIFICA), nomiDal: NOMI_DA, nomiEntroKm: NOMI_KM },
  correzione: {
    formula: 'grado = Allen, Wald & Worden (2012, distanza ipocentrale) + peso · (k0 + k1·M + k2·ln r + vulcano·(k3 + k4·ln r)); minimo 1',
    k,
    vulcanoKm: CORREZIONE.vulcanoKm,
    pienaKm: CORREZIONE.pienaKm,
    finoKm: CORREZIONE.finoKm,
    forti: 'se la correzione abbassa la stima, da magnitudo 4,5 a 5 conta sempre meno, da 5 in su non conta',
    danni: 'per dire «possibili danni» a casa tua il sito usa la più alta tra formula corretta e formula da sola',
    taratura: {
      anni: `2007–${Number(ANNO_VERIFICA) - 1}`,
      scosse: taratura.filter((e) => e.com.some((c) => c[2] >= Q_MIN && c[0] <= DIST_TARATURA)).length,
      coppie: train.length,
    },
  },
  verifica: { anni: `${ANNO_VERIFICA}–${ultimoAnno}`, gruppi: verificaGruppi },
  taraturaGruppi,
  nomi: {
    vicinoKm: NEAR_KM,
    soglie: MAG_LEVELS.map((l) => ({ nome: l.name, mcs: l.mcs, daGrado: Number.isFinite(l.minI) ? l.minI : null })),
    ...nomi,
  },
  profonde: { oltreKm: DEEP_KM, magnitudoMinima: PROFONDE.mag, scosse: profonde.length, medianaDifferenza: diffProfonde, gradoInPiu: DEEP_BONUS, elenco: profonde },
  esempi,
};
fs.writeFileSync(OUT, `${JSON.stringify(file, null, 1)}\n`);
console.log(`Scritto ${path.relative(ROOT, OUT)}.`);
