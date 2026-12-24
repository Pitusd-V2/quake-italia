/**
 * Dati dell'articolo sull'intelligenza artificiale e le scosse nascoste.
 * Uso: node scripts/build-intelligenza-data.mjs <Amatrice_CAT5.v20210504.csv>     (CACHE_DIR=<cartella> riusa l'INGV)
 *
 * Fonti:
 * - Catalogo con l'apprendimento automatico: Tan, Waldhauser ed Ellsworth (2021), Zenodo 10.5281/zenodo.4736089
 *   (CC BY 4.0), file di 106 MB da scaricare a parte. Dal 15 agosto 2016 al 15 agosto 2017.
 * - Catalogo dell'INGV (ISIDe, servizio FDSN, CC BY 4.0): stesso periodo e stesso riquadro, com'è oggi.
 *
 * Cosa calcoliamo noi: una «fetta» verticale di terreno, di traverso alle faglie, tra Norcia e il Monte Vettore
 * (centro 42,83 N 13,18 E, direzione N65°E, 40 km di lunghezza, 4 km di spessore), e quante scosse di ciascun catalogo
 * cadono in ogni quadretto di 250 metri. La posizione e lo spessore della fetta sono una scelta nostra. Contiamo poi
 * le scosse di tutto il riquadro per classi di magnitudo: le magnitudo dei due cataloghi sono stimate in modi diversi.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const INGV = 'https://webservices.ingv.it/fdsnws/event/1/query';
const OUT = new URL('../src/data/learn/intelligenza.json', import.meta.url);
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });

const MD5 = '381ed815227c5aeecf849b49bdcf4dc2';
const file = process.argv[2];
if (!file) throw new Error('Manca il file del catalogo: node scripts/build-intelligenza-data.mjs <Amatrice_CAT5.v20210504.csv>');

// Il riquadro è quello coperto dal catalogo di Tan; il periodo pure.
const RIQUADRO = { minlat: '42.16', maxlat: '43.94', minlon: '11.68', maxlon: '13.83' };
const DA = Date.parse('2016-08-15T00:00:00Z');
const A = Date.parse('2017-08-16T00:00:00Z');

const FETTA = { lat: 42.83, lon: 13.18, azimut: 65, mezzaLunghezza: 20, mezzoSpessore: 2, profondita: 14, passo: 0.25 };
const rad = (d) => (d * Math.PI) / 180;
const ux = Math.sin(rad(FETTA.azimut));
const uy = Math.cos(rad(FETTA.azimut));
/** Quadretto della fetta in cui cade un punto, o null se è fuori. */
function quadretto(lat, lon, prof) {
  const x = (lon - FETTA.lon) * 111.2 * Math.cos(rad(FETTA.lat));
  const y = (lat - FETTA.lat) * 111.2;
  const s = x * ux + y * uy;
  const d = -x * uy + y * ux;
  if (Math.abs(s) >= FETTA.mezzaLunghezza || Math.abs(d) > FETTA.mezzoSpessore || prof < 0 || prof >= FETTA.profondita) return null;
  return Math.floor((s + FETTA.mezzaLunghezza) / FETTA.passo) * 1000 + Math.floor(prof / FETTA.passo);
}

const CLASSI = ['meno di 1', 'da 1 a 2', 'da 2 a 3', 'da 3 a 4', '4 o più', 'senza magnitudo'];
const classe = (m) => (!Number.isFinite(m) ? 5 : m < 1 ? 0 : m < 2 ? 1 : m < 3 ? 2 : m < 4 ? 3 : 4);
const nuovo = () => ({ totale: 0, classi: CLASSI.map(() => 0), nellaFetta: 0, quadretti: new Map() });
function aggiungi(cat, lat, lon, prof, mag) {
  cat.totale++;
  cat.classi[classe(mag)]++;
  const q = quadretto(lat, lon, prof);
  if (q != null) {
    cat.nellaFetta++;
    cat.quadretti.set(q, (cat.quadretti.get(q) ?? 0) + 1);
  }
}

