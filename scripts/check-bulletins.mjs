/**
 * Controlla se l'ente ha pubblicato un bollettino più nuovo di quello usato nel riquadro «La situazione» di un articolo
 * (oggi: il bollettino mensile dei Campi Flegrei dell'Osservatorio Vesuviano).
 *
 *   node scripts/check-bulletins.mjs
 *
 * Esce con 0 se il riquadro usa già l'ultimo bollettino, 1 se ce n'è uno più nuovo, 2 se il controllo non è riuscito
 * (sito irraggiungibile o pagina cambiata). Il riassunto viene scritto anche in bollettini-check.md, che il controllo
 * settimanale di GitHub usa come testo della segnalazione.
 *
 * Non cambia mai i numeri del sito: il bollettino lo legge una persona, poi si aggiorna il riquadro a mano.
 * Nessuna libreria: gira anche su GitHub senza installare niente.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ARTICLES = new URL('../contenuti/articoli/', import.meta.url);
const REPORT = 'bollettini-check.md';
const UA = 'quake-italia (controllo bollettini)';

/**
 * Gli articoli con un riquadro da tenere aggiornato. `cartella` è la pagina con l'elenco degli anni; dentro ogni anno ci
 * sono i file, riconosciuti da `file` (anno e mese nel nome).
 */
export const CONTROLLI = [
  {
    slug: 'campi-flegrei',
    nome: 'Campi Flegrei',
    bollettino: 'bollettino mensile di sorveglianza dei Campi Flegrei (Osservatorio Vesuviano)',
    origine: 'https://www.ov.ingv.it',
    cartella: 'https://www.ov.ingv.it/index.php/monitoraggio-e-infrastrutture/bollettini-tutti/bollett-mensili-cf',
    anno: /href="([^"]*\/bollett-mensili-cf\/anno-(\d{4})[^"]*)"/g,
    file: /bollettino-mensile-campi-flegrei-(\d{4})-(\d{2})\/file/,
  },
];

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
/** «2026-10» → «ottobre 2026». */
export const periodo = (yyyymm) => `${MESI[Number(yyyymm.slice(5, 7)) - 1]} ${yyyymm.slice(0, 4)}`;

/** Il link del bollettino usato oggi nel riquadro (dai dati in cima all'articolo). */
export function currentUrl(mdx) {
  return mdx.match(/^situazione:\s*\n(?:\s{2}.*\n)*?\s{2}url:\s*"?([^"\s]+)"?\s*$/m)?.[1] ?? null;
}

/** Anno e mese di un bollettino dal suo link: «2026-10». */
export function monthOf(url, re) {
  const m = url?.match(re);
  return m ? `${m[1]}-${m[2]}` : null;
}

/** Tutti i bollettini elencati in una pagina: [{ mese: '2026-10', url }]. */
export function bulletinsIn(html, re, origine) {
  const all = new RegExp(`href="([^"]*${re.source})"`, 'g');
  return [...html.matchAll(all)].map((m) => ({ mese: `${m[2]}-${m[3]}`, url: m[1].startsWith('http') ? m[1] : `${origine}${m[1]}` }));
}

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} per ${url}`);
  return res.text();
}

/** L'ultimo bollettino pubblicato: guarda le cartelle dei due anni più recenti (a gennaio esce quello di dicembre). */
async function latest(c) {
  const index = await get(c.cartella);
  const years = [...index.matchAll(c.anno)].map((m) => ({ anno: Number(m[2]), url: m[1].startsWith('http') ? m[1] : `${c.origine}${m[1]}` }));
  if (!years.length) throw new Error('nessuna cartella degli anni trovata nella pagina dei bollettini');
  years.sort((a, b) => b.anno - a.anno);
  const found = [];
  for (const y of years.slice(0, 2)) found.push(...bulletinsIn(await get(y.url), c.file, c.origine));
  if (!found.length) throw new Error('nessun bollettino trovato nelle cartelle degli ultimi due anni');
  return found.sort((a, b) => b.mese.localeCompare(a.mese))[0];
}

async function main() {
  const nuovi = [];
  const problemi = [];
  const aggiornati = [];
  for (const c of CONTROLLI) {
    const mdx = fs.readFileSync(new URL(`${c.slug}.mdx`, ARTICLES), 'utf8');
    const ora = monthOf(currentUrl(mdx), c.file);
    try {
      if (!ora) throw new Error(`non trovo il bollettino usato in contenuti/articoli/${c.slug}.mdx («situazione.url»)`);
      const ultimo = await latest(c);
      if (ultimo.mese > ora) nuovi.push({ c, ora, ultimo });
      else aggiornati.push(`${c.nome}: il riquadro usa già l’ultimo bollettino (${periodo(ora)}).`);
    } catch (e) {
      problemi.push(`${c.nome}: ${e.message}`);
    }
  }

  const lines = [];
  for (const { c, ora, ultimo } of nuovi) {
    lines.push(
      `### ${c.nome}: è uscito il ${c.bollettino} di ${periodo(ultimo.mese)}`,
      '',
      `Il riquadro «La situazione» di /capire/${c.slug} usa ancora quello di ${periodo(ora)}.`,
      '',
      `- Il bollettino nuovo: ${ultimo.url}`,
      `- Cosa fare: chiedere a Claude di leggerlo e di preparare i numeri nuovi (con le pagine), controllarli, poi commit. Se nel bollettino c'è un fatto importante (livello di allerta, scossa più forte di quelle viste finora, cambio della velocità del suolo), va aggiunto anche al diario.`,
      '',
    );
  }
  if (problemi.length) {
    lines.push(
      '### Controllo non riuscito',
      '',
      ...problemi.map((p) => `- ${p}`),
      '',
      'Può essere un problema temporaneo del sito o un cambio della sua struttura: se si ripete, va aggiornato `scripts/check-bulletins.mjs`.',
      '',
    );
  }
  lines.push(...aggiornati);
  const code = problemi.length ? 2 : nuovi.length ? 1 : 0;
  // Il titolo dice il mese: ogni bollettino nuovo apre la sua segnalazione, ma la stessa non si ripete ogni settimana.
  const title =
    code === 2
      ? 'Bollettini: il controllo settimanale non è riuscito'
      : code === 1
        ? nuovi.map(({ c, ultimo }) => `${c.nome}: è uscito il bollettino di ${periodo(ultimo.mese)}`).join(' · ')
        : 'Bollettini: tutto aggiornato';
  const text = [`## ${title}`, '', ...lines].join('\n');
  fs.writeFileSync(REPORT, `${text}\n`);
  console.log(text);
  process.exit(code);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
