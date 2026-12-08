/**
 * I dati aperti: prepara public/dati/ per la pagina «Dati aperti» (/dati) e per il caricamento su Zenodo.
 *
 *   npm run dati        riscrive public/dati/ e src/data/openDataFiles.json
 *
 * Legge le raccolte descritte in src/data/openData.ts e i file già pronti in src/data/learn/*.json (li scrivono gli
 * script build-*-data.mjs: questo script non scarica niente e non rifà i conti). Scrive:
 *  - per ogni raccolta con un'elaborazione nostra: la copia del file JSON e le tabelle CSV descritte nel catalogo;
 *  - LEGGIMI.md: la scheda di tutte le raccolte (fonti, cosa abbiamo fatto, limiti, colonne), da caricare su Zenodo;
 *  - copie/: le copie dei file che sono soprattutto un estratto delle fonti (solo per il sito, non per Zenodo);
 *  - src/data/openDataFiles.json: date di download, richieste e pesi dei file, per la pagina (che così non deve
 *    importare i JSON grandi).
 *
 * CSV: UTF-8 senza BOM, separati da virgole, punto per i decimali, prima riga con i nomi delle colonne, campo vuoto =
 * dato assente. Il test src/data/openData.test.ts fa fallire la build se public/dati non è aggiornato.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANALYSES, citationOf, EXTRACTS, latestYear, OPEN_DATA } from '../src/data/openData.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
export const OUT_DIR = path.join(ROOT, 'public', 'dati');
export const MANIFEST = path.join(ROOT, 'src', 'data', 'openDataFiles.json');
const LEARN = path.join(ROOT, 'src', 'data', 'learn');

const config = fs.readFileSync(path.join(ROOT, 'src', 'legal', 'config.ts'), 'utf8');
const SITE = (config.match(/siteUrl:\s*'([^']*)'/)?.[1] ?? '').replace(/\/$/, '');

/** Il file src/data/learn/<id>.json, così com'è (testo) e letto. */
function learnFile(id) {
  const text = fs.readFileSync(path.join(LEARN, `${id}.json`), 'utf8').replace(/\r\n/g, '\n');
  return { text, data: JSON.parse(text) };
}

/* ---------- CSV ---------- */