// Il catalogo con l'IA.
const hash = crypto.createHash('md5');
const flusso = fs.createReadStream(file);
flusso.on('data', (d) => hash.update(d));
const ia = nuovo();
let doppioni = 0;
let intestazione = null;
for await (const riga of readline.createInterface({ input: flusso })) {
  if (!intestazione) {
    intestazione = riga.split(',');
    const attese = { 6: 'lat', 7: 'lon', 8: 'dep', 16: 'ml_median', 19: 'split' };
    for (const [i, nome] of Object.entries(attese)) if (intestazione[i] !== nome) throw new Error(`Colonne inattese: ${riga}`);
    continue;
  }
  const c = riga.split(',');
  if (c.length < 20) continue;
  if (Number(c[19]) === 1) doppioni++;
  aggiungi(ia, Number(c[6]), Number(c[7]), Number(c[8]), c[16] === '' ? NaN : Number(c[16]));
}
const md5 = hash.digest('hex');
if (md5 !== MD5) throw new Error(`Il file di Zenodo è cambiato (md5 ${md5})`);

// Il catalogo dell'INGV, a pezzi di 10 giorni.
const cache = CACHE ? path.join(CACHE, 'intelligenza-ingv.json') : null;
let ingvEventi = cache && fs.existsSync(cache) ? JSON.parse(fs.readFileSync(cache, 'utf8')) : null;
let quando = ingvEventi ? fs.statSync(cache).mtime.toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
const iso = (t) => new Date(t).toISOString().slice(0, 19);
if (!ingvEventi) {
  ingvEventi = [];
  const passo = 10 * 86400000;
  for (let t = DA; t < A; t += passo) {
    const url = `${INGV}?${new URLSearchParams({ format: 'text', orderby: 'time-asc', limit: '20000', ...RIQUADRO, starttime: iso(t), endtime: iso(Math.min(t + passo, A) - 1000) })}`;
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!res.ok && res.status !== 204) throw new Error(`INGV: risposta ${res.status}`);
    const righe = res.status === 204 ? [] : (await res.text()).trim().split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
    if (righe.length >= 10000) throw new Error('Pezzo troppo grande: accorciare il passo');
    for (const r of righe) {
      const c = r.split('|');
      const tipo = (c[13] ?? '').trim();
      if (tipo && tipo !== 'earthquake') continue;
      ingvEventi.push([Number(c[2]), Number(c[3]), Number(c[4]), c[10] === '' ? null : Number(c[10])]);
    }
    process.stdout.write('.');
  }
  console.log('');
  if (cache) fs.writeFileSync(cache, JSON.stringify(ingvEventi));
}
const ingv = nuovo();
for (const [lat, lon, prof, mag] of ingvEventi) aggiungi(ingv, lat, lon, prof, mag ?? NaN);

const esci = (cat) => ({
  totale: cat.totale,
  classi: cat.classi,
  nellaFetta: cat.nellaFetta,
  // [quadretto lungo il profilo, quadretto in profondità, scosse]
  quadretti: [...cat.quadretti].sort((a, b) => a[0] - b[0]).map(([k, n]) => [Math.floor(k / 1000), k % 1000, n]),
});
const out = {
  titolo: 'La sequenza del Centro Italia (15 agosto 2016 - 15 agosto 2017) in due cataloghi',
  fonte: 'Tan, Waldhauser ed Ellsworth (2021), Zenodo 10.5281/zenodo.4736089 (CC BY 4.0); INGV, ISIDe (CC BY 4.0)',
  doi: '10.5281/zenodo.4736089',
  scaricato: quando,
  riquadro: RIQUADRO,
  fetta: FETTA,
  classi: CLASSI,
  doppioniPossibili: doppioni,
  ingv: esci(ingv),
  ia: esci(ia),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
for (const k of ['ingv', 'ia']) console.log(k, out[k].totale, out[k].classi.join(' '), 'nella fetta', out[k].nellaFetta, 'quadretti', out[k].quadretti.length);
console.log('doppioni possibili', doppioni, (fs.statSync(OUT).size / 1024).toFixed(0), 'KB');
