/**
 * «Cosa vuol dire per me?»: dalla scossa all'effetto probabile dove sei, e da lì al tono giusto.
 *
 * La magnitudo da sola non basta: una 5 a 150 km quasi non si sente, una 4,5 poco profonda sotto casa può far cadere
 * calcinacci. Per questo tutto parte dall'intensità stimata nel tuo comune. Le soglie sono scelte per non allarmare:
 * il 112 compare solo quando è plausibile che serva davvero.
 */
import { capitalize, depthText, feltEstimate, fromPlace, magLevel, placeText, SHALLOW_KM, SHALLOW_STRONG_MAG } from './describe';
import { formatMag, formatWhen } from './format';
import { distanceKm, formatKm } from './geo';
import { allenWaldWorden, intensityAt } from './intensity';
import type { LatLon, Place, Quake } from './types';

/** La formula dell'intensità sta in intensity.ts: la riesportiamo per chi la cercava qui. */
export { intensityAt, intensityAtDistance } from './intensity';

/** Dal più tranquillo al più serio. */
export const IMPACTS = ['none', 'weak', 'felt', 'strong', 'damage'] as const;
export type Impact = (typeof IMPACTS)[number];

export const impactRank = (i: Impact) => IMPACTS.indexOf(i);

/**
 * Da che magnitudo parliamo di possibili danni. La formula, da sola, darebbe danni anche per scosse piccolissime e
 * superficiali; i casi veri dicono altro:
 * - di solito (terremoti a 10 km e più): da 4,5;
 * - molto superficiali (5 km o meno, come ai vulcani): da 3,8. Ischia 2017, Mw 3,9 a circa 2 km: crolli e vittime;
 *   Campi Flegrei, 20 maggio 2024, Md 4,4 a circa 2,6 km: crepe e tre palazzi sgomberati; 13 marzo 2025, Md 4,6:
 *   danni e un ferito; 31 luglio 2026, Md 4,7: 26 feriti e crolli di edifici disabitati.
 * I nomi delle scosse (describe.ts, DAMAGE_MAG) usano soglie simili ma un po' più alte per le superficiali (4 invece
 * di 3,8): il nome dice com'è di solito una scossa vicino all'epicentro, qui si parla di casa tua e restiamo prudenti.
 */
const damageMinMag = (depthKm: number) => (depthKm <= SHALLOW_KM ? SHALLOW_STRONG_MAG : 4.5);

export function impactAt(q: Quake, at: LatLon): Impact {
  const i = intensityAt(q, at);
  // Per i danni restiamo prudenti: la correzione HSIT dice bene quanto si sente una scossa, meno bene i danni. A
  // Pozzuoli, il 20 maggio 2024 (Md 4,4, a 2,6 km), le persone hanno segnalato il grado VI–VII: la formula corretta
  // dava 5,4, quella internazionale 6,4. Così la correzione non toglie mai un «possibili danni».
  const iDanni = Math.max(i, allenWaldWorden(q.mag, q.depthKm, distanceKm(at, q)));
  if (iDanni >= 5.5 && q.mag >= damageMinMag(q.depthKm)) return 'damage'; // VI: possibili danni lievi
  if (i >= 4.5) return 'strong'; // V (o VI sotto la soglia dei danni): la sentono tutti in casa, cadono oggetti
  if (i >= 3.5) return 'felt'; // IV: la sentono molti, vibrano vetri e porte
  // Il grado II («solo poche persone a riposo, ai piani alti») a casa quasi nessuno lo nota: per dire «potresti averla
  // sentita» vogliamo almeno il cuore del II (i ≥ 2, con ±1 grado il III è plausibile) e che anche la stima di
  // avvertibilità sia d'accordo (dentro il raggio, non «avvertita da pochi»). Così una 1,9 a 11 km resta fuori, una 3 a
  // 10 km, una 4 a 50 km o una 5 a 150 km no. La pagina «Ho sentito una scossa» resta inclusiva: usa feltEstimate.
  const key = feltEstimate(q, at).key;
  return i >= 2 && (key === 'clear' || key === 'light') ? 'weak' : 'none';
}

/* ---------- «Si è sentita qui?», a parole ---------- */

export type FeltHereKey = 'damage' | 'strong' | 'felt' | 'weak' | 'few' | 'no';

export interface FeltHere {
  key: FeltHereKey;
  label: string;
  explain: string;
}

/** Le frasi seguono i gradi della scala d'intensità (gli stessi di «Così si è sentita», in feltLike.ts). */
const FELT_HERE: Record<FeltHereKey, Omit<FeltHere, 'key'>> = {
  damage: {
    label: 'Sentita molto forte',
    explain: 'A questa distanza l’hanno sentita tutti, e molti si saranno spaventati. Sono possibili danni lievi, soprattutto agli edifici vecchi.',
  },
  strong: {
    label: 'Sentita forte',
    explain: 'A questa distanza l’hanno sentita quasi tutti: lampadari che oscillano parecchio, e qualche oggetto in alto può cadere.',
  },
  felt: {
    label: 'Sentita bene',
    explain: 'A questa distanza l’hanno sentita in molti: tintinnano vetri, porte e piatti.',
  },
  weak: {
    label: 'Forse avvertita leggermente',
    explain: 'A questa distanza si può essere sentita come un leggero tremolio.',
  },
  few: {
    label: 'Avvertita da pochi',
    explain: 'A questa distanza può averla sentita solo qualcuno, se fermo o ai piani alti.',
  },
  no: { label: 'Difficile da sentire qui', explain: 'A questa distanza di solito non si sente.' },
};

