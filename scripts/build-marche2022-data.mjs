/**
 * Dati dell'articolo sul terremoto del 9 novembre 2022 al largo delle Marche.
 * Uso: node scripts/build-marche2022-data.mjs     (CACHE_DIR=<cartella> riusa le risposte già scaricate)
 *
 * Fonti:
 * - «Hai Sentito Il Terremoto?» (INGV, www.hsit.it): le intensità per comune calcolate dai questionari per la scossa
 *   Mw 5,5 (evento 33301831). Condizioni dell'INGV: uso informativo e non commerciale, dati non modificati, citazione.
 *   Per questo i gradi restano come sono e non entrano nei dati aperti del sito.
 * - Catalogo dell'INGV (ISIDe, servizio FDSN, CC BY 4.0): le scosse intorno all'epicentro dal 9 novembre all'8 dicembre.
 * - La costa (Natural Earth 1:10 milioni, pubblico dominio) è quella già ritagliata in src/data/learn/irpinia1980.json.
 *
 * Cosa calcoliamo noi: teniamo i comuni con almeno 3 questionari, come le mappe dell'INGV, e contiamo le scosse per
 * giorno. Il riquadro della sequenza (43,70-44,25 N; 13,00-13,70 E) è una scelta nostra.
 */
import fs from 'node:fs';
import path from 'node:path';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/marche2022.json', import.meta.url);
const CACHE = process.env.CACHE_DIR;
if (CACHE) fs.mkdirSync(CACHE, { recursive: true });
const ID = '33301831';
const HSIT = `https://e.hsit.it/${ID}/${ID}_mcs_municipality.json`;
const RIQUADRO = { minlat: '43.7', maxlat: '44.25', minlon: '13.0', maxlon: '13.7' };
const INGV = `https://webservices.ingv.it/fdsnws/event/1/query?${new URLSearchParams({ format: 'text', orderby: 'time-asc', limit: '10000', ...RIQUADRO, starttime: '2022-11-09T00:00:00', endtime: '2022-12-08T23:59:59' })}`;

async function prendi(url, nome) {
  const file = CACHE ? path.join(CACHE, nome) : null;
  if (file && fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${url}: risposta ${res.status}`);
  const testo = await res.text();
  if (file) fs.writeFileSync(file, testo);
  return testo;
}

const scheda = JSON.parse(await prendi(HSIT, 'hsit-marche.json')).Quakes[ID];
const macro = scheda.MacroseismicData;
const tutti = Object.values(macro.MDPs);
const comuni = tutti.filter((c) => c.QuestNumber.Total >= 3);
const sentiti = comuni.filter((c) => c.Value >= 2);
const piuLontano = sentiti.reduce((m, c) => (!m || c.Distance > m.Distance ? c : m), null);
const perGrado = [
  ['non sentita', (v) => v < 2],
  ['da 2 a 2,9', (v) => v >= 2 && v < 3],
  ['da 3 a 3,9', (v) => v >= 3 && v < 4],
  ['da 4 a 4,9', (v) => v >= 4 && v < 5],
  ['5 o più', (v) => v >= 5],
].map(([nome, f]) => ({ nome, comuni: comuni.filter((c) => f(c.Value)).length }));
const NOMI = ['Ancona', 'Pesaro', 'Fano', 'Senigallia', 'Rimini', 'Perugia', 'Bologna', 'Firenze', 'Venezia', 'Roma'];
const esempi = NOMI.map((n) => comuni.find((c) => c.TerritorialUnit.Name === n))
  .filter(Boolean)
  .map((c) => ({ nome: c.TerritorialUnit.Name, grado: c.Value, risposte: c.QuestNumber.Total, km: Math.round(c.Distance) }));

const righe = (await prendi(INGV, 'marche-seq.txt')).trim().split(/\r?\n/).filter((l) => !l.startsWith('#'));
if (righe.length >= 10000) throw new Error('Risposta tagliata al limite del servizio');
const eventi = righe
  .map((r) => r.split('|'))
  .filter((c) => !(c[13] ?? '').trim() || c[13].trim() === 'earthquake')
  .map((c) => ({ tempo: c[1].slice(0, 19), lat: +c[2], lon: +c[3], prof: +c[4], tipoMag: c[9], mag: c[10] === '' ? null : +c[10] }));

const coste = JSON.parse(fs.readFileSync(new URL('../src/data/learn/irpinia1980.json', import.meta.url), 'utf8')).coste;
const dentro = ([lo, la]) => lo >= 9.3 && lo <= 16.2 && la >= 40.8 && la <= 46.6;
const costa = [];
for (const linea of coste) {
  let tratto = [];
  for (const p of linea) {
    if (dentro(p)) tratto.push(p);
    else {
      if (tratto.length > 1) costa.push(tratto);
      tratto = [];
    }
  }
  if (tratto.length > 1) costa.push(tratto);
}

const r3 = (v) => Math.round(v * 1000) / 1000;
const ep = scheda.Parameters.Epicenter;
const out = {
  titolo: 'La scossa del 9 novembre 2022 al largo delle Marche: i questionari e la sequenza',
  fonte: 'INGV, Hai Sentito Il Terremoto (www.hsit.it, doi 10.13127/HSIT); INGV, ISIDe (CC BY 4.0); coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  aggiornatoHsit: macro.Description.TimeLastUpdate.Value.slice(0, 10),
  richieste: [HSIT, INGV],
  riquadro: RIQUADRO,
  epicentro: [ep.Latitude, ep.Longitude],
  risposte: tutti.reduce((s, c) => s + c.QuestNumber.Total, 0),
  comuniConTre: comuni.length,
  comuniSentita: sentiti.length,
  piuLontano: { nome: piuLontano.TerritorialUnit.Name, km: Math.round(piuLontano.Distance), grado: piuLontano.Value },
  perGrado,
  esempi,
  scosse: eventi.length,
  giorni: Array.from({ length: 30 }, (_, i) => {
    const g = new Date(Date.UTC(2022, 10, 9 + i)).toISOString().slice(0, 10);
    return { giorno: g, scosse: eventi.filter((e) => e.tempo.startsWith(g)).length };
  }),
  // [lat, lon, grado]
  comuni: comuni.map((c) => [c.TerritorialUnit.Coordinates.Latitude, c.TerritorialUnit.Coordinates.Longitude, c.Value]),
  // [lat, lon, profondità, magnitudo]
  sequenza: eventi.map((e) => [r3(e.lat), r3(e.lon), e.prof, e.mag]),
  coste: costa,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log('risposte', out.risposte, 'comuni', out.comuniConTre, 'sentita', out.comuniSentita, 'lontano', JSON.stringify(out.piuLontano), 'agg', out.aggiornatoHsit);
console.log(JSON.stringify(perGrado), JSON.stringify(esempi));
console.log('scosse', out.scosse, out.giorni.slice(0, 7).map((g) => g.scosse).join(' '), 'costa', costa.length, (fs.statSync(OUT).size / 1024).toFixed(0), 'KB');
