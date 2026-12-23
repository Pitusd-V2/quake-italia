/**
 * Dati della figura dell'articolo «Il piano di protezione civile del tuo Comune».
 *
 *   node scripts/build-piani-data.mjs percorso/pagina.html
 *
 * La pagina è «Piani di protezione civile comunali: dati di dettaglio» del Dipartimento della Protezione Civile,
 * salvata com'è:
 *   https://servizio-nazionale.protezionecivile.gov.it/it/approfondimento/piani-di-protezione-civile-comunali-dati-di-dettaglio/
 * (la versione inglese della stessa pagina era ferma a dati più vecchi: usare quella italiana).
 *
 * Dati: Dipartimento della Protezione Civile, CC BY 4.0 (note legali del sito).
 *
 * Scrive src/data/learn/piani.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const [PAGINA] = process.argv.slice(2);
if (!PAGINA || !fs.existsSync(PAGINA)) {
  console.error('Uso: node scripts/build-piani-data.mjs <pagina.html>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'piani.json');
const URL_PAGINA =
  'https://servizio-nazionale.protezionecivile.gov.it/it/approfondimento/piani-di-protezione-civile-comunali-dati-di-dettaglio/';

const html = fs.readFileSync(PAGINA, 'utf8');
const pulisci = (c) =>
  c
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;|&#x27;|&rsquo;/g, '’')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/'/g, '’');

const righe = [...html.matchAll(/<tr[\s\S]*?<\/tr>/g)]
  .map((m) => [...m[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => pulisci(c[1])))
  .filter((c) => c.length === 4 && /^\d+$/.test(c[1]) && /^\d+$/.test(c[2]));
const tutte = righe.map(([nome, comuni, conPiano]) => ({ nome, comuni: Number(comuni), conPiano: Number(conPiano) }));
const totale = tutte.find((r) => r.nome === 'TOTALE');
const regioni = tutte.filter((r) => r !== totale);
if (!totale || regioni.length !== 21) throw new Error(`Righe lette: ${regioni.length}, attese 21 più il totale.`);
for (const k of ['comuni', 'conPiano']) {
  const somma = regioni.reduce((s, r) => s + r[k], 0);
  if (somma !== totale[k]) throw new Error(`La somma di «${k}» è ${somma}, il totale dichiarato è ${totale[k]}.`);
}
const data = /Ultimo aggiornamento:\s*(?:<[^>]+>\s*)*([^<]+)/.exec(html)?.[1].replace(/&nbsp;/g, ' ').trim();
if (!data) throw new Error('Nella pagina non c’è la data dell’ultimo aggiornamento.');

const json = {
  titolo: 'Comuni con un piano di protezione civile, per regione',
  fonte: 'Dipartimento della Protezione Civile, CC BY 4.0',
  url: URL_PAGINA,
  aggiornamento: data,
  scaricato: new Date().toISOString().slice(0, 10),
  totale: { comuni: totale.comuni, conPiano: totale.conPiano },
  regioni,
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`Aggiornamento: ${data}. ${totale.conPiano} su ${totale.comuni}.`);
for (const r of regioni) console.log(`${r.nome}: ${r.conPiano}/${r.comuni}`);
