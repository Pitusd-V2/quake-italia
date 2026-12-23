/**
 * Tutto ciò che trasforma i numeri dell'INGV in frasi semplici.
 * Le soglie sono volutamente prudenti e descrittive: non sono previsioni
 * e non sostituiscono le valutazioni ufficiali.
 */
import { distanceKm, formatKm, hypocentralKm } from './geo';
import { intensityRaw, isVolcanic, volcanicArea } from './intensity';
import { formatMag, formatWhen } from './format';
import { PROVINCES } from './provinces';
import type { LatLon, Place, Quake } from './types';

export type Level = 0 | 1 | 2 | 3 | 4 | 5;

export interface MagLevel {
  level: Level;
  /** Il grado Mercalli atteso vicino all'epicentro da cui parte il nome. */
  minI: number;
  name: string;
  /** Il grado (o i gradi) della scala Mercalli che il nome rappresenta. */
  mcs: string;
  feel: string;
}

/**
 * I sei nomi delle scosse. Il nome dice come si sente la scossa vicino all'epicentro (a circa 3 km): il grado della
 * scala Mercalli atteso lì, con il nome che gli dà l'INGV (Geopagina 4/2004: II «molto leggero», III «leggero»,
 * IV «moderato», V «abbastanza forte», VI «forte», VII «molto forte»). `minI` è il grado da cui parte il nome.
 * I colori restano sei (--lvl0…--lvl5).
 */
export const MAG_LEVELS: MagLevel[] = [
  { level: 0, minI: -Infinity, name: 'Microscossa', mcs: 'I', feel: 'La registrano gli strumenti: di solito non la sente nessuno, o quasi.' },
  { level: 1, minI: 2, name: 'Leggera', mcs: 'II–III', feel: 'Vicino all’epicentro la sentono poche persone, soprattutto in casa, ferme o ai piani alti. Spesso non si capisce subito che è un terremoto.' },
  { level: 2, minI: 3.5, name: 'Moderata', mcs: 'IV', feel: 'Vicino all’epicentro la sentono molte persone in casa: vetri e oggetti tintinnano, porte e mobili scricchiolano. Di solito non fa danni.' },
  { level: 3, minI: 4.5, name: 'Abbastanza forte', mcs: 'V', feel: 'Vicino all’epicentro la sentono quasi tutti, anche all’aperto, e sveglia chi dorme. Possono cadere piccoli oggetti; i danni sono rari.' },
  { level: 4, minI: 5.5, name: 'Forte', mcs: 'VI', feel: 'In Italia si sente su un’area ampia e, se è poco profonda, può causare danni lievi vicino all’epicentro, soprattutto agli edifici vecchi.' },
  { level: 5, minI: 6.5, name: 'Molto forte', mcs: 'VII e oltre', feel: 'Può causare danni anche gravi vicino all’epicentro, soprattutto agli edifici vecchi o fragili, e si sente su gran parte della regione.' },
];

/** «Vicino all'epicentro»: il nome guarda il grado atteso a questa distanza dall'epicentro. */
export const NEAR_KM = 3;
/** Fino a questa profondità un terremoto è «molto superficiale», come quasi sempre nelle aree vulcaniche. */
export const SHALLOW_KM = 5;
/**
 * Soglie dei danni (dai casi veri), sotto le quali il nome non scende mai: «Forte» da 4,5 e «Molto forte» da 5; per le
 * scosse molto superficiali mezzo punto prima. Casi veri: Ischia 2017, Mw 3,9 a circa 2 km, crolli e vittime; Campi
 * Flegrei, 20 maggio 2024, Md 4,4 a circa 2,6 km, crepe e tre palazzi sgomberati; 13 marzo 2025, Md 4,6, danni e un
 * ferito; 31 luglio 2026, Md 4,7, 26 feriti e crolli di edifici disabitati.
 */
export const DAMAGE_MAG = { forte: 4.5, moltoForte: 5, shallowStep: 0.5 };
/**
 * Da magnitudo 4 (fino a 70 km di profondità) il nome è almeno «Moderata». Le scosse di magnitudo 4–4,4 tra 20 e 40 km
 * la formula le chiamerebbe «Leggera», ma vicino all'epicentro le persone segnalano il IV grado: dal 2019, tutte le 12
 * scosse di magnitudo 4–4,4 oltre 15 km con risposte vicine sono arrivate almeno al IV (HSIT; per esempio Cartoceto
 * 2021 e Caraffa di Catanzaro 2019). Scelta controllata anche sulle scosse fino al 2018
 * (scripts/build-correzione-intensita.mjs).
 */
export const MODERATA_MAG = 4;
/** Da questa magnitudo una scossa molto superficiale può già fare danni (Ischia 2017): lo usa impact.ts per casa tua. */
export const SHALLOW_STRONG_MAG = 3.8;
/**
 * Scosse profonde (più di 70 km, come sotto il Tirreno): la formula non è tarata per loro e sottostima di circa un grado
 * il grado più alto che le persone segnalano (mediana 0,96 su 34 scosse HSIT 2007–2024). Al nome aggiungiamo un grado,
 * e le soglie dei danni non valgono: a quella profondità le scosse italiane non hanno fatto danni.
 */
