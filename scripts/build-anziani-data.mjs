/**
 * Dati della figura dell'articolo «Anziani e persone con disabilità».
 *
 *   node scripts/build-anziani-data.mjs <PMC3541886.xml>
 *
 * Lo studio di Alexander e Magni (2013, PLOS Currents, CC BY 4.0) si scarica in XML da Europe PMC:
 *   https://www.ebi.ac.uk/europepmc/webservices/rest/PMC3541886/fullTextXML
 * La distribuzione completa per età è solo in una figura dello studio: qui prendiamo i numeri scritti nel testo (le
 * vittime e quante in più del previsto nei due gruppi d'età), e lo script si ferma se le frasi non ci sono più.
 * Scrive src/data/learn/anziani.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const [XML] = process.argv.slice(2);
if (!XML || !fs.existsSync(XML)) {
  console.error('Uso: node scripts/build-anziani-data.mjs <PMC3541886.xml>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'anziani.json');

const testo = fs.readFileSync(XML, 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const trova = (re, cosa) => {
  const m = testo.match(re);
  if (!m) throw new Error(`Frase non trovata nello studio: ${cosa}.`);
  return m;
};
const vittime = Number(trova(/covering the (\d+) fatalities/, 'il numero delle vittime')[1]);
const giovani = trova(/20-29 years age-group\. These amount to between (\d+) and (\d+) excess fatalities/, 'i 20–29 anni');
const anziani = trova(/people over the age of 70\. This is in the range (\d+)-(\d+) people/, 'gli ultrasettantenni');
if (vittime !== 308) throw new Error(`Vittime: ${vittime}, attese 308.`);

const json = {
  titolo: 'L’Aquila 2009: vittime in più del previsto in due gruppi d’età',
  fonte: 'Alexander, D. e Magni, M. (2013), PLOS Currents Disasters, CC BY 4.0',
  scaricato: new Date().toISOString().slice(0, 10),
  studio: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3541886/',
  vittime,
  gruppi: [
    { eta: '20–29 anni', minimo: Number(giovani[1]), massimo: Number(giovani[2]) },
    { eta: 'più di 70 anni', minimo: Number(anziani[1]), massimo: Number(anziani[2]) },
  ],
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(JSON.stringify(json.gruppi), vittime);