function cell(v) {
  if (v === null || v === undefined || (typeof v === 'number' && !Number.isFinite(v))) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(columns, rows) {
  const lines = [columns.join(',')];
  rows.forEach((r, i) => {
    if (r.length !== columns.length) throw new Error(`Riga ${i + 1}: ${r.length} valori per ${columns.length} colonne (${columns.join(', ')})`);
    lines.push(r.map(cell).join(','));
  });
  return `${lines.join('\n')}\n`;
}

/** Controlla che la legenda di un file sia proprio l'elenco di colonne del catalogo. */
function sameColumns(legenda, cols, where) {
  if (legenda.join(',') !== cols.join(',')) throw new Error(`${where}: la legenda del file (${legenda.join(', ')}) non è quella del catalogo (${cols.join(', ')})`);
}

const CAT = ['A', 'B', 'C', 'D', 'E'];
const GRUPPI_ANTISISMICA = {
  nonClassificati: 'non classificati fino al 1984',
  nonClassificatiSenzaCampania: 'non classificati fino al 1984, Campania esclusa',
  classificati: 'classificati fino al 1984',
  senzaCategoria: 'comuni nuovi, senza categoria del 1984',
};

/**
 * Le righe di ogni tabella, raccolta per raccolta, nell'ordine delle tabelle del catalogo.
 * Ogni funzione riceve il JSON e l'elenco dei nomi delle colonne.
 */
const TABLES = {
  aumentati: [
    (d, cols) => (sameColumns(d.fdsn.legenda, cols, 'aumentati FDSN'), d.fdsn.anni),
    (d, cols) => (sameColumns(d.horus.legenda, cols, 'aumentati HORUS'), d.horus.anni),
  ],
  'tempo-terremoto': [
    (d) => d.mesi.conteggi.map((n, i) => [i + 1, n, d.mesi.attesi[i]]),
    (d) => {
      const fasce = d.rilevamento.fasce;
      sameColumns(fasce.map((f) => f.fascia), ['meno di 1', 'da 1 a 2', 'da 2 a 3', '3 e più'], 'tempo-terremoto fasce');
      return d.ore.conteggi.map((n, h) => [h, n, ...fasce.map((f) => f.ore[h])]);
    },
    (d) => ['caldo', 'vento'].map((k) => [k, d.meteo[k].n, d.meteo[k].media, d.meteo[k].incertezza95, ...d.meteo[k].quinti]),
    (d) => d.meteo.grandi.map((g) => [g.data, g.ora, g.luogo, g.mag, g.tipoMag, g.tmax24h, g.ventoMedio24h, g.pioggia24h, g.caldo, g.vento]),
  ],
  sito: [
    (d) =>
      ['pga', 'sa1'].flatMap((g) =>
        CAT.map((c) => {
          const f = d.modello[g].fattori[c];
          const n = d.selezione.perCategoria[c];
          return [g, c, f.f, f.lo, f.hi, n.registrazioni, n.stazioni];
        }),
      ),
    (d) => CAT.map((c) => [c, d.dispersione[c].n, d.dispersione[c].p10, d.dispersione[c].p50, d.dispersione[c].p90]),
    (d) =>
      d.robustezza.map((r) => [r.id, r.nome, r.registrazioni, r.terremoti, r.stazioniA, ...CAT.slice(1).map((c) => r.pga[c]), ...CAT.slice(1).map((c) => r.sa1[c])]),
    (d) => (sameColumns(d.scossa.legenda, ['rjbKm', 'pgaCmS2', 'categoria'], 'sito scossa'), d.scossa.punti),
  ],
  intensita: [
    (d) =>
      [['tutti', d.confronto.classi], ['q10', d.confronto.q10], ['soloSentiti', d.confronto.soloSentiti]].flatMap(([sel, classi]) =>
        classi.map((c) => [sel, c.da, c.a, c.terremoti, c.n, c.mediana, c.media, c.sd, c.entro1, c.nonSentitoEntrambi, c.nonSentito, c.rMediana]),
      ),
    (d) => d.eventi.flatMap((e) => e.punti.map((p) => [e.chiave, ...p])),
    (d) => d.eventi.flatMap((e) => e.mediane.map((m) => [e.chiave, m.da, m.a, m.n, m.mediana, m.sentito])),
  ],
  'nomi-scosse': [
    (d) =>
      [[d.correzione.taratura.anni, d.taraturaGruppi], [d.verifica.anni, d.verifica.gruppi]].flatMap(([periodo, gruppi]) =>
        gruppi.map((g) => [periodo, g.gruppo, g.coppie, ...['formula', 'sito', 'piena'].flatMap((f) => [g[f].giusto, g[f].alto, g[f].basso])]),
      ),
    (d) =>
      [[`${d.scelte.nomiDal}–${d.scelte.annoVerifica - 1}`, d.nomi.taratura], [d.verifica.anni, d.nomi.verifica]].flatMap(([periodo, gruppi]) =>
        gruppi.map((g) => [periodo, g.gruppo, g.scosse, ...['prima', 'ora'].flatMap((f) => [g[f].giusto, g[f].alto, g[f].basso])]),
      ),
    (d) => d.profonde.elenco.map((p) => [p.data, p.mag, p.profKm, p.gradoMassimo, p.stima3km]),
  ],
  localizzazione: [
    (d, cols) => d.statistica.confronti.map((c) => cols.map((k) => c[k])),
    (d) => d.esempio.localizzazioni.map((l) => [l.tipo, l.autore, l.dopoSecondi, l.stazioni, l.profKm, l.profIncKm, l.orizIncKm, l.spostamentoKm]),
    (d) => d.esempio.arrivi.map((a) => [a.stazione, a.km, a.P, a.S]),
  ],
  zone: [
    (d) =>
      d.regioni.map((r) => [
        r.nome,
        r.atto?.tipo,
        r.atto?.numero,
        r.atto?.data,
        r.comuni,
        ...r.zone,
        ...r.pop,
        r.popDivisi,
        r.confronto2003?.trovati,
        r.confronto2003?.uguali,
        r.confronto2003?.nonTrovati,
      ]),
    (d) => d.storia.categorie.map((c, i) => [c, d.storia.cat1984[i], d.storia.proposta1998[i], ...d.storia.passaggi[c]]),
  ],
  antisismica: [
    (d) => d.epoche.map((e, i) => [e.nome, d.italia.muratura[i], d.italia.ca[i], d.italia.altro[i], d.italia.tutti[i]]),
    (d) => {
      if (d.epoche.length !== 9) throw new Error('antisismica: le epoche del censimento non sono 9');
      const righe = Object.entries(d.gruppi).map(([k, g]) => {
        if (!GRUPPI_ANTISISMICA[k]) throw new Error(`antisismica: gruppo senza nome leggibile (${k})`);
        return [GRUPPI_ANTISISMICA[k], g.comuni, g.edifici, ...g.epoche];
      });
      return [...righe, ...Object.entries(d.passaggi).map(([k, g]) => [k, g.comuni, g.edifici, ...g.epoche])];
    },
    (d) => d.periodiRitorno.map((p) => [p.classe, p.cu, p.vr, p.tr.SLO, p.tr.SLD, p.tr.SLV, p.tr.SLC]),
  ],
};

/* ---------- Date e richieste ---------- */

/** La data di download: una stringa, o una per fonte ({ fdsn: '…', horus: '…' }). */
const scaricatoOf = (d) => d.scaricato ?? d.compilato ?? null;

/** La prima richiesta che si può rifare (un indirizzo con i parametri), cercata nel file. */
function firstRequest(d) {
  const found = [];
  const walk = (v) => {
    if (found.length) return;
    if (typeof v === 'string') {
      if (/^https:\/\/\S+\?\S+=/.test(v)) found.push(v);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(d.richiesta ?? d.richieste ?? d);
  return found[0] ?? d.url ?? null;
}

const longDate = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dateText = (iso) => longDate.format(new Date(`${iso}T00:00:00Z`));
const NOMI_FONTE = { fdsn: 'catalogo INGV', horus: 'HORUS' };
export function scaricatoText(s) {
  if (!s) return null;
  if (typeof s === 'string') return dateText(s);
  return Object.entries(s).map(([k, v]) => `${NOMI_FONTE[k] ?? k} il ${dateText(v)}`).join(', ');
}

/* ---------- La scheda (LEGGIMI.md) ---------- */

const md = (s) => s.replace(/([\\`*_[\]<>|])/g, '\\$1');
const scriptUrl = (s) => `${OPEN_DATA.repo}/blob/main/${s}`;
const articleUrl = (slug) => `${SITE}/capire/${slug}`;

function readme(manifest) {
  const anno = latestYear(ANALYSES.map((a) => manifest.analisi[a.id].scaricato));
  const out = [
    `# ${OPEN_DATA.titolo}`,
    '',
    `Versione ${OPEN_DATA.versione}. A cura di ${OPEN_DATA.autore} (${SITE}). Licenza dei file: [${OPEN_DATA.licenza.nome}](https://creativecommons.org/licenses/by/4.0/).`,
    '',
    `*In English:* ${ANALYSES.length} small datasets derived from public Italian seismological data (INGV, Civil Protection, ISTAT, ESM, HSIT, Open-Meteo/ERA5): yearly earthquake counts with and without aftershocks, seasonality and weather tests, site amplification factors, felt-intensity versus a prediction equation, an Italian correction of that equation and the shaking levels used to name earthquakes, early versus final locations, seismic zones and population, building stock by era and seismic classification. Each dataset has CSV tables, the full JSON file and the script that rebuilds it. Descriptions are in Italian. Please cite the original data sources listed for each dataset.`,
    '',
    '## Prima di tutto: le fonti',
    '',
    'Questi file non sono dati nuovi. Sono elaborazioni nostre di dati pubblici: cataloghi e banche dati dell’INGV, elenchi',
    'della Protezione Civile e dell’ISTAT, dati meteo di Open-Meteo. **Per i dati grezzi, cita le fonti originali**, elencate',
    'per ogni raccolta qui sotto. Cita questo pacchetto solo per le elaborazioni (conteggi, repliche tolte, incroci, stime).',
    '',
    'Gli articoli di Quake Italia che usano questi dati spiegano cosa vogliono dire, e cosa non vogliono dire.',
    '',
    '## Come citare',
    '',
    md(citationOf(anno, SITE)),
    '',
    'Insieme alle fonti originali della raccolta che usi.',
    '',
    '## Licenza',
    '',
    `I file sono distribuiti con licenza ${OPEN_DATA.licenza.nome}: puoi usarli, anche per lavori tuoi, citando Quake Italia e le fonti`,
    'originali, che hanno a loro volta una licenza CC BY 4.0 (salvo dove è scritto diversamente) e vanno citate.',
    '',
    `Per la raccolta \`tempo-terremoto\` (dati meteo): «Contains modified Copernicus Climate Change Service data [${String(manifest.analisi['tempo-terremoto'].scaricato).slice(0, 4)}]. Neither the`,
    'European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains.»',
    '',
    'Il codice degli script è nel repository del sito, con licenza AGPL-3.0: ' + `${OPEN_DATA.repo}.`,
    '',
    '## Formato dei file',
    '',
    '- **CSV**: UTF-8, valori separati da virgole, punto per i decimali, prima riga con i nomi delle colonne. Un campo vuoto',
    '  vuol dire che il dato non c’è. In Excel: Dati → Da testo/CSV, origine UTF-8, delimitatore virgola.',
    '- **JSON**: il file completo usato dai grafici del sito, con le richieste esatte alle fonti, i parametri e i numeri che',
    '  non stanno nelle tabelle.',
    '- Ogni raccolta si può rifare da zero con il suo script (Node.js 24, nessuna libreria esterna), che scarica gli stessi',
    '  dati dalle fonti. I dati delle fonti possono cambiare nel tempo (revisioni dei cataloghi): conta la data di download.',
    '',
    '## Le raccolte',
  ];
  for (const a of ANALYSES) {
    const m = manifest.analisi[a.id];
    out.push(
      '',
      `### ${md(a.titolo)}`,
      '',
      `Codice: \`${a.id}\` · Articolo: ${articleUrl(a.articolo)}`,
      '',
      md(a.contenuto),
      '',
      '**Fonti dei dati grezzi (da citare):**',
      '',
      ...a.fonti.map((f) => `- ${md(f.nome)} — ${f.url} (licenza: ${md(f.licenza)})`),
      '',
      `**Dati scaricati:** ${scaricatoText(m.scaricato)}.`,
      '',
      '**Cosa abbiamo fatto noi:**',
      '',
      ...a.elaborazione.map((e) => `- ${md(e)}`),
      '',
      '**Limiti da conoscere:**',
      '',
      ...a.limiti.map((e) => `- ${md(e)}`),
      '',
      `**Script:** ${scriptUrl(a.script)}`,
      '',
      `**File:** \`${a.id}.json\` (tutto, comprese le richieste esatte) e ${a.tabelle.length === 1 ? 'una tabella' : `${a.tabelle.length} tabelle`}:`,
    );
    for (const t of a.tabelle) {
      out.push('', `#### \`${t.file}\` — ${md(t.titolo)}`, '');
      if (t.nota) out.push(md(t.nota), '');
      out.push('| Colonna | Significato |', '| --- | --- |', ...t.colonne.map((c) => `| \`${c.nome}\` | ${md(c.descrizione)} |`));
    }
  }
  out.push('');
  return out.join('\n');
}

/* ---------- Tutto insieme ---------- */

/**
 * Tutti i file da scrivere: { 'public/dati/…': testo }, più il manifesto per la pagina.
 * Non scrive niente: lo fa la riga di comando qui sotto (e il test confronta).
 */
export function buildOpenData() {
  const files = new Map();
  const manifest = { analisi: {}, estratti: {} };
  const bytes = (s) => Buffer.byteLength(s, 'utf8');

  for (const a of ANALYSES) {
    const { text, data } = learnFile(a.id);
    const builders = TABLES[a.id];
    if (!builders || builders.length !== a.tabelle.length) throw new Error(`${a.id}: il catalogo ha ${a.tabelle.length} tabelle, lo script ${builders?.length ?? 0}`);
    const entry = { scaricato: scaricatoOf(data), file: [{ nome: `${a.id}.json`, byte: bytes(text) }] };
    files.set(`${a.id}.json`, text);
    a.tabelle.forEach((t, i) => {
      const cols = t.colonne.map((c) => c.nome);
      const csv = toCsv(cols, builders[i](data, cols));
      files.set(t.file, csv);
      entry.file.push({ nome: t.file, byte: bytes(csv), righe: csv.trimEnd().split('\n').length - 1 });
    });
    manifest.analisi[a.id] = entry;
  }
  for (const e of EXTRACTS) {
    const { text, data } = learnFile(e.id);
    const entry = { scaricato: scaricatoOf(data), richiesta: firstRequest(data) };
    if (e.copia) {
      files.set(`copie/${e.id}.json`, text);
      entry.byte = bytes(text);
    }
    manifest.estratti[e.id] = entry;
  }
  files.set('LEGGIMI.md', readme(manifest));
  return { files, manifest: `${JSON.stringify(manifest, null, 2)}\n` };
}

/* ---------- Cosa c'è su Zenodo ---------- */

/** I codici di controllo dei file pubblicati su Zenodo: li scrive `npm run dati:pubblicato` dopo ogni caricamento. */
export const PUBLISHED = path.join(ROOT, 'src', 'data', 'zenodoPublished.json');

/** I file del pacchetto Zenodo (tutto tranne copie/) con il loro md5, lo stesso codice che mostra Zenodo. */
export function zenodoChecksums(files) {
  return Object.fromEntries(
    [...files.entries()]
      .filter(([name]) => !name.startsWith('copie/'))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, text]) => [name, crypto.createHash('md5').update(text, 'utf8').digest('hex')]),
  );
}

/** Le differenze tra i file di oggi e quelli pubblicati: cambiati, nuovi, tolti. */
export function zenodoDiff(published, now) {
  const names = [...new Set([...Object.keys(published), ...Object.keys(now)])].sort();
  return names
    .filter((n) => published[n] !== now[n])
    .map((n) => (!(n in published) ? `${n} (nuovo)` : !(n in now) ? `${n} (tolto)` : `${n} (cambiato)`));
}

/** I file che ci sono già in public/dati (percorsi relativi, con «/»). */
export function existingFiles(dir = OUT_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join('/'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, manifest } = buildOpenData();
  let changed = 0;
  for (const old of existingFiles()) {
    if (!files.has(old)) {
      fs.rmSync(path.join(OUT_DIR, old));
      changed++;
    }
  }
  for (const [name, text] of files) {
    const file = path.join(OUT_DIR, name);
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    changed++;
  }
  if (!fs.existsSync(MANIFEST) || fs.readFileSync(MANIFEST, 'utf8') !== manifest) {
    fs.writeFileSync(MANIFEST, manifest);
    changed++;
  }
  console.log(changed ? `Dati aperti aggiornati: ${changed} file cambiati in public/dati e src/data.` : 'Dati aperti già aggiornati.');

  // npm run dati:pubblicato — da lanciare DOPO aver pubblicato la versione su Zenodo: registra quali file ci sono lassù.
  if (process.argv.includes('--pubblicato')) {
    const record = { versione: OPEN_DATA.versione, file: zenodoChecksums(files) };
    fs.writeFileSync(PUBLISHED, `${JSON.stringify(record, null, 2)}\n`);
    console.log(`Registrata la versione ${OPEN_DATA.versione} pubblicata su Zenodo (${Object.keys(record.file).length} file) in src/data/zenodoPublished.json.`);
  } else if (fs.existsSync(PUBLISHED)) {
    const published = JSON.parse(fs.readFileSync(PUBLISHED, 'utf8'));
    const diff = zenodoDiff(published.file, zenodoChecksums(files));
    if (diff.length && published.versione === OPEN_DATA.versione) {
      console.log(`\nAttenzione: ${diff.length} file sono diversi dalla versione ${published.versione} su Zenodo. Vedi docs/zenodo.md, «Quando i dati cambiano».`);
    } else if (published.versione !== OPEN_DATA.versione) {
      console.log(`\nVersione ${OPEN_DATA.versione} da caricare su Zenodo (l'ultima pubblicata è la ${published.versione}). Dopo la pubblicazione: npm run dati:pubblicato`);
    }
  }
}
