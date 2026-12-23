/**
 * Dati della figura dell'articolo «Paura, ansia e sonno dopo un terremoto».
 *
 *   node scripts/build-sonno-data.mjs <PMC3572187.xml>
 *
 * Lo studio di Tempesta e altri (2013, PLOS ONE, CC BY) si scarica in XML da Europe PMC:
 *   https://www.ebi.ac.uk/europepmc/webservices/rest/PMC3572187/fullTextXML
 * Leggiamo dalle tabelle 1 e 2 il numero di persone e il punteggio medio del sonno (PSQI) di ogni gruppo. I nomi delle
 * città sono quelli dello studio; le direzioni (est, ovest…) scritte nella tabella 1 non le usiamo, perché alcune non
 * corrispondono alla posizione delle città. Scrive src/data/learn/sonno.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const [XML] = process.argv.slice(2);
if (!XML || !fs.existsSync(XML)) {
  console.error('Uso: node scripts/build-sonno-data.mjs <PMC3572187.xml>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'sonno.json');

const x = fs.readFileSync(XML, 'utf8');
const pulisci = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tabelle = [...x.matchAll(/<table-wrap[ >][\s\S]*?<\/table-wrap>/g)].map((m) => m[0]);
const righe = (t) =>
  [...t.matchAll(/<tr[\s\S]*?<\/tr>/g)].map((r) => [...r[0].matchAll(/<t[hd][^>]*?(?:\/>|>[\s\S]*?<\/t[hd]>)/g)].map((c) => pulisci(c[0])));

/** Nome mostrato per ogni gruppo: le città sono quelle della tabella 1. */
const CITTA = {
  '1-PRE': 'L’Aquila, prima',
  '1-POST': 'L’Aquila, due anni dopo',
  2: 'Avezzano, Teramo, Rieti',
  3: 'Pescara, San Benedetto',
  4: 'Roma, Viterbo',
  5: 'Sora, Cassino, Formia',
  6: 'Perugia, Orvieto, Terni',
  7: 'Vasto, Isernia, Fornelli, Termoli',
};

const gruppi = new Map();
for (const c of righe(tabelle[0])) {
  const m = c[0]?.match(/^Group (1-PRE|1-POST|\d)/);
  if (!m) continue;
  gruppi.set(m[1], { id: m[1], nome: CITTA[m[1]], km: Number.parseInt(c[1], 10), persone: Number(c[2]) });
}
for (const c of righe(tabelle[1])) {
  const m = c[0]?.match(/^Group (1-PRE|1-POST|\d)/);
  if (!m) continue;
  const v = c[1].match(/(\d+\.\d+) \((\d+\.\d+)\)/);
  if (!v) throw new Error(`Punteggio non trovato per il gruppo ${m[1]}.`);
  Object.assign(gruppi.get(m[1]), { punteggio: Number(v[1]), errore: Number(v[2]) });
}
const tutti = [...gruppi.values()];
if (tutti.length !== 8 || tutti.some((g) => !g.punteggio || !g.persone)) throw new Error('Mancano gruppi o numeri: la tabella è cambiata?');
if (gruppi.get('1-POST').punteggio !== 6.33 || gruppi.get('1-PRE').punteggio !== 4.52) throw new Error('I punteggi dell’Aquila non sono quelli attesi.');

const json = {
  titolo: 'Il sonno prima e dopo il terremoto del 2009, e a distanze diverse (PSQI)',
  fonte: 'Tempesta e altri (2013), PLOS ONE 8(2): e55936, CC BY',
  scaricato: new Date().toISOString().slice(0, 10),
  doi: 'https://doi.org/10.1371/journal.pone.0055936',
  /** La soglia dello studio: un punteggio di 5 o più fa pensare a un disturbo del sonno. La scala va da 0 a 21. */
  soglia: 5,
  scala: 21,
  gruppi: tutti,
};
fs.writeFileSync(OUT, JSON.stringify(json));
for (const g of tutti) console.log(`${g.id} ${g.nome}: ${g.km} km, ${g.persone} persone, ${g.punteggio} ± ${g.errore}`);
