/**
 * Dati della figura dell'articolo sulla fibra ottica: lo stesso terremoto registrato da un cavo in fibra e da un
 * geofono (un piccolo sensore sismico), sull'Etna.
 *
 *   node scripts/build-fibra-data.mjs [cavo.mseed sismometri.mseed]
 *
 * Senza argomenti scarica da GEOFON i soli 25 secondi che servono (circa 22 MB; l'intera raccolta ne pesa 311 GB).
 *
 *  1. Il cavo: tutti i canali «HSF» della rete 9N (2018), cioè i punti lungo la fibra.
 *  2. Un geofono della stessa rete (componente verticale «HHZ»).
 *  3. Il terremoto dal catalogo INGV: magnitudo 2,2 del 12 settembre 2018, vicino a Ragalna.
 *
 * Il calcolo è nostro: togliamo le vibrazioni più lente di 2 Hz e più rapide di 15 Hz, teniamo un valore ogni 20
 * millisecondi e portiamo ogni traccia alla stessa altezza massima. Le due misure hanno unità diverse (il cavo
 * misura quanto si allunga, il geofono quanto si muove il suolo): si confrontano i tempi e le forme, non le
 * grandezze.
 *
 * Dati: Jousset e altri (2022), GFZ Data Services, https://doi.org/10.14470/4A7563971328, CC BY 4.0.
 *
 * Scrive src/data/learn/fibra.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { leggiMiniseed } from './lib/miniseed.mjs';

const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'fibra.json');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const GEOFON = 'https://geofon.gfz.de/fdsnws';
const FINESTRA = 'start=2018-09-12T09:23:24&end=2018-09-12T09:23:49';
const EVENTO = '20655981';
const SISMOMETRO = 'C671';
const HZ_USCITA = 50;
const SECONDI = 16;

async function scarica(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok || res.status === 204) throw new Error(`${url}: risposta ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

const [fileCavo, fileSismo] = process.argv.slice(2);
const cavo = leggiMiniseed(fileCavo ? fs.readFileSync(fileCavo) : await scarica(`${GEOFON}/dataselect/1/query?net=9N&cha=HSF&${FINESTRA}`));
const sismo = leggiMiniseed(fileSismo ? fs.readFileSync(fileSismo) : await scarica(`${GEOFON}/dataselect/1/query?net=9N&cha=HHZ&${FINESTRA}`));

const riga = (await scarica(`https://webservices.ingv.it/fdsnws/event/1/query?eventid=${EVENTO}&format=text`))
  .toString('utf8')
  .split(/\r?\n/)[1]
  .split('|');
const terremoto = {
  id: Number(EVENTO),
  ora: riga[1].slice(0, 19),
  lat: Number(riga[2]),
  lon: Number(riga[3]),
  profondita: Number(riga[4]),
  tipo: riga[9],
  magnitudo: Number(riga[10]),
  luogo: riga[12],
};
const origine = Date.parse(`${riga[1].slice(0, 23)}Z`);

const posizioni = new Map(
  (await scarica(`${GEOFON}/station/1/query?net=9N&starttime=2018-09-12&endtime=2018-09-13&level=channel&format=text`))
    .toString('utf8')
    .split(/\r?\n/)
    .slice(1)
    .filter(Boolean)
    .map((l) => l.split('|'))
    .map((c) => [`${c[1]}.${c[3]}`, { lat: Number(c[4]), lon: Number(c[5]) }]),
);
const metri = (a, b) => Math.hypot((a.lat - b.lat) * 111200, (a.lon - b.lon) * 111200 * Math.cos((a.lat * Math.PI) / 180));

/** Filtro di Butterworth del secondo ordine, passato avanti e indietro perché non sposti i tempi. */
function filtra(x, hz, taglio, alto) {
  const k = Math.tan((Math.PI * taglio) / hz);
  const n = 1 / (1 + Math.SQRT2 * k + k * k);
  const b0 = alto ? n : k * k * n;
  const b1 = alto ? -2 * b0 : 2 * b0;
  const a1 = 2 * (k * k - 1) * n;
  const a2 = (1 - Math.SQRT2 * k + k * k) * n;
  const passa = (s) => {
    const y = new Array(s.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < s.length; i++) {
      y[i] = b0 * s[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = s[i]; y2 = y1; y1 = y[i];
    }
    return y;
  };
  return passa(passa(x).reverse()).reverse();
}

/** I secondi 0–SECONDI dopo l'origine, filtrati, un valore ogni 20 ms, da -100 a 100. */
function traccia(mappa, chiave) {
  const tratti = [...(mappa.get(chiave) ?? [])].sort((a, b) => a.inizio - b.inizio);
  if (!tratti.length) throw new Error(`Manca ${chiave}.`);
  const { hz, inizio } = tratti[0];
  const x = [];
  for (const t of tratti) {
    const scarto = t.inizio - (inizio + (x.length * 1000) / hz);
    if (Math.abs(scarto) > 5) throw new Error(`${chiave}: buco di ${Math.round(scarto)} ms nella registrazione.`);
    for (const v of t.campioni) x.push(v);
  }
  const media = x.reduce((a, v) => a + v, 0) / x.length;
  const y = filtra(filtra(x.map((v) => v - media), hz, 2, true), hz, 15, false);
  const passo = hz / HZ_USCITA;
  const primo = Math.round(((origine - inizio) * hz) / 1000);
  if (primo < 0 || primo + SECONDI * hz > y.length) throw new Error(`${chiave}: la finestra esce dalla registrazione.`);
  const v = Array.from({ length: SECONDI * HZ_USCITA }, (_, i) => y[primo + i * passo]);
  const max = Math.max(...v.map(Math.abs));
  return v.map((a) => Math.round((a / max) * 100));
}

const canali = [...cavo.keys()].sort();
const sismoPos = posizioni.get(`${SISMOMETRO}.HHZ`);
const vicino = canali.reduce((m, k) => (metri(posizioni.get(k), sismoPos) < metri(posizioni.get(m), sismoPos) ? k : m));
const QUANTI = 12;
const scelti = Array.from({ length: QUANTI }, (_, i) => canali[Math.round((i * (canali.length - 1)) / (QUANTI - 1))]);

const json = {
  titolo: 'Etna, 12 settembre 2018: lo stesso terremoto su un cavo in fibra ottica e su un geofono',
  fonte: 'Jousset e altri (2022), GFZ Data Services, CC BY 4.0; terremoto dal catalogo INGV',
  scaricato: new Date().toISOString().slice(0, 10),
  doi: 'https://doi.org/10.14470/4A7563971328',
  terremoto,
  distanzaKm: Math.round(metri(terremoto, sismoPos) / 1000),
  canali: canali.length,
  hz: HZ_USCITA,
  secondi: SECONDI,
  sismometro: { stazione: SISMOMETRO, v: traccia(sismo, `${SISMOMETRO}.HHZ`) },
  vicino: { canale: Number(vicino.split('.')[0]), metriDalSismometro: Math.round(metri(posizioni.get(vicino), sismoPos)), v: traccia(cavo, vicino) },
  lungoIlCavo: scelti.map((k) => ({ canale: Number(k.split('.')[0]), v: traccia(cavo, k) })),
};

fs.writeFileSync(OUT, JSON.stringify(json));
let lungo = 0;
for (let i = 1; i < canali.length; i++) lungo += metri(posizioni.get(canali[i - 1]), posizioni.get(canali[i]));
console.log(JSON.stringify(terremoto), 'distanza', json.distanzaKm, 'km');
console.log('canali', canali.length, 'lunghezza dalle coordinate', Math.round(lungo), 'm');
console.log('vicino', vicino, json.vicino.metriDalSismometro, 'm dal geofono');
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB`);
