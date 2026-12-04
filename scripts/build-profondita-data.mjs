/**
 * Dati dell'articolo «Cos’è un terremoto»: a che profondità avvengono i terremoti in Italia.
 * Uso: node scripts/build-profondita-data.mjs     (CACHE_DIR=<cartella> riusa i file già scaricati)
 *
 * Fonte: il catalogo dell'INGV (ISIDe, servizio FDSN, licenza CC BY 4.0), dal 16 aprile 2005 (nuova rete) al 2025,
 * magnitudo 2,5 o più, nel riquadro 35-48 N, 6-19 E (lo stesso di aumentati.json). Una richiesta per anno, una alla
 * volta, con una pausa tra l'una e l'altra.
 *
 * Cosa calcoliamo noi (non è un risultato pubblicato): quanti terremoti in ogni fascia di profondità, per tutti quelli
 * del riquadro e per quelli sotto la terraferma italiana (il nome del luogo finisce con la provincia tra parentesi,
 * per esempio «4 km SW Pietrapaola (CS)»: è il modo in cui l'INGV indica i comuni italiani). La profondità è quella
 * del catalogo: per le scosse piccole o lontane dalle stazioni può avere un'incertezza di qualche chilometro.
 */
import fs from 'node:fs';
import path from 'node:path';

const INGV = 'https://webservices.ingv.it/fdsnws/event/1/query';
const OUT = new URL('../src/data/learn/profondita.json', import.meta.url);
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const BOX = { minlat: '35', maxlat: '48', minlon: '6', maxlon: '19' };
const INIZIO = '2005-04-16';
const ULTIMO_ANNO = 2025;
const MIN_MAG = 2.5;
const PAUSA_MS = 5000;
/** Fasce di profondità in km: [da, a). */
const FASCE = [
  [0, 5],
  [5, 10],
  [10, 15],
  [15, 20],
  [20, 30],
  [30, 60],
  [60, 150],
  [150, 300],
  [300, 700],
];
/** I nomi dei comuni italiani nel catalogo: «… (CS)» oppure «… (Messina)» non bastano; usiamo la sigla di 2 lettere. */
const COMUNE_ITALIANO = /\([A-Z]{2}\)\s*$/;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ultimaRichiesta = 0;
let scaricato = null;

async function get(url, cacheName) {
  const file = CACHE ? path.join(CACHE, cacheName) : null;
  if (file && fs.existsSync(file)) {
    const d = fs.statSync(file).mtime.toISOString().slice(0, 10);
    if (!scaricato || d > scaricato) scaricato = d;
    return fs.readFileSync(file, 'utf8');
  }
  for (let tentativo = 1; tentativo <= 4; tentativo++) {
    const attesa = ultimaRichiesta + PAUSA_MS - Date.now();
    if (attesa > 0) await sleep(attesa);
    ultimaRichiesta = Date.now();
    const res = await fetch(url, { headers: { 'User-Agent': UA } }).catch(() => null);
    if (res && (res.ok || res.status === 204)) {
      const body = res.status === 204 ? '' : await res.text();
      if (file) fs.writeFileSync(file, body);
      scaricato = new Date().toISOString().slice(0, 10);
      return body;
    }
    console.warn(`Risposta ${res?.status ?? 'assente'} per ${url}: riprovo`);
    await sleep(!res || res.status === 429 || res.status >= 500 ? 60000 * tentativo : 5000);
  }
  throw new Error(`Non risponde: ${url}`);
}

const richiesta = (start, end) =>
  `${INGV}?${new URLSearchParams({ format: 'text', orderby: 'time-asc', limit: '20000', starttime: start, endtime: end, minmag: String(MIN_MAG), ...BOX })}`;

const eventi = [];
for (let anno = 2005; anno <= ULTIMO_ANNO; anno++) {
  const start = anno === 2005 ? INIZIO : `${anno}-01-01`;
  const testo = await get(richiesta(start, `${anno + 1}-01-01`), `profondita-${anno}.txt`);
  const righe = testo.split('\n').filter((r) => r && !r.startsWith('#'));
  if (righe.length >= 20000) throw new Error(`Anno ${anno}: raggiunto il limite di 20.000 righe`);
  for (const r of righe) {
    const c = r.split('|');
    if (c[13] && c[13] !== 'earthquake') continue;
    const prof = Number(c[4]);
    if (!Number.isFinite(prof)) continue;
    eventi.push({ prof, italia: COMUNE_ITALIANO.test(c[12]) });
  }
  console.log(`${anno}: ${righe.length} righe`);
}

function conta(lista) {
  const tot = lista.length;
  const fasce = FASCE.map(([da, a]) => {
    const n = lista.filter((e) => e.prof >= da && e.prof < a).length;
    return { da, a, n, percento: Math.round((n / tot) * 1000) / 10 };
  });
  const quota = (max) => Math.round((lista.filter((e) => e.prof < max).length / tot) * 1000) / 10;
  const ordinate = lista.map((e) => e.prof).sort((x, y) => x - y);
  return {
    totale: tot,
    mediana: ordinate[Math.floor(tot / 2)],
    entro20: quota(20),
    entro30: quota(30),
    oltre60: Math.round((lista.filter((e) => e.prof >= 60).length / tot) * 1000) / 10,
    massima: ordinate[tot - 1],
    // Profondità scritta esattamente 10,0 km: un valore tondo, che può essere una profondità fissata (da verificare sulle fonti).
    esattamente10: lista.filter((e) => e.prof === 10).length,
    // Sotto 0 km (sopra il livello del mare, nei vulcani) li contiamo nella prima fascia.
    fasce: fasce.map((f, i) => (i === 0 ? { ...f, n: lista.filter((e) => e.prof < 5).length } : f)).map((f) => ({ ...f, percento: Math.round((f.n / tot) * 1000) / 10 })),
  };
}

const dati = {
  titolo: `Profondità dei terremoti nel catalogo INGV (dal 16 aprile 2005 al ${ULTIMO_ANNO}, M ≥ 2,5)`,
  fonte: 'INGV — webservices.ingv.it (FDSN), licenza CC BY 4.0',
  doi: 'https://doi.org/10.13127/ISIDe',
  richiesta: richiesta(INIZIO, `${ULTIMO_ANNO + 1}-01-01`).replace('limit=20000&', ''),
  scaricato,
  riquadro: conta(eventi),
  terraferma: conta(eventi.filter((e) => e.italia)),
};
fs.writeFileSync(OUT, `${JSON.stringify(dati)}\n`);
console.log(JSON.stringify({ riquadro: { ...dati.riquadro, fasce: undefined }, terraferma: { ...dati.terraferma, fasce: undefined } }, null, 1));
console.log(dati.terraferma.fasce.map((f) => `${f.da}-${f.a}: ${f.percento}%`).join('  '));
