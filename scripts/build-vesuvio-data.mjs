/**
 * Dati della figura dell'articolo «Il Vesuvio: cosa prevede il piano di emergenza».
 *
 *   node scripts/build-vesuvio-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. L'elenco della zona rossa e i gemellaggi: Dipartimento della Protezione Civile (direttiva del 14 febbraio
 *     2014), ricopiati dalla pagina del piano. Contenuti del sito del Dipartimento: CC BY 4.0.
 *  2. La posizione di ogni comune: quella del centro abitato nel Database Macrosismico Italiano DBMI15 v4.0 (INGV,
 *     CC BY 4.0). Serve solo per disegnare un punto: non sono i confini della zona rossa.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve per orientarsi.
 *
 * Scrive src/data/learn/vesuvio.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, COSTE] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI) || !COSTE || !fs.existsSync(COSTE)) {
  console.error('Uso: node scripts/build-vesuvio-data.mjs <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'vesuvio.json');
const PAGINA =
  'https://www.protezionecivile.gov.it/it/approfondimento/aggiornamento-del-piano-nazionale-di-protezione-civile-il-vesuvio/';

/**
 * [nome, Regione o Provincia autonoma gemellata, solo una parte?, nome del luogo nel DBMI15 se diverso].
 * Per Napoli il punto è il quartiere di Barra, per Pollena Trocchia la frazione Pollena.
 * «Solo una parte»: per Napoli tre quartieri, per Nola una parte del territorio, per Pomigliano d'Arco un'enclave.
 * La pagina scrive «Trentino Alto Adige»; la tabella lo riporta così.
 */
const COMUNI = [
  ['Boscoreale', 'Calabria'],
  ['Boscotrecase', 'Basilicata'],
  ['Cercola', 'Liguria'],
  ['Ercolano', 'Emilia-Romagna'],
  ['Massa di Somma', 'Molise'],
  ['Napoli', 'Lazio', 'i quartieri di Barra, Ponticelli e San Giovanni a Teduccio', 'Barra'],
  ['Nola', 'Valle d’Aosta', 'una parte del territorio'],
  ['Ottaviano', 'Lazio'],
  ['Palma Campania', 'Friuli-Venezia Giulia'],
  ['Poggiomarino', 'Marche'],
  ['Pollena Trocchia', 'Trentino-Alto Adige', null, 'Pollena'],
  ['Pomigliano d’Arco', 'Veneto', 'l’enclave dentro Sant’Anastasia', "Pomigliano d'Arco"],
  ['Pompei', 'Sardegna'],
  ['Portici', 'Piemonte'],
  ['San Gennaro Vesuviano', 'Umbria'],
  ['San Giorgio a Cremano', 'Toscana'],
  ['San Giuseppe Vesuviano', 'Veneto'],
  ['San Sebastiano al Vesuvio', 'Puglia'],
  ['Sant’Anastasia', 'Veneto', null, "Sant'Anastasia"],
  ['Scafati', 'Sicilia'],
  ['Somma Vesuviana', 'Lombardia'],
  ['Terzigno', 'Abruzzo'],
  ['Torre Annunziata', 'Puglia'],
  ['Torre del Greco', 'Lombardia'],
  ['Trecase', 'Sicilia'],
];
if (COMUNI.length !== 25) throw new Error(`I comuni sono ${COMUNI.length}, attesi 25.`);
/** Il Gran Cono (posizione indicativa del cratere). */
const CRATERE = [40.821, 14.426];

const trovati = new Map();
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['MDPplaceName', 'MDPlat', 'MDPlon', 'MDPprovince', 'MDPmunicipality2015'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  if (!['NA', 'SA'].includes(c[col.MDPprovince])) continue;
  const nome = c[col.MDPplaceName];
  // Il centro del comune ha lo stesso nome del comune; le due eccezioni sono nell'elenco qui sopra.
  if ((nome !== c[col.MDPmunicipality2015] && nome !== 'Barra' && nome !== 'Pollena') || trovati.has(nome)) continue;
  const lat = Number(c[col.MDPlat]);
  const lon = Number(c[col.MDPlon]);
  if (lat > 30 && lon > 5) trovati.set(nome, [lat, lon]);
}

const arr = (v) => Math.round(v * 1000) / 1000;
const mancano = [];
const comuni = COMUNI.map(([nome, regione, parte = null, dbmi = nome]) => {
  const p = trovati.get(dbmi);
  if (!p) mancano.push(dbmi);
  return { nome, regione, parte, luogo: p ? [arr(p[0]), arr(p[1])] : [0, 0] };
});
if (mancano.length) throw new Error(`Senza posizione nel DBMI15: ${mancano.join(', ')}`);

const Q = { minLon: 13.9, maxLon: 15, minLat: 40.4, maxLat: 41.15 };
const dentro = ([lo, la]) => lo >= Q.minLon && lo <= Q.maxLon && la >= Q.minLat && la <= Q.maxLat;
const coste = [];
for (const f of JSON.parse(fs.readFileSync(COSTE, 'utf8')).features) {
  const linee = f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const linea of linee) {
    let tratto = [];
    for (const p of linea) {
      if (dentro(p)) tratto.push([arr(p[0]), arr(p[1])]);
      else {
        if (tratto.length > 1) coste.push(tratto);
        tratto = [];
      }
    }
    if (tratto.length > 1) coste.push(tratto);
  }
}
if (!coste.length) throw new Error('Nessun tratto di costa nel riquadro: il file delle coste è quello giusto?');

const json = {
  titolo: 'Vesuvio: i 25 comuni della zona rossa e le Regioni gemellate',
  fonte: 'Dipartimento della Protezione Civile (CC BY 4.0); posizioni dei comuni dal DBMI15 v4.0, INGV (CC BY 4.0); coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  pagina: PAGINA,
  abitanti: 670000,
  ore: 72,
  cratere: CRATERE,
  comuni,
  coste,
};
fs.writeFileSync(OUT, JSON.stringify(json));
for (const c of comuni) console.log(`${c.nome} → ${c.regione} ${c.luogo}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB, ${coste.length} tratti di costa`);
