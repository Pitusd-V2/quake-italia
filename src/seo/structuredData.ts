/**
 * Dati strutturati (schema.org, in JSON-LD) per Google e Bing: righe invisibili a chi legge che dicono cosa è la pagina.
 *  - home: il sito e chi lo cura (Quake Italia);
 *  - articoli di «Capire»: titolo, descrizione, date, percorso (Capire › percorso);
 *  - «Dati aperti»: una scheda Dataset per ogni raccolta con un'elaborazione nostra (per Google Dataset Search), con le
 *    fonti originali in isBasedOn.
 * Le date sono solo quelle vere: `scritto` (il primo salvataggio dell'articolo nel codice aperto del progetto) e
 * `verificato` (l'ultimo controllo delle fonti). Nessuna data inventata.
 * Il blocco `<script type="application/ld+json">` contiene dati, non codice: il browser non lo esegue e la CSP non lo blocca.
 */
import { CATALOG } from '../learn/catalog';
import { PERCORSI } from '../learn/percorsi';
import { HOME_DESCRIPTION } from './pages';
import { ANALYSES, OPEN_DATA } from '../data/openData';

const NAME = 'Quake Italia';

type Json = Record<string, unknown>;

function organization(site: string): Json {
  return {
    '@type': 'Organization',
    '@id': `${site}/#organizzazione`,
    name: NAME,
    url: `${site}/`,
    logo: { '@type': 'ImageObject', url: `${site}/pwa-512x512.png`, width: 512, height: 512 },
  };
}

function website(site: string): Json {
  return {
    '@type': 'WebSite',
    '@id': `${site}/#sito`,
    name: NAME,
    url: `${site}/`,
    description: HOME_DESCRIPTION,
    inLanguage: 'it-IT',
    publisher: { '@id': `${site}/#organizzazione` },
  };
}

/** Le raccolte della pagina «Dati aperti», ognuna con i suoi file da scaricare. */
function datasets(site: string): Json[] {
  return ANALYSES.map((a) => ({
    '@type': 'Dataset',
    '@id': `${site}/dati#${a.id}`,
    name: a.titolo,
    description: [a.contenuto, ...a.elaborazione].join(' '),
    url: `${site}/dati#${a.id}`,
    inLanguage: 'it-IT',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    isAccessibleForFree: true,
    creator: { '@id': `${site}/#organizzazione` },
    publisher: { '@id': `${site}/#organizzazione` },
    isBasedOn: a.fonti.map((f) => f.url),
    spatialCoverage: { '@type': 'Place', name: 'Italia' },
    ...(OPEN_DATA.doi ? { identifier: OPEN_DATA.doi } : {}),
    distribution: [
      ...a.tabelle.map((t) => ({ '@type': 'DataDownload', name: t.titolo, encodingFormat: 'text/csv', contentUrl: `${site}/dati/${t.file}` })),
      { '@type': 'DataDownload', name: 'Tutto in un file', encodingFormat: 'application/json', contentUrl: `${site}/dati/${a.id}.json` },
    ],
  }));
}

/** La data più recente vera di un articolo: scrittura, verifica delle fonti o aggiornamento dei dati («La situazione»). */
export const latestDate = (card: { scritto: string; verificato: string; aggiornato?: string }) =>
  [card.scritto, card.verificato, card.aggiornato ?? ''].sort().at(-1) as string;

/** I blocchi JSON-LD per una pagina (vuoto se la pagina non ne ha). */
export function structuredData(path: string, site: string): Json[] {
  if (path === '/') return [{ '@context': 'https://schema.org', '@graph': [website(site), organization(site)] }];
  if (path === '/dati') return [{ '@context': 'https://schema.org', '@graph': [...datasets(site), organization(site)] }];

  const m = path.match(/^\/capire\/([a-z0-9-]+)$/);
  const card = m ? CATALOG.find((c) => c.slug === m[1]) : undefined;
  if (!card) return [];

  const url = `${site}${path}`;
  const percorso = PERCORSI.find((p) => p.id === card.percorso);
  const crumbs = [
    { name: 'Quake Italia', item: `${site}/` },
    { name: 'Capire', item: `${site}/capire` },
    ...(percorso ? [{ name: percorso.titolo, item: `${site}/capire#percorso-${percorso.id}` }] : []),
    { name: card.titolo },
  ];

  const article: Json = {
    '@type': 'Article',
    '@id': `${url}#articolo`,
    headline: card.titolo,
    description: card.sottotitolo,
    inLanguage: 'it-IT',
    url,
    mainEntityOfPage: url,
    datePublished: card.scritto,
    // Se le fonti sono state controllate il giorno prima del salvataggio, vale la data più recente.
    dateModified: latestDate(card),
    image: [`${site}/og-image.png`],
    author: { '@id': `${site}/#organizzazione` },
    publisher: { '@id': `${site}/#organizzazione` },
    isPartOf: { '@id': `${site}/#sito` },
    isAccessibleForFree: true,
    ...(percorso ? { articleSection: percorso.titolo } : {}),
    ...(card.paroleChiave?.length ? { keywords: card.paroleChiave.join(', ') } : {}),
  };

  const breadcrumb: Json = {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, ...(c.item ? { item: c.item } : {}) })),
  };

  return [{ '@context': 'https://schema.org', '@graph': [article, breadcrumb, organization(site), website(site)] }];
}

/** Il JSON-LD pronto da mettere nell'HTML: `<` diventa \u003c, così il testo non può chiudere il tag script. */
export function structuredDataTags(path: string, site: string): string {
  return structuredData(path, site)
    .map((d) => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
    .join('\n    ');
}

/** Data dell'ultimo aggiornamento per la mappa del sito: solo per gli articoli, che hanno una data vera. */
export function lastModified(path: string): string | undefined {
  const m = path.match(/^\/capire\/([a-z0-9-]+)$/);
  const card = m ? CATALOG.find((c) => c.slug === m[1]) : undefined;
  if (!card) return undefined;
  return latestDate(card);
}
