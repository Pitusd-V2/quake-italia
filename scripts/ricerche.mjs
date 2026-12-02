/**
 * Il rapporto sulle ricerche: cosa cercano le persone che trovano Quake Italia su Google, e cosa possiamo migliorare.
 *
 *   npm run ricerche                       usa l'ultimo .zip nella cartella ricerche/
 *   npm run ricerche -- percorso/file.zip  oppure un file preciso (o una cartella con i CSV già estratti)
 *
 * Il file si scarica da Search Console: Rendimento → Risultati di ricerca → Esporta → Scarica CSV (uno .zip con
 * Query.csv, Pagine.csv, Date.csv…). La cartella ricerche/ non va nella repo: sono dati del sito, non del progetto.
 *
 * Scrive ricerche/rapporto-AAAA-MM-GG.md con quattro elenchi:
 *  1. quasi in prima pagina: ricerche in posizione media tra 8 e 20 (basta poco per salire);
 *  2. viste ma poco cliccate: in alto nei risultati, ma quasi nessuno clicca (titolo o descrizione da rivedere?);
 *  3. domande senza un articolo: nessun articolo parla davvero di quello che è stato cercato (idee per scriverne);
 *  4. le pagine: clic, impressioni e posizione di ognuna.
 * Per capire se un articolo «risponde» usa lo stesso motore della ricerca del sito (src/learn/searchEngine.ts).
 * Non manda niente a nessuno: legge un file e scrive un file.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { buildTexts, readArticles } from '../plugins/articoli.ts';
import { buildIndex, search, stems } from '../src/learn/searchEngine.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
export const DIR = path.join(ROOT, 'ricerche');

/* ---------- Leggere l'export di Search Console ---------- */

/** Legge i file di uno zip (metodo «stored» o «deflate»). Come scripts/build-antisismica-data.mjs. */
function unzip(buf) {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('il file non è uno zip valido');
  const voci = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = {};
  for (let i = 0; i < voci; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('indice dello zip non valido');
    const metodo = buf.readUInt16LE(p + 10);
    const compresso = buf.readUInt32LE(p + 20);
    const nLen = buf.readUInt16LE(p + 28);
    const eLen = buf.readUInt16LE(p + 30);
    const cLen = buf.readUInt16LE(p + 32);
    const locale = buf.readUInt32LE(p + 42);
    const nome = buf.toString('utf8', p + 46, p + 46 + nLen);
    const inizio = locale + 30 + buf.readUInt16LE(locale + 26) + buf.readUInt16LE(locale + 28);
    const dati = buf.subarray(inizio, inizio + compresso);
    if (metodo === 0) files[nome] = dati.toString('utf8');
    else if (metodo === 8) files[nome] = zlib.inflateRawSync(dati).toString('utf8');
    p += 46 + nLen + eLen + cLen;
  }
  return files;
}

