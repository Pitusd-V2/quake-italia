/**
 * Dati della figura sui precursori: quante volte «indovina» chi annuncia a caso un terremoto in Italia.
 *
 *   node scripts/build-indovinare-data.mjs
 *
 * Catalogo INGV (CC BY 4.0): le scosse di magnitudo 4 o più dal 2006 al 2025 in un rettangolo che contiene l'Italia.
 * Il ventennio è diviso in finestre uguali e consecutive (1, 7 e 30 giorni) e si contano quelle con almeno una scossa.
 * Scrive src/data/learn/indovinare.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'indovinare.json');
const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const [DA, FINO] = [2006, 2025];
const rettangolo = { minLat: 36, maxLat: 47.5, minLon: 6.5, maxLon: 18.8 };

const url = `https://webservices.ingv.it/fdsnws/event/1/query?starttime=${DA}-01-01&endtime=${FINO}-12-31T23:59:59&minlat=${rettangolo.minLat}&maxlat=${rettangolo.maxLat}&minlon=${rettangolo.minLon}&maxlon=${rettangolo.maxLon}&minmag=4&format=text`;
const res = await fetch(url, { headers: { 'User-Agent': UA } });
if (!res.ok) throw new Error(`Catalogo INGV: risposta ${res.status}`);
const scosse = (await res.text())
  .split(/\r?\n/)
  .slice(1)
  .filter(Boolean)
  .map((l) => l.split('|'))
  .map((c) => ({ quando: Date.parse(`${c[1].slice(0, 19)}Z`), m: Number(c[10]) }));

const inizio = Date.parse(`${DA}-01-01T00:00:00Z`);
const fine = Date.parse(`${FINO + 1}-01-01T00:00:00Z`);
const conta = (giorni, soglia) => {
  const passo = giorni * 86400000;
  const finestre = Math.floor((fine - inizio) / passo);
  const piene = new Set();
  for (const s of scosse) {
    const k = Math.floor((s.quando - inizio) / passo);
    if (s.m >= soglia && k < finestre) piene.add(k);
  }
  return { finestre, conScossa: piene.size };
};

const json = {
  titolo: 'Indovinare a caso un terremoto in Italia',
  fonte: 'Catalogo dei terremoti INGV, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  url,
  da: DA,
  fino: FINO,
  rettangolo,
  totale4: scosse.length,
  totale5: scosse.filter((s) => s.m >= 5).length,
  attese: [1, 7, 30].map((giorni) => ({ giorni, m4: conta(giorni, 4), m5: conta(giorni, 5) })),
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log('M4+', json.totale4, 'M5+', json.totale5);
for (const a of json.attese) console.log(a.giorni, 'giorni: M4', `${a.m4.conScossa}/${a.m4.finestre}`, 'M5', `${a.m5.conScossa}/${a.m5.finestre}`);
