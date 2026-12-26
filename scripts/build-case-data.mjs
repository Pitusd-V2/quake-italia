/**
 * Dati della figura sugli edifici: di che cosa sono fatte e quando sono state costruite le case italiane.
 *
 *   node scripts/build-case-data.mjs <cartella «Sezioni di Censimento» di dati-cpa_2011.zip>
 *
 * Istat, variabili censuarie del Censimento 2011 (CC BY 4.0):
 * https://www.istat.it/storage/cartografia/variabili-censuarie/dati-cpa_2011.zip
 * Somma tutte le sezioni di censimento. Scrive src/data/learn/case.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const cartella = process.argv[2];
if (!cartella || !fs.existsSync(cartella)) {
  console.error('Uso: node scripts/build-case-data.mjs <cartella «Sezioni di Censimento»>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'case.json');
const totali = {};
const file = fs.readdirSync(cartella).filter((f) => /^R\d\d_indicatori_2011_sezioni\.csv$/.test(f));
if (file.length !== 20) throw new Error(`Attesi 20 file regionali, trovati ${file.length}.`);
for (const f of file) {
  const righe = fs.readFileSync(path.join(cartella, f), 'latin1').split(/\r?\n/);
  const colonne = righe[0].split(';');
  for (const riga of righe.slice(1)) {
    if (!riga) continue;
    riga.split(';').forEach((v, i) => {
      if (/^E\d+$/.test(colonne[i])) totali[colonne[i]] = (totali[colonne[i]] ?? 0) + (Number(v) || 0);
    });
  }
}
const voci = (nomi) => nomi.map(([codice, nome]) => ({ nome, edifici: totali[codice] }));
const json = {
  titolo: 'Le case italiane: materiale ed epoca di costruzione (Censimento 2011)',
  fonte: 'Istat, variabili censuarie 2011, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  url: 'https://www.istat.it/storage/cartografia/variabili-censuarie/dati-cpa_2011.zip',
  totale: totali.E3,
  materiale: voci([
    ['E5', 'Muratura portante'],
    ['E6', 'Cemento armato'],
    ['E7', 'Altro (acciaio, legno, misto)'],
  ]),
  epoca: voci([
    ['E8', 'Prima del 1919'],
    ['E9', '1919-1945'],
    ['E10', '1946-1960'],
    ['E11', '1961-1970'],
    ['E12', '1971-1980'],
    ['E13', '1981-1990'],
    ['E14', '1991-2000'],
    ['E15', '2001-2005'],
    ['E16', 'Dopo il 2005'],
  ]),
};
for (const lista of [json.materiale, json.epoca]) {
  const somma = lista.reduce((a, v) => a + v.edifici, 0);
  if (somma !== json.totale) throw new Error(`Le voci sommano ${somma}, il totale è ${json.totale}.`);
}
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(JSON.stringify({ totale: json.totale, materiale: json.materiale, epoca: json.epoca }));