/** Un CSV (virgole, campi tra virgolette con "" per le virgolette) → righe di campi. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  row.push(field);
  if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

/** «1.234», «3,5», «12,34%», «7.5» → numero. Search Console scrive i numeri secondo la lingua dell'account. */
export function num(v) {
  let s = String(v ?? '').trim().replace('%', '').replace(/\s/g, '');
  if (s === '') return 0;
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Le tabelle dell'export, riconosciute dalla prima colonna dell'intestazione (in italiano o in inglese):
 * query, pagine, date. Ogni riga: { chiave, clic, impressioni, ctr (0–1), posizione }.
 */
export function readExport(files) {
  const out = { query: null, pagine: null, date: null };
  for (const [nome, text] of Object.entries(files)) {
    if (!/\.csv$/i.test(nome)) continue;
    const [head, ...rows] = parseCsv(text);
    if (!head) continue;
    const first = head[0].toLowerCase();
    const kind = /query/.test(first) ? 'query' : /pagin|page/.test(first) ? 'pagine' : /^dat[ae]/.test(first) ? 'date' : null;
    if (!kind) continue;
    const col = (re) => head.findIndex((h) => re.test(h.toLowerCase()));
    const c = { clic: col(/clic/), imp: col(/impress/), ctr: col(/ctr/), pos: col(/posiz|position/) };
    if (Object.values(c).some((i) => i < 0)) throw new Error(`${nome}: colonne inattese (${head.join(', ')})`);
    out[kind] = rows.map((r) => {
      const ctr = num(r[c.ctr]);
      return { chiave: r[0], clic: num(r[c.clic]), impressioni: num(r[c.imp]), ctr: /%/.test(r[c.ctr]) || ctr > 1 ? ctr / 100 : ctr, posizione: num(r[c.pos]) };
    });
  }
  if (!out.query) throw new Error('nell’export non trovo la tabella delle query (Query.csv)');
  return out;
}

/* ---------- Gli articoli, con lo stesso motore della ricerca del sito ---------- */

/** Quanto vale trovare la parola in ogni posto (come src/learn/search.ts, solo per gli articoli). */
const W = { title: 10, keywords: 8, subtitle: 6, headings: 4, summary: 4, body: 1 };

export function articleIndex() {
  const { articles } = readArticles();
  const texts = buildTexts(articles);
  return buildIndex(
    articles.map((a) => {
      const t = texts.find((x) => x.slug === a.slug);
      return {
        item: { slug: a.slug, titolo: a.titolo },
        fields: [
          { text: a.titolo, weight: W.title },
          { text: [...a.paroleChiave, a.domanda].join(' · '), weight: W.keywords },
          { text: a.sottotitolo, weight: W.subtitle },
          { text: [...a.glossario.map((g) => g.termine), ...(t?.sezioni ?? []).map((s) => s.titolo ?? '')].join(' · '), weight: W.headings },
          { text: a.riassunto.join('\n'), weight: W.summary },
          ...(t?.sezioni ?? []).map((s) => ({ text: s.testo, weight: W.body })),
        ],
      };
    }),
  );
}

/**
 * Un articolo risponde alla ricerca? «sì» se contiene tutte le parole cercate e in media nei posti che contano
 * (titolo, parole chiave, riassunto, titoli dei paragrafi); «solo nel testo» se le parole ci sono ma sparse nel testo;
 * «no» se nessun articolo le contiene tutte.
 */
export function answerFor(index, q) {
  const n = new Set(stems(q)).size;
  if (!n) return { stato: 'no' };
  const best = search(index, q, 5).hits.find((h) => h.matched === n);
  if (!best) return { stato: 'no' };
  return { stato: best.score / n >= W.summary ? 'sì' : 'solo nel testo', articolo: best.item };
}

/* ---------- Il rapporto ---------- */

const pct = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
const pos = (x) => x.toFixed(1).replace('.', ',');
const cell = (s) => String(s).replace(/\|/g, '\\|');
const link = (a) => (a ? `[${cell(a.titolo)}](/capire/${a.slug})` : '—');

/**
 * Le quattro liste. `minImp`: le ricerche con meno impressioni non bastano per dire niente (con pochi dati si abbassa).
 */
export function analyze(data, index, { minImp = 5 } = {}) {
  const q = data.query.filter((r) => r.impressioni >= minImp).map((r) => ({ ...r, risposta: answerFor(index, r.chiave) }));
  const byImp = (a, b) => b.impressioni - a.impressioni;
  return {
    quasi: q.filter((r) => r.posizione >= 8 && r.posizione <= 20).sort(byImp),
    pocoCliccate: q.filter((r) => r.posizione < 8 && r.impressioni >= Math.max(minImp, 20) && r.ctr < 0.02).sort(byImp),
    senzaArticolo: q.filter((r) => r.risposta.stato !== 'sì').sort(byImp),
    pagine: [...(data.pagine ?? [])].sort(byImp),
    // I totali veri vengono dalla tabella dei giorni: quella delle query non elenca le ricerche rare, che Google nasconde.
    totale: {
      query: data.query.length,
      clic: (data.date ?? data.query).reduce((s, r) => s + r.clic, 0),
      impressioni: (data.date ?? data.query).reduce((s, r) => s + r.impressioni, 0),
      clicElencati: data.query.reduce((s, r) => s + r.clic, 0),
      giorni: data.date?.length ?? null,
      dal: data.date?.map((r) => r.chiave).sort()[0] ?? null,
      al: data.date?.map((r) => r.chiave).sort().at(-1) ?? null,
    },
    minImp,
  };
}

export function report(a, oggi) {
  const t = a.totale;
  const out = [
    `# Rapporto sulle ricerche — ${oggi}`,
    '',
    t.dal ? `Dati di Search Console dal ${t.dal} al ${t.al} (${t.giorni} giorni).` : 'Dati di Search Console (periodo non indicato nell’export).',
    `In tutto ${t.impressioni} volte nei risultati e ${t.clic} clic. Google elenca ${t.query} ricerche diverse, che portano ${t.clicElencati} di quei clic: le altre sono troppo rare e le nasconde. Negli elenchi solo le ricerche viste almeno ${a.minImp} volte.`,
    '',
    'Attenzione: Google mostra solo una parte delle ricerche (quelle troppo rare le nasconde per privacy) e le posizioni sono medie: cambiano da persona a persona e da giorno a giorno. Servono a scegliere cosa guardare, non sono voti.',
    '',
    '## 1. Quasi in prima pagina',
    '',
    'Posizione media tra 8 e 20: basta poco per salire. Si migliora l’articolo che risponde (più chiaro, più completo, con la domanda nel titolo o nel riassunto).',
    '',
  ];
  const table = (rows, cols) => {
    if (!rows.length) return ['Nessuna, per ora.', ''];
    return [`| ${cols.map((c) => c[0]).join(' | ')} |`, `| ${cols.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${cols.map((c) => c[1](r)).join(' | ')} |`), ''];
  };
  const base = [
    ['Ricerca', (r) => cell(r.chiave)],
    ['Impressioni', (r) => r.impressioni],
    ['Clic', (r) => r.clic],
    ['Posizione', (r) => pos(r.posizione)],
  ];
  out.push(...table(a.quasi, [...base, ['Articolo che risponde', (r) => (r.risposta.stato === 'sì' ? link(r.risposta.articolo) : `nessuno (${r.risposta.stato})`)]]));
  out.push(
    '## 2. Viste ma poco cliccate',
    '',
    'Tra i primi risultati, ma con meno del 2% di clic: forse il titolo o la descrizione che Google mostra non dicono abbastanza. Va guardato il risultato su Google, a mano.',
    '',
    ...table(a.pocoCliccate, [...base, ['CTR', (r) => pct(r.ctr)]]),
    '## 3. Domande senza un articolo',
    '',
    'Nessun articolo parla davvero di questo («no»), oppure se ne parla solo di passaggio nel testo («solo nel testo»). Sono idee per i prossimi articoli o per un paragrafo in più: prima di scrivere, va controllato che il tema sia nella linea del sito (niente previsioni, fonti vere).',
    '',
    ...table(a.senzaArticolo, [...base, ['Oggi', (r) => (r.risposta.stato === 'no' ? 'nessun articolo' : `solo nel testo di ${link(r.risposta.articolo)}`)]]),
    '## 4. Le pagine',
    '',
    ...table(a.pagine.map((p) => ({ ...p, pagina: p.chiave.replace(/^https?:\/\/[^/]+/, '') || '/' })), [
      ['Pagina', (r) => cell(r.pagina)],
      ['Impressioni', (r) => r.impressioni],
      ['Clic', (r) => r.clic],
      ['CTR', (r) => pct(r.ctr)],
      ['Posizione', (r) => pos(r.posizione)],
    ]),
  );
  return out.join('\n');
}

