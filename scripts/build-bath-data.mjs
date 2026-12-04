/**
 * Dati del grafico «La replica più forte, in Italia» (articolo «Repliche e sequenze»).
 * Uso: node scripts/build-bath-data.mjs     (CACHE_DIR=<cartella> riusa lo zip già scaricato)
 *
 * Fonte: il catalogo omogeneo HORUS (Lolli e altri 2020, CC BY 4.0), 1960-2025, con tutte le magnitudo in magnitudo
 * momento (Mw). Esclusi gli eventi segnati come non terremoti.
 *
 * Cosa calcoliamo noi (non è un risultato pubblicato):
 *  - le scosse principali di Mw 5,5 o più con l'epicentro sulla terraferma italiana (colonna Geo-Ita);
 *  - ogni sequenza è definita con le finestre di Gardner e Knopoff (1974), nella forma di van Stiphout e altri (2012),
 *    come per le repliche in build-aumentati-data.mjs: si parte dalla scossa più forte, e una scossa che cade nella
 *    finestra di una più forte non è una principale ma fa parte della sua sequenza;
 *  - per ogni scossa principale: la replica più forte (dopo, dentro la finestra) e la scossa più forte prima
 *    (dentro la stessa finestra, ma all'indietro nel tempo), e la differenza di magnitudo con la replica più forte.
 * Da confrontare con la legge di Båth (1965): in media la replica più forte è circa 1,2 punti sotto la principale.
 * Le repliche cercate sono di magnitudo 4 o più, sopra la soglia di completezza di HORUS in terraferma dal 1960
 * (Lolli e altri 2020, tabella 10).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const HORUS_URL = 'https://horus.bo.ingv.it/DataFolder/HORUS_Ita_Catalog.zip';
const HORUS_FILE = 'HORUS_Ita_Catalog.txt';
const OUT = new URL('../src/data/learn/bath.json', import.meta.url);
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const ANNI = [1960, 2025];
const SOGLIA_PRINCIPALE = 5.5;
const SOGLIA_REPLICHE = 4;

/** I nomi con cui sono ricordate le sequenze (giorno UTC della scossa principale). Lo script si ferma se ne manca uno. */
const NOMI = {
  '1962-08-21': 'Irpinia 1962',
  '1968-01-15': 'Valle del Belice 1968',
  '1976-05-06': 'Friuli 1976',
  '1979-09-19': 'Valnerina 1979',
  '1980-11-23': 'Irpinia 1980',
  '1984-04-29': 'Gubbio 1984',
  '1984-05-07': 'Val Comino 1984',
  '1990-05-05': 'Potentino 1990',
  '1997-09-26': 'Umbria-Marche 1997',
  '1998-09-09': 'Pollino 1998',
  '2002-10-31': 'Molise 2002',
  '2009-04-06': 'L’Aquila 2009',
  '2012-05-20': 'Emilia 2012',
  '2016-10-30': 'Italia centrale 2016',
};

async function scarica() {
  const file = CACHE ? path.join(CACHE, 'HORUS_Ita_Catalog.zip') : null;
  if (file && fs.existsSync(file)) return { buf: fs.readFileSync(file), quando: fs.statSync(file).mtime.toISOString().slice(0, 10) };
  const res = await fetch(HORUS_URL, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HORUS: risposta ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (file) fs.writeFileSync(file, buf);
  return { buf, quando: new Date().toISOString().slice(0, 10) };
}

/** Legge un file da uno zip (solo «deflate» o nessuna compressione), come in build-aumentati-data.mjs. */
function leggiDaZip(buf, nome) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Zip non valido');
  const voci = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let k = 0; k < voci; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Indice dello zip non valido');
    const metodo = buf.readUInt16LE(p + 10);
    const dim = buf.readUInt32LE(p + 20);
    const lNome = buf.readUInt16LE(p + 28);
    const lExtra = buf.readUInt16LE(p + 30);
    const lComm = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42);
    if (buf.toString('utf8', p + 46, p + 46 + lNome) === nome) {
      const inizio = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
      const dati = buf.subarray(inizio, inizio + dim);
      if (metodo === 0) return dati.toString('latin1');
      if (metodo === 8) return zlib.inflateRawSync(dati).toString('latin1');
      throw new Error(`Compressione ${metodo} non gestita`);
    }
    p += 46 + lNome + lExtra + lComm;
  }
  throw new Error(`${nome} non trovato nello zip`);
}