/**
 * Quanto si è sentita in un punto, detto a parole: segue l'intensità stimata, come il resto del sito. Prima usavamo
 * solo il raggio di avvertibilità, che si ferma a «probabilmente avvertita»: così una 4,7 molto superficiale a 9 km
 * risultava uguale a una 2,5 sotto casa. Sotto la soglia di «weak» resta la stima per distanza, più inclusiva.
 */
export function feltHere(q: Quake, at: LatLon): FeltHere {
  const impact = impactAt(q, at);
  const key: FeltHereKey = impact !== 'none' ? impact : feltEstimate(q, at).key === 'no' ? 'no' : 'few';
  return { key, ...FELT_HERE[key] };
}

/** Testo pensato per essere letto ad alta voce (niente sigle). */
export function speechText(q: Quake, now: Date, home?: Place | null): string {
  const lvl = magLevel(q.mag, q.depthKm, q);
  const p = placeText(q.place);
  const parts = [
    `${lvl.name}: terremoto di magnitudo ${formatMag(q.mag)}.`,
    `${capitalize(formatWhen(q.time, now))}, ${p.full.replace(/\bkm\b/g, 'chilometri')}.`,
    `Profondità: ${depthText(q.depthKm, q).replace(/\bkm\b/g, 'chilometri')}.`,
  ];
  if (home) {
    const d = formatKm(distanceKm(home, q)).replace(/\bkm\b/g, 'chilometri');
    parts.push(`Si trova a ${d} ${fromPlace(home)}. ${feltHere(q, home).explain}`);
  }
  parts.push(lvl.feel);
  return parts.join(' ');
}

/** Per quanto tempo una scossa resta «la notizia» in cima alla pagina iniziale. */
const FRESH_MIN: Record<Impact, number> = { none: 0, weak: 60, felt: 120, strong: 6 * 60, damage: 24 * 60 };

/**
 * Il 112 solo se può servire davvero: dove sono possibili danni, oppure per una scossa forte (magnitudo 5 o più)
 * che a casa tua si è sentita molto. Una 4,2 che fa tremare i vetri non è un'emergenza.
 */
export const shows112 = (impact: Impact, mag: number) => impact === 'damage' || (impact === 'strong' && mag >= 5);

export interface HomeImpact {
  quake: Quake;
  impact: Impact;
  intensity: number;
  /** È appena successa: la pagina iniziale la mette al primo posto. */
  fresh: boolean;
  /** Primi minuti: magnitudo e posizione dell'INGV possono ancora cambiare. */
  preliminary: boolean;
}

/**
 * La scossa che conta di più per chi abita in `home`, tra quelle che si possono aver sentito.
 * Conta l'effetto a casa tua, non la magnitudo: vince la più sentita; se è ancora «fresca» resta in cima anche
 * se nel frattempo ne sono arrivate di più piccole.
 */
export function homeImpact(quakes: Quake[], home: LatLon, now: Date): HomeImpact | null {
  const t = now.getTime();
  const felt = quakes
    .map((quake) => ({ quake, intensity: intensityAt(quake, home), impact: impactAt(quake, home) }))
    .filter((c) => c.impact !== 'none');
  if (!felt.length) return null;
  const ageMin = (q: Quake) => (t - q.time.getTime()) / 60_000;
  const isFresh = (c: (typeof felt)[number]) => ageMin(c.quake) >= 0 && ageMin(c.quake) <= FRESH_MIN[c.impact];
  const fresh = felt.filter(isFresh);
  const pool = fresh.length ? fresh : felt;
  // A pari effetto: tra le scosse appena successe conta l'ultima, nel riepilogo della giornata la più sentita.
  const better = (a: (typeof felt)[number], b: (typeof felt)[number]) =>
    impactRank(b.impact) !== impactRank(a.impact)
      ? impactRank(b.impact) > impactRank(a.impact)
      : fresh.length
        ? b.quake.time.getTime() > a.quake.time.getTime()
        : b.intensity > a.intensity;
  const best = pool.reduce((a, b) => (better(a, b) ? b : a));
  return { ...best, fresh: fresh.length > 0, preliminary: ageMin(best.quake) < 20 };
}

/** Notte (ora italiana): chi viene svegliato da una scossa ha bisogno di una parola in più. */
export function isNightInItaly(now: Date): boolean {
  const h = Number(new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', hour: 'numeric', hourCycle: 'h23' }).format(now));
  return h >= 23 || h < 6;
}