/* ---------- Riga di comando ---------- */

function loadInput(arg) {
  let input = arg;
  if (!input) {
    if (!fs.existsSync(DIR)) throw new Error('manca la cartella ricerche/: crea la cartella e mettici l’export di Search Console (.zip)');
    const zips = fs.readdirSync(DIR).filter((f) => f.toLowerCase().endsWith('.zip')).map((f) => path.join(DIR, f));
    if (!zips.length) throw new Error('nella cartella ricerche/ non c’è nessun .zip esportato da Search Console');
    input = zips.sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs)[0];
  }
  if (fs.statSync(input).isDirectory()) {
    return Object.fromEntries(fs.readdirSync(input).filter((f) => f.endsWith('.csv')).map((f) => [f, fs.readFileSync(path.join(input, f), 'utf8')]));
  }
  return unzip(fs.readFileSync(input));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const minArg = args.find((x) => x.startsWith('--min='));
  const file = args.find((x) => !x.startsWith('--'));
  try {
    const data = readExport(loadInput(file));
    const minImp = minArg ? Number(minArg.slice(6)) : data.query.length < 200 ? 2 : 5;
    const oggi = new Date().toISOString().slice(0, 10);
    const text = report(analyze(data, articleIndex(), { minImp }), oggi);
    fs.mkdirSync(DIR, { recursive: true });
    const out = path.join(DIR, `rapporto-${oggi}.md`);
    fs.writeFileSync(out, `${text}\n`);
    console.log(text);
    console.log(`\nScritto in ${path.relative(ROOT, out)}`);
  } catch (e) {
    console.error(`Rapporto non riuscito: ${e.message}`);
    process.exit(1);
  }
}
