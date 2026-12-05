/**
 * Dati della figura «A che profondità tremano i vulcani» (articolo «Terremoti e vulcani»).
 * Uso: node scripts/build-vulcani-profondita-data.mjs     (CACHE_DIR=<cartella> riusa i file già scaricati)
 *
 * Fonte: il catalogo dell'INGV (ISIDe, servizio FDSN, licenza CC BY 4.0), dal 16 aprile 2005 (nuova rete) al 2025,
 * magnitudo 1 o più, entro un raggio fisso da un punto di riferimento per ogni area. Il servizio non restituisce più di
 * circa 20.000 terremoti per richiesta: quando una risposta si avvicina al limite, il periodo si divide a metà (succede
 * per la zona di Norcia, con la sequenza del 2016). Una richiesta alla volta, con una pausa tra l'una e l'altra.
 *
 * Cosa calcoliamo noi (non è un risultato pubblicato): per ogni area, la profondità tipica (mediana), la fascia in cui
 * cadono 8 terremoti su 10 (dal 10° al 90° percentile) e la quota entro 5 km. I raggi e i punti li abbiamo scelti noi
 * per coprire ogni vulcano; l'area di Norcia serve da confronto con l'Appennino. La profondità è quella del catalogo:
 * per le scosse piccole può avere un'incertezza di qualche centinaio di metri o più, e sui vulcani può essere negativa
 * (sopra il livello del mare).
 */
import fs from 'node:fs';
import path from 'node:path';

const INGV = 'https://webservices.ingv.it/fdsnws/event/1/query';
const OUT = new URL('../src/data/learn/vulcani-profondita.json', import.meta.url);
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const INIZIO = '2005-04-16';
const FINE = '2026-01-01';
const MIN_MAG = 1;
const LIMITE = 20000;
/** Il servizio taglia le risposte poco sotto il limite: oltre questa soglia la risposta va considerata incompleta. */
const SOGLIA_TAGLIO = 15000;
const PAUSA_MS = 5000;

const AREE = [
  { id: 'vesuvio', nome: 'Vesuvio', lat: 40.821, lon: 14.426, raggioKm: 5, vulcano: true },
  { id: 'ischia', nome: 'Ischia', lat: 40.736, lon: 13.905, raggioKm: 6, vulcano: true },
  { id: 'flegrei', nome: 'Campi Flegrei', lat: 40.827, lon: 14.139, raggioKm: 6, vulcano: true },
  { id: 'etna', nome: 'Etna', lat: 37.748, lon: 14.999, raggioKm: 20, vulcano: true },
  { id: 'norcia', nome: 'Appennino, zona di Norcia', lat: 42.8, lon: 13.15, raggioKm: 20, vulcano: false },
];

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

const arrotonda = (x) => Math.round(x * 10) / 10;
/** Percentile su un elenco ordinato (il valore alla posizione p·(n−1), senza interpolare). */
const percentile = (ordinati, p) => ordinati[Math.floor(p * (ordinati.length - 1))];

const aree = [];
const richieste = [];
/** Scarica un periodo; se la risposta è troppo piena (il servizio la taglierebbe), lo divide a metà e riprova. */
async function scarica(a, da, al) {
  const q = new URLSearchParams({
    format: 'text',
    orderby: 'time-asc',
    limit: String(LIMITE),
    starttime: da,
    endtime: al,
    minmag: String(MIN_MAG),
    lat: String(a.lat),
    lon: String(a.lon),
    maxradiuskm: String(a.raggioKm),
  });
  const url = `${INGV}?${q}`;
  const righe = (await get(url, `${a.id}-${da.slice(0, 10)}-${al.slice(0, 10)}.txt`)).split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  if (righe.length >= SOGLIA_TAGLIO) {
    const meta = new Date((Date.parse(da) + Date.parse(al)) / 2).toISOString().slice(0, 10);
    if (meta === da.slice(0, 10)) throw new Error(`${a.nome}: troppi terremoti in un giorno, impossibile dividere`);
    return [...(await scarica(a, da, meta)), ...(await scarica(a, meta, al))];
  }
  richieste.push(url);
  return righe.map((l) => Number(l.split('|')[4])).filter((d) => Number.isFinite(d));
}

for (const a of AREE) {
  const prof = await scarica(a, INIZIO, FINE);
  prof.sort((x, y) => x - y);
  if (prof.length === 0) throw new Error(`${a.nome}: nessun terremoto`);
  aree.push({
    id: a.id,
    nome: a.nome,
    vulcano: a.vulcano,
    centro: { lat: a.lat, lon: a.lon },
    raggioKm: a.raggioKm,
    terremoti: prof.length,
    p10: arrotonda(percentile(prof, 0.1)),
    mediana: arrotonda(percentile(prof, 0.5)),
    p90: arrotonda(percentile(prof, 0.9)),
    entro5km: Math.round((100 * prof.filter((d) => d <= 5).length) / prof.length),
  });
}

const out = {
  titolo: 'Profondità dei terremoti vicino ai vulcani italiani e, per confronto, nell’Appennino (2005–2025, magnitudo 1 o più)',
  fonte: 'INGV — webservices.ingv.it (FDSN), licenza CC BY 4.0',
  doi: 'https://doi.org/10.13127/ISIDe',
  periodo: [INIZIO, '2025-12-31'],
  magnitudoMinima: MIN_MAG,
  scaricato,
  richieste,
  aree,
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
for (const a of aree) console.log(`${a.nome}: ${a.terremoti} terremoti, mediana ${a.mediana} km, 8 su 10 tra ${a.p10} e ${a.p90} km, ${a.entro5km}% entro 5 km`);