export const DEEP_KM = 70;
export const DEEP_BONUS = 1;

/** Il nome che corrisponde a un grado Mercalli (anche con i decimali di una stima), senza le soglie dei danni. */
export function levelOfIntensity(intensity: number): Level {
  for (let i = MAG_LEVELS.length - 1; i > 0; i--) if (intensity >= MAG_LEVELS[i].minI) return MAG_LEVELS[i].level;
  return 0;
}

/**
 * Il livello di una scossa: il grado Mercalli atteso a 3 km dall'epicentro, da magnitudo, profondità e (ai vulcani)
 * posizione. Senza profondità si usa 10 km, la più comune in Italia.
 */
export function magLevel(mag: number, depthKm = 10, at?: LatLon & { depthRounded?: true }): MagLevel & { shallow?: boolean; intensity: number } {
  const volcanic = at ? isVolcanic({ ...at, depthKm }) : false;
  const deep = depthKm > DEEP_KM;
  const intensity = Math.max(1, intensityRaw(mag, depthKm, NEAR_KM, volcanic) + (deep ? DEEP_BONUS : 0));
  let idx: number = levelOfIntensity(intensity);
  const shallow = depthKm <= SHALLOW_KM;
  if (!deep) {
    const step = shallow ? DAMAGE_MAG.shallowStep : 0;
    if (mag >= DAMAGE_MAG.moltoForte - step) idx = 5;
    else if (mag >= DAMAGE_MAG.forte - step) idx = Math.max(idx, 4);
    else if (mag >= MODERATA_MAG) idx = Math.max(idx, 2);
  }
  const base = MAG_LEVELS[idx];
  if (!shallow) return { ...base, intensity };
  // Molto superficiale: vicino all'epicentro si sente forte, ma in un'area piccola. Ai Campi Flegrei, per le scosse tra
  // 3,3 e 3,9, il IV grado arriva di solito a circa 5 km e la scossa si sente fino a circa 11 km (HSIT 2007–2024).
  const feel =
    idx >= 4
      ? `È un terremoto molto superficiale (${depthText(depthKm, at)}): vicino all’epicentro si sente molto più forte di quanto dica la magnitudo e può causare danni, soprattutto agli edifici vecchi, come è successo a Ischia nel 2017 e ai Campi Flegrei.`
      : idx >= 1
        ? `${base.feel} È molto superficiale: si sente bene solo in un’area piccola, di pochi chilometri attorno all’epicentro.`
        : base.feel;
  return { ...base, shallow: true, feel, intensity };
}

/**
 * Da che magnitudo parte ogni nome, per una scossa a una certa profondità (fuori dai vulcani): la legenda della mappa
 * lo mostra per 10 km, la profondità più comune in Italia. Calcolato con magLevel, così resta sempre uguale al sito.
 */
export function levelStartMags(depthKm = 10): (number | null)[] {
  const start: (number | null)[] = MAG_LEVELS.map(() => null);
  for (let k = 0; k <= 80; k++) {
    const l = magLevel(k / 10, depthKm).level;
    if (start[l] == null) start[l] = k / 10;
  }
  return start;
}

/* ---------- Località ---------- */

const DIRECTIONS: Record<string, string> = {
  N: 'nord', NNE: 'nord-nord-est', NE: 'nord-est', ENE: 'est-nord-est',
  E: 'est', ESE: 'est-sud-est', SE: 'sud-est', SSE: 'sud-sud-est',
  S: 'sud', SSW: 'sud-sud-ovest', SW: 'sud-ovest', WSW: 'ovest-sud-ovest',
  W: 'ovest', WNW: 'ovest-nord-ovest', NW: 'nord-ovest', NNW: 'nord-nord-ovest',
};

export interface PlaceText {
  /** "4 km a est di Bolognola (Macerata)" */
  full: string;
  /** Il nome principale da mostrare grande: "Bolognola" */
  main: string;
  /** Riga secondaria: "4 km a est · provincia di Macerata" */
  sub: string | null;
}

const NEAR_RE = /^(\d+(?:[.,]\d+)?)\s*km\s+([NSEWO]{1,3})\s+(.+?)\s*(?:\(([A-Za-z]{2})\))?\s*$/;

function cleanBrackets(s: string): string {
  const out = s
    .replace(/\s*\[mare\]/i, ' (in mare)')
    .replace(/\s*\[[^\]]*\]/g, '')
    .trim();
  // "Svizzera (SVIZZERA)" -> "Svizzera"
  const dup = /^(.+?)\s*\((.+)\)$/.exec(out);
  return dup && dup[1].toLowerCase() === dup[2].toLowerCase() ? dup[1] : out;
}

