/**
 * Questionario INGV «Hai sentito il terremoto?» (hsit.it).
 * Il modulo non accetta una scossa nel link: la si sceglie da una lista che mostra data e ora italiane,
 * nel formato «[31 ott 2026 17:41] 3 Km W Palena (CH) -- ML: 2.1». Se non c'è, si scelgono
 * «Terremoto non in lista» e si scrivono data (gg/mm/aaaa) e ora (hh:mm).
 * Qui prepariamo le stesse scritte, così chi compila sa cosa cercare.
 */
import type { Place, Quake } from './types';
import { levelOfIntensity, MAG_LEVELS, type Level } from './describe';
import { TZ } from './format';
import { cleanText, inRange, isLat, isLon, isSafeId } from './sanitize';
import { norm } from './seismicZones';

export const HSIT_FORM = 'https://www.hsit.it/compile.html';

// Minuti senza arrotondare (17:41:59 resta 17:41), come nella lista del questionario.
const listFmt = new Intl.DateTimeFormat('it-IT', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dateFmt = new Intl.DateTimeFormat('it-IT', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('it-IT', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

export interface HsitHint {
  /** Come appare nella lista del questionario, es. «31 ott 2026 17:41». */
  inList: string;
  /** Per «Terremoto non in lista»: data e ora italiane. */
  date: string;
  time: string;
}

export function hsitHint(q: Pick<Quake, 'time'>): HsitHint {
  const p = Object.fromEntries(listFmt.formatToParts(q.time).map((x) => [x.type, x.value]));
  return {
    inList: `${p.day} ${p.month} ${p.year} ${p.hour}:${p.minute}`,
    date: dateFmt.format(q.time),
    time: timeFmt.format(q.time),
  };
}

/* ---------- Le risposte arrivate finora ---------- */

/**
 * Per ogni scossa che qualcuno può aver sentito, l'INGV pubblica su e.hsit.it le intensità per comune calcolate dai
 * questionari, e le aggiorna man mano che arrivano risposte (sotto magnitudo 2 circa il file di solito non c'è).
 * Condizioni dell'INGV (www.hsit.it/explain.html#doi): uso informativo e non commerciale, dati non modificati,
 * citazione «INGV, Hai Sentito Il Terremoto» con il link www.hsit.it. Per questo mostriamo i valori così come sono.
 * Al server dell'INGV arriva solo il numero della scossa: il comune di chi guarda si cerca qui, nel browser.
 */
export interface HsitComune {
  nome: string;
  provincia: string;
  /** Distanza dall'epicentro al centro del comune, in km, come la calcola l'INGV. */
  distanzaKm: number;
  /** Intensità MCS stimata dall'INGV per tutto il comune: 1 vuol dire «non sentita». Può avere un decimale. */
  grado: number;
  risposte: number;
  /** Quanti hanno risposto di averla sentita (se il file lo dice). */
  sentita: number | null;
}

export interface HsitRisposte {
  /** Ultimo aggiornamento del file da parte dell'INGV. */
  aggiornato: Date | null;
  /** Tutti i comuni con almeno una risposta, dal più vicino all'epicentro. */
  comuni: HsitComune[];
  /** Le risposte arrivate in tutto, anche dai comuni con meno di 3 risposte. */
  totale: number;
}

/** Come le mappe dell'INGV: l'intensità di un comune si mostra solo con almeno 3 questionari. */
export const HSIT_MIN_RISPOSTE = 3;

/** La pagina dell'INGV con mappe e tabelle di questa scossa. */
export const hsitEventPage = (id: string) => `https://e.hsit.it/${encodeURIComponent(id)}/index.html`;
const hsitDataUrl = (id: string) => `https://e.hsit.it/${encodeURIComponent(id)}/${encodeURIComponent(id)}_mcs_municipality.json`;

type Raw = Record<string, unknown> | undefined;
const obj = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Record<string, unknown>) : undefined);
const count = (v: unknown): number | null => {
  const n = Number(v);
  return Number.isInteger(n) && inRange(n, 0, 1_000_000) ? n : null;
};

/** Dal file dell'INGV ai comuni: tutto quello che non torna (nomi strani, numeri fuori scala) si scarta. */
export function parseHsitRisposte(json: unknown, id: string): HsitRisposte | null {
  const evento = obj(obj(obj(json)?.Quakes)?.[id]);
  const macro = obj(evento?.MacroseismicData);
  const mdps = obj(macro?.MDPs);
  if (!mdps) return null;
  const comuni: HsitComune[] = [];
  let totale = 0;
  for (const raw of Object.values(mdps).slice(0, 20_000)) {
    const m = obj(raw);
    const unita = obj(m?.TerritorialUnit);
    const coord = obj(unita?.Coordinates);
    const domande = obj(m?.QuestNumber);
    const nome = cleanText(unita?.Name, 80);
    const grado = Number(m?.Value);
    const distanzaKm = Number(m?.Distance);
    const risposte = count(domande?.Total);
    if (!nome || !inRange(grado, 1, 12) || !inRange(distanzaKm, 0, 20_000) || !risposte) continue;
    if (coord && !(isLat(Number(coord.Latitude)) && isLon(Number(coord.Longitude)))) continue;
    const sentita = count(domande?.Felt);
    totale += risposte;
    comuni.push({
      nome,
      provincia: cleanText(obj(unita?.GeographicalRegion)?.Name, 60),
      distanzaKm,
      grado: Math.round(grado * 10) / 10,
      risposte,
      sentita: sentita !== null && sentita <= risposte ? sentita : null,
    });
  }
  comuni.sort((a, b) => a.distanzaKm - b.distanzaKm);
  const t = Date.parse(String(obj(obj(obj(macro?.Description)?.TimeLastUpdate))?.Value ?? ''));
  return { aggiornato: Number.isFinite(t) ? new Date(t) : null, comuni, totale };
}

/** Le risposte di una scossa, o null se l'INGV non ha (ancora) un file per lei. */
export async function fetchHsitRisposte(id: string, signal?: AbortSignal): Promise<HsitRisposte | null> {
  if (!isSafeId(id)) return null;
  const res = await fetch(hsitDataUrl(id), { signal });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Il sito «Hai Sentito Il Terremoto» in questo momento non risponde.');
  return parseHsitRisposte(await res.json(), id);
}

/**
 * Il comune di casa tra quelli con risposte, cercato per nome come in «Il mio comune». Con comuni omonimi decide la
 * provincia. Se casa è una frazione o un quartiere (es. Fuorigrotta, che è Napoli) non lo indoviniamo: meglio niente
 * che il comune sbagliato.
 */
export function comuneDiCasa(r: HsitRisposte, casa: Place): HsitComune | null {
  const nome = norm(casa.name);
  const stessi = r.comuni.filter((c) => norm(c.nome) === nome);
  if (stessi.length <= 1) return stessi[0] ?? null;
  const dettaglio = norm(casa.detail ?? '');
  return stessi.find((c) => c.provincia && dettaglio.includes(norm(c.provincia))) ?? null;
}

/** Il grado come lo scrive l'INGV, con la virgola: «3», «2,2». */
export const gradoHsit = (g: number) => (Number.isInteger(g) ? String(g) : g.toFixed(1).replace('.', ','));

/** Il livello (colore) del grado dei questionari: la stessa scala dei nomi delle scosse. */
export const livelloGrado = (g: number): Level => levelOfIntensity(g);

/** Il grado dei questionari detto con gli stessi nomi delle scosse, così si confronta con la stima. */
export function nomeGrado(g: number): string {
  if (g <= 1) return 'Non sentita';
  const l = levelOfIntensity(g);
  return l === 0 ? 'Quasi non sentita' : MAG_LEVELS[l].name;
}

/** «17 su 81 l’hanno sentita», o solo il numero delle risposte se il file non dice quanti l'hanno sentita. */
export function sentitaDa(c: Pick<HsitComune, 'sentita' | 'risposte'>): string {
  if (c.sentita === null) return c.risposte === 1 ? '1 risposta' : `${c.risposte} risposte`;
  if (c.sentita === 0) return c.risposte === 1 ? 'chi ha risposto non l’ha sentita' : `nessuno dei ${c.risposte} l’ha sentita`;
  return `${c.sentita} su ${c.risposte} l’hanno sentita`;
}
