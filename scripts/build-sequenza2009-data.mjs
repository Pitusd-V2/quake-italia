/**
 * Dati della figura dell'articolo sul processo alla Commissione Grandi Rischi: quante scosse al giorno ci furono
 * vicino all'Aquila nei mesi prima del 6 aprile 2009.
 *
 *   node scripts/build-sequenza2009-data.mjs
 *
 * Catalogo INGV (CC BY 4.0): tutte le scosse localizzate entro 30 km dall'Aquila, dal 1° dicembre 2008 fino alla
 * scossa principale esclusa (6 aprile 2009, 01:32 UTC). I giorni sono quelli dell'ora UTC.
 *
 * Scrive src/data/learn/sequenza2009.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'sequenza2009.json');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const DA = '2008-12-01';
const FINO = '2009-04-06T01:32:00';
const CENTRO = { lat: 42.35, lon: 13.38 };
const RAGGIO_KM = 30;

const url = `https://webservices.ingv.it/fdsnws/event/1/query?starttime=${DA}&endtime=${FINO}&lat=${CENTRO.lat}&lon=${CENTRO.lon}&maxradiuskm=${RAGGIO_KM}&format=text`;
const res = await fetch(url, { headers: { 'User-Agent': UA } });
if (!res.ok) throw new Error(`Catalogo INGV: risposta ${res.status}`);
const scosse = (await res.text())
  .split(/\r?\n/)
  .slice(1)
  .filter(Boolean)
  .map((l) => l.split('|'))
  .map((c) => ({ ora: c[1].slice(0, 19), tipo: c[9], magnitudo: Number(c[10]) }))
  // La scossa principale è delle 01:32:40: il servizio non deve restituirla.
  .filter((s) => s.ora < FINO);
if (scosse.some((s) => s.magnitudo >= 5)) throw new Error('Nella finestra è finita la scossa principale.');

const giorni = [];
for (let t = Date.parse(`${DA}T00:00:00Z`); t <= Date.parse('2009-04-06T00:00:00Z'); t += 86400000) {
  const giorno = new Date(t).toISOString().slice(0, 10);
  const del = scosse.filter((s) => s.ora.startsWith(giorno));
  giorni.push({ giorno, scosse: del.length, massima: del.length ? Math.max(...del.map((s) => s.magnitudo)) : null });
}

const json = {
  titolo: 'L’Aquila: le scosse giorno per giorno prima del 6 aprile 2009',
  fonte: 'Catalogo dei terremoti INGV, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  url,
  raggioKm: RAGGIO_KM,
  riunione: '2009-03-31',
  totale: scosse.length,
  da3: scosse.filter((s) => s.magnitudo >= 3).map((s) => ({ ora: s.ora, tipo: s.tipo, magnitudo: s.magnitudo })).sort((a, b) => a.ora.localeCompare(b.ora)),
  giorni,
};

fs.writeFileSync(OUT, JSON.stringify(json));
const top = [...giorni].sort((a, b) => b.scosse - a.scosse).slice(0, 5);
console.log('scosse', json.totale, 'da magnitudo 3', json.da3.length, 'giorni', giorni.length);
console.log('giorni con più scosse', top.map((g) => `${g.giorno} ${g.scosse}`).join('; '));
console.log('ultimo giorno', JSON.stringify(giorni.at(-1)));