function haversineKm(a, b) {
  const r = (d) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const gkKm = (m) => 10 ** (0.1238 * m + 0.983);
const gkDays = (m) => (m >= 6.5 ? 10 ** (0.032 * m + 2.7389) : 10 ** (0.5409 * m - 0.547));
const DAY = 86_400_000;
const giorno = (t) => new Date(t).toISOString().slice(0, 10);
const r2 = (v) => Math.round(v * 100) / 100;

const { buf, quando } = await scarica();
const righe = leggiDaZip(buf, HORUS_FILE).split(/\r?\n/);
const intest = righe[0].split('\t').map((s) => s.trim());
const ATTESE = ['Year', 'Mo', 'Da', 'Ho', 'Mi', 'Se', 'Lat', 'Lon', 'Depth', 'Mw', 'sigMw', 'Geo-Ita', 'Geo-CPTI15', 'Ev. type', 'Iside n.'];
ATTESE.forEach((c, i) => {
  if (intest[i] !== c) throw new Error(`Colonna ${i + 1} di HORUS: attesa «${c}», trovata «${intest[i]}»`);
});

const ev = [];
for (const l of righe.slice(1)) {
  if (!l.trim()) continue;
  const c = l.split('\t');
  const v = (i) => Number(c[i]);
  const anno = Math.round(v(0));
  if (anno < ANNI[0] || anno > ANNI[1] || (c[13] ?? '').trim() === 'x') continue;
  const time = Date.UTC(anno, Math.round(v(1)) - 1, Math.round(v(2)), Math.round(v(3)), Math.round(v(4))) + v(5) * 1000;
  const mag = v(9);
  if (Number.isFinite(mag)) ev.push({ time, lat: v(6), lon: v(7), mag, ita: (c[11] ?? '').trim() === '*' });
}
ev.sort((a, b) => a.time - b.time);

const forti = ev.filter((e) => e.mag >= SOGLIA_PRINCIPALE && e.ita).sort((a, b) => b.mag - a.mag || a.time - b.time);
const dentro = (e, p) => haversineKm(e, p) <= gkKm(p.mag) && Math.abs(e.time - p.time) <= gkDays(p.mag) * DAY;
const principali = [];
for (const e of forti) if (!principali.some((p) => dentro(e, p))) principali.push(e);

const sequenze = principali
  .sort((a, b) => a.time - b.time)
  .map((p) => {
    const vicine = ev.filter((e) => e !== p && e.mag >= SOGLIA_REPLICHE && dentro(e, p));
    const piuForte = (lista) => lista.reduce((m, e) => (!m || e.mag > m.mag ? e : m), null);
    const dopo = piuForte(vicine.filter((e) => e.time > p.time));
    const prima = piuForte(vicine.filter((e) => e.time < p.time));
    const data = giorno(p.time);
    if (!NOMI[data]) throw new Error(`Manca il nome della sequenza del ${data} (Mw ${p.mag})`);
    return {
      nome: NOMI[data],
      data,
      lat: r2(p.lat),
      lon: r2(p.lon),
      mw: r2(p.mag),
      replica: dopo ? { data: giorno(dopo.time), mw: r2(dopo.mag) } : null,
      differenza: dopo ? r2(p.mag - dopo.mag) : null,
      prima: prima ? { data: giorno(prima.time), mw: r2(prima.mag) } : null,
    };
  });
for (const d of Object.keys(NOMI)) if (!sequenze.some((s) => s.data === d)) throw new Error(`Il nome del ${d} non corrisponde a nessuna sequenza`);

const diff = sequenze.map((s) => s.differenza).filter((d) => d != null).sort((a, b) => a - b);
const mediana = diff.length % 2 ? diff[(diff.length - 1) / 2] : (diff[diff.length / 2 - 1] + diff[diff.length / 2]) / 2;
const out = {
  titolo: 'La replica più forte nelle sequenze italiane con scossa principale di magnitudo momento 5,5 o più, 1960-2025',
  fonte: 'Lolli, Randazzo, Vannucci e Gasperini (2020), catalogo HORUS, INGV (CC BY 4.0)',
  doi: '10.13127/HORUS',
  richiesta: HORUS_URL,
  scaricato: quando,
  metodo: {
    anni: ANNI,
    sogliaPrincipale: SOGLIA_PRINCIPALE,
    sogliaRepliche: SOGLIA_REPLICHE,
    finestre: 'Gardner e Knopoff (1974), forma di van Stiphout e altri (2012)',
    solo: 'epicentro della scossa principale sulla terraferma italiana (colonna Geo-Ita di HORUS)',
  },
  bath: 1.2,
  n: sequenze.length,
  media: r2(diff.reduce((s, d) => s + d, 0) / diff.length),
  mediana: r2(mediana),
  entroMezzoPunto: diff.filter((d) => d <= 0.5).length,
  oltreBath: diff.filter((d) => d >= 1.2).length,
  minima: diff[0],
  massima: diff[diff.length - 1],
  sequenze,
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
console.log(`${out.n} sequenze; differenza media ${out.media}, mediana ${out.mediana} (da ${out.minima} a ${out.massima})`);
for (const s of sequenze) console.log(`${s.data} ${s.nome}: Mw ${s.mw}, replica ${s.replica?.mw} (${s.differenza}), prima ${s.prima?.mw ?? '-'}`);
