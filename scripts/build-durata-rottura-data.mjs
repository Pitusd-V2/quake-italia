/**
 * Dati della figura «Quanto dura la rottura» (articolo «Quanto dura un terremoto?»).
 * Uso: SCARDEC_DIR=<cartella> node scripts/build-durata-rottura-data.mjs
 *
 * Fonte: il database SCARDEC delle funzioni sorgente (Vallée e Douet 2016, IPGP, Parigi):
 * https://scardec.projects.sismo.ipgp.fr/ — l'archivio completo «sourcefunction_archive_all.tar.bz2» (circa 32 MB,
 * terremoti di magnitudo 5,8 circa o più nel mondo dal 1992 al 2024). Va scaricato ed estratto a mano in una cartella
 * (tar -xjf sourcefunction_archive_all.tar.bz2 --wildcards '*fctmoysource_*'), che si passa con SCARDEC_DIR.
 * Non ridistribuiamo i dati: la pagina non indica una licenza per i dati, quindi pubblichiamo solo i valori calcolati.
 *
 * Ogni file «fctmoysource_*» ha due righe d'intestazione (data e posizione; profondità, momento sismico, Mw, meccanismi)
 * e poi la funzione sorgente media: tempo in secondi e tasso di rilascio del momento sismico (N·m/s).
 *
 * Cosa calcoliamo noi (non è un risultato pubblicato da SCARDEC): la durata della rottura come l'intervallo tra il primo
 * e l'ultimo istante in cui il tasso di momento supera il 10% del suo massimo. Con altre soglie le durate cambiano un po'
 * (con soglie più basse si allungano), ma non l'andamento con la magnitudo. Per ogni fascia di magnitudo di 0,2 diamo la
 * durata tipica (mediana) e la fascia in cui cadono 8 durate su 10 (dal 10° al 90° percentile); i terremoti italiani e
 * alcuni grandi terremoti noti sono riportati uno per uno.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.env.SCARDEC_DIR;
if (!DIR) throw new Error('Manca SCARDEC_DIR: la cartella con l’archivio SCARDEC estratto (vedi il commento in cima).');
const OUT = new URL('../src/data/learn/durata-rottura.json', import.meta.url);
const SOGLIA = 0.1;
const FASCIA = 0.2;

/** Terremoti da mostrare uno per uno: cartella SCARDEC → nome breve. Italia e alcuni grandi terremoti noti. */
const NOTI = {
  '19970926_094026_CENTRAL_ITALY': { nome: 'Colfiorito 1997', italia: true },
  '20090406_013239_CENTRAL_ITALY': { nome: 'L’Aquila 2009', italia: true },
  '20120520_020352_NORTHERN_ITALY': { nome: 'Emilia 2012', italia: true },
  '20160824_013632_CENTRAL_ITALY': { nome: 'Amatrice 2016', italia: true },
  '20161030_064018_CENTRAL_ITALY': { nome: 'Norcia 2016', italia: true },
  '20110311_054624_NEAR_EAST_COAST_OF_HONSHU__JAPAN': { nome: 'Giappone 2011', italia: false },
  '20100227_063411_NEAR_COAST_OF_CENTRAL_CHILE': { nome: 'Cile 2010', italia: false },
  '20230206_011734_TURKEY': { nome: 'Turchia 2023', italia: false },
};

function leggi(file) {
  const righe = fs.readFileSync(file, 'utf8').split('\n').filter((l) => l.trim());
  const [, , , , , , lat, lon] = righe[0].trim().split(/\s+/).map(Number);
  const [prof, , mw] = righe[1].trim().split(/\s+/).map(Number);
  const stf = righe.slice(2).map((l) => l.trim().split(/\s+/).map(Number));
  const max = Math.max(...stf.map((r) => r[1]));
  const sopra = stf.filter((r) => r[1] >= SOGLIA * max);
  const durata = sopra[sopra.length - 1][0] - sopra[0][0];
  return { lat, lon, prof, mw, durata };
}

function trovaFile(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...trovaFile(p));
    else if (e.name.startsWith('fctmoysource_')) out.push(p);
  }
  return out;
}

const tutti = [];
const noti = [];
for (const file of trovaFile(DIR)) {
  const id = path.basename(file).replace('fctmoysource_', '');
  const t = leggi(file);
  if (!Number.isFinite(t.mw) || !Number.isFinite(t.durata) || t.durata <= 0) continue;
  tutti.push(t);
  if (NOTI[id]) noti.push({ id, ...NOTI[id], anno: Number(id.slice(0, 4)), mw: Math.round(t.mw * 10) / 10, durata: Math.round(t.durata) });
}
const mancanti = Object.keys(NOTI).filter((id) => !noti.some((n) => n.id === id));
if (mancanti.length) throw new Error(`Terremoti noti non trovati nell'archivio: ${mancanti.join(', ')}`);

const percentile = (ordinati, p) => ordinati[Math.floor(p * (ordinati.length - 1))];
const fasce = [];
const minimo = Math.floor(Math.min(...tutti.map((t) => t.mw)) / FASCIA) * FASCIA;
for (let da = minimo; da < 9.4; da += FASCIA) {
  const d = tutti.filter((t) => t.mw >= da - 1e-9 && t.mw < da + FASCIA - 1e-9).map((t) => t.durata).sort((a, b) => a - b);
  if (d.length < 10) continue; // troppo pochi per una fascia: restano solo come punti noti, se lo sono
  const r = (x) => Math.round(x * 10) / 10;
  fasce.push({ da: r(da), a: r(da + FASCIA), terremoti: d.length, p10: r(percentile(d, 0.1)), mediana: r(percentile(d, 0.5)), p90: r(percentile(d, 0.9)) });
}

const out = {
  titolo: 'Durata della rottura dei terremoti nel mondo secondo la magnitudo (1992–2024, magnitudo 5,8 circa o più)',
  fonte: 'Database SCARDEC delle funzioni sorgente (Vallée e Douet 2016), IPGP — elaborazione di Quake Italia',
  url: 'https://scardec.projects.sismo.ipgp.fr/',
  doi: 'https://doi.org/10.1016/j.pepi.2016.05.012',
  soglia: SOGLIA,
  terremoti: tutti.length,
  fasce,
  noti: noti.sort((a, b) => a.mw - b.mw).map(({ id, ...n }) => n),
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`${tutti.length} terremoti, ${fasce.length} fasce`);
for (const f of fasce) console.log(`Mw ${f.da}–${f.a}: ${f.terremoti} terremoti, mediana ${f.mediana} s (8 su 10 tra ${f.p10} e ${f.p90} s)`);
for (const n of out.noti) console.log(`${n.nome}: Mw ${n.mw}, ${n.durata} s`);