/** Converte "4 km E Bolognola (MC)" in italiano semplice. */
export function placeText(raw: string): PlaceText {
  const m = NEAR_RE.exec(raw.trim());
  if (m) {
    const km = m[1].replace('.', ',');
    const dirCode = m[2].toUpperCase().replace(/O/g, 'W');
    const dir = DIRECTIONS[dirCode] ?? m[2];
    const town = m[3].trim();
    const prov = m[4] ? (PROVINCES[m[4].toUpperCase()] ?? m[4].toUpperCase()) : null;
    const where = `${km} km a ${dir}`;
    return {
      full: `${where} di ${town}${prov ? ` (${prov})` : ''}`,
      main: town,
      sub: prov ? `${where} · provincia di ${prov}` : where,
    };
  }
  const clean = cleanBrackets(raw);
  return { full: clean, main: clean, sub: null };
}

/* ---------- "L'avrò sentita?" ---------- */

/**
 * Stima per sola distanza: serve a ordinare le scosse (pagina «Ho sentito una scossa») e a non dire «sentita» per
 * scosse troppo lontane. Le frasi mostrate a chi legge vengono invece da feltHere() in impact.ts, che segue l'intensità.
 *
 * Raggio indicativo (km) entro cui una scossa viene di solito avvertita
 * da qualcuno. Relazione empirica approssimata: M2≈9 km, M3≈25 km,
 * M4≈70 km, M5≈200 km. Serve solo a dare un'indicazione a parole.
 */
export function feltRadiusKm(mag: number): number {
  return 10 ** (0.45 * mag + 0.05);
}

export type FeltKey = 'clear' | 'light' | 'maybe' | 'no';

export interface FeltEstimate {
  key: FeltKey;
  label: string;
  explain: string;
  /** distanza ipocentrale / raggio di avvertibilità: più è basso, più è probabile. */
  ratio: number;
}

export function feltEstimate(q: Quake, at: LatLon): FeltEstimate {
  const ratio = hypocentralKm(distanceKm(at, q), q.depthKm) / feltRadiusKm(q.mag);
  if (ratio <= 0.5)
    return { key: 'clear', ratio, label: 'Probabilmente avvertita', explain: 'A questa distanza molte persone l’avranno sentita.' };
  if (ratio <= 1)
    return { key: 'light', ratio, label: 'Forse avvertita leggermente', explain: 'A questa distanza si può essere sentita come un leggero tremolio.' };
  if (ratio <= 2)
    return { key: 'maybe', ratio, label: 'Avvertita da pochi', explain: 'A questa distanza può averla sentita solo qualcuno, se fermo o ai piani alti.' };
  return { key: 'no', ratio, label: 'Difficile da sentire qui', explain: 'A questa distanza di solito non si sente.' };
}

/* ---------- Profondità ---------- */

/**
 * Dove la profondità si scrive con un decimale. L'INGV la calcola con le reti fitte dell'Osservatorio Vesuviano e ne
 * dichiara il margine: di solito 100–200 metri ai Campi Flegrei e circa 300 al Vesuvio (dicembre 2026). Altrove il
 * margine è di circa 1 km, o manca (Etna): un decimale farebbe credere a una precisione che non c'è.
 */
const FINE_DEPTH_AREAS = ['Campi Flegrei', 'Vesuvio'];

/** La scossa è dove la profondità merita il decimale. Il limite è compreso: 5 km può essere un 4,6 arrotondato. */
export const hasFineDepth = (q: LatLon & { depthKm: number }): boolean =>
  q.depthKm <= SHALLOW_KM && FINE_DEPTH_AREAS.includes(volcanicArea(q) ?? '');

/** Es. «8 km di profondità»; ai Campi Flegrei e al Vesuvio, fino a 5 km, «circa 800 metri di profondità». */
export function depthText(km: number, at?: LatLon & { depthRounded?: true }): string {
  if (at && !at.depthRounded && km < SHALLOW_KM && hasFineDepth({ lat: at.lat, lon: at.lon, depthKm: km })) {
    const tenths = Math.round(km * 10);
    if (tenths <= 0) return 'quasi in superficie';
    if (tenths < 10) return `circa ${tenths * 100} metri di profondità`;
    return `circa ${String(tenths / 10).replace('.', ',')} km di profondità`;
  }
  if (km < 1) return 'meno di 1 km di profondità';
  return `${Math.round(km)} km di profondità`;
}

export function depthNote(km: number): string | null {
  if (km >= 70)
    return 'È un terremoto profondo: di solito si sente meno forte, ma su un’area più ampia.';
  if (km <= 5)
    return 'È un terremoto superficiale: vicino all’epicentro si può sentire bene anche con una magnitudo bassa.';
  return null;
}

/* ---------- Frasi complete ---------- */

/**
 * Da dove partono le distanze, a parole: «da casa tua» se il punto è stato indicato (sulla mappa o con la posizione
 * del dispositivo), altrimenti «da Napoli», cioè dal centro del comune.
 */
export const fromPlace = (place: Place) => (place.point ? 'da casa tua' : `da ${place.name}`);

export function distanceFrom(q: Quake, place: Place): string {
  return `a ${formatKm(distanceKm(place, q))} ${fromPlace(place)}`;
}

export function shareText(q: Quake, now: Date): string {
  const lvl = magLevel(q.mag, q.depthKm, q);
  return `Terremoto di magnitudo ${formatMag(q.mag)} (${lvl.name.toLowerCase()}) ${formatWhen(q.time, now)} — ${placeText(q.place).full}. Fonte: INGV.`;
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
