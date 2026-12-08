/**
 * Quanto si sente una scossa in un punto: il grado della scala Mercalli (MCS) atteso, da magnitudo, profondità e distanza.
 *
 * 1) La base è la formula di Allen, Wald & Worden (2012), «Intensity attenuation for active crustal regions»,
 *    J. Seismology 16:409–433, versione con distanza ipocentrale (coefficienti come in OpenQuake, AllenEtAl2012Rhypo).
 *    È ricavata da terremoti di tutto il mondo.
 * 2) Sopra c'è una correzione tarata sulle risposte degli italiani al questionario «Hai Sentito Il Terremoto» dell'INGV
 *    (HSIT, database 2007–2024, versione 4, CC BY 4.0): scosse fino al 2018 per tarare, dal 2019 per verificare.
 *    Ai vulcani (Campi Flegrei, Ischia, Vesuvio, Etna), per le scosse molto superficiali, la formula da sola esagerava
 *    di circa un grado; con la correzione, sulle scosse dal 2019, nei comuni entro 15 km le stime giuste salgono dal 56%
 *    al 65% e quelle troppo alte scendono dal 34% al 12%. La correzione vale vicino all'epicentro e si spegne entro
 *    50 km (vedi CORREZIONE).
 *    Lo script che rifà tutto il calcolo è scripts/build-correzione-intensita.mjs; i numeri sono in
 *    src/data/correzioneIntensita.json e un test controlla che coincidano con quelli qui sotto.
 *
 * Le scosse forti: i questionari misurano bene come si sente una scossa, meno bene i danni. Per questo dalla magnitudo
 * 4,5 la correzione abbassa la stima sempre meno, e da 5 non la abbassa più: resta la formula internazionale, più
 * prudente (la correzione può solo alzarla).
 */
import { distanceKm, hypocentralKm } from './geo';
import type { LatLon } from './types';

/** La formula di Allen, Wald & Worden senza il minimo di 1 (r = distanza dall'ipocentro, km). */
function awwRaw(mag: number, r: number): number {
  const rm = -0.209 + 2.042 * Math.exp(mag - 5);
  let i = 2.085 + 1.428 * mag - 1.402 * Math.log(Math.sqrt(r * r + rm * rm));
  if (r > 50) i += 0.078 * Math.log(r / 50);
  return i;
}

/** Allen, Wald & Worden (2012), senza correzioni: la usano anche le figure degli articoli che la spiegano. */
export function allenWaldWorden(mag: number, depthKm: number, epicentralKm: number): number {
  return Math.max(1, awwRaw(mag, hypocentralKm(epicentralKm, depthKm)));
}

/**
 * Correzione: k0 + k1·M + k2·ln(r) + vulcano·(k3 + k4·ln(r)), con r la distanza dall'ipocentro in km.
 * Vale piena fino a 20 km dall'epicentro e si spegne a 50 km: più lontano rispondono al questionario soprattutto le
 * persone che la scossa l'hanno sentita, e la correzione piena dava stime troppo alte (tra 150 e 400 km, troppo alte
 * nel 22% dei comuni invece del 12% sulle scosse fino al 2018, nel 12% invece del 5% su quelle dal 2019).
 */
export const CORREZIONE = {
  k: [0.0932, -0.2273, 0.2759, -0.3642, -0.1062] as const,
  /** Fino a questa profondità una scossa in un'area vulcanica è «superficiale da vulcano». */
  vulcanoKm: 6,
  /** Distanza dall'epicentro (km) fino a cui la correzione vale piena, e da cui non vale più. */
  pienaKm: 20,
  finoKm: 50,
};

/** I dati usati per tarare la correzione (li scrive lo script; un test controlla che siano gli stessi). */
export const TARATURA = { anni: '2007–2018', scosse: 10022, coppie: 59239 };

/**
 * Le aree vulcaniche attive (rettangoli larghi, attorno alle zone dove avvengono le scosse): Campi Flegrei, Ischia,
 * Vesuvio, Etna. Le stesse usate per tarare la correzione.
 */
const VULCANI: { nome: string; lat: [number, number]; lon: [number, number] }[] = [
  { nome: 'Campi Flegrei', lat: [40.76, 40.88], lon: [14.0, 14.22] },
  { nome: 'Ischia', lat: [40.68, 40.78], lon: [13.83, 13.98] },
  { nome: 'Vesuvio', lat: [40.78, 40.86], lon: [14.38, 14.48] },
  { nome: 'Etna', lat: [37.55, 37.9], lon: [14.8, 15.3] },
];

/** Il nome dell'area vulcanica se la scossa è molto superficiale e dentro una delle aree, altrimenti null. */
export function volcanicArea(q: LatLon & { depthKm: number }): string | null {
  if (q.depthKm > CORREZIONE.vulcanoKm) return null;
  return VULCANI.find((v) => q.lat >= v.lat[0] && q.lat <= v.lat[1] && q.lon >= v.lon[0] && q.lon <= v.lon[1])?.nome ?? null;
}

/** Scossa molto superficiale in un'area vulcanica: lì le onde si smorzano prima. */
export const isVolcanic = (q: LatLon & { depthKm: number }): boolean => volcanicArea(q) !== null;

/**
 * Il grado atteso senza il minimo di 1: serve a chi aggiunge qualcosa prima di arrotondare (le scosse profonde in
 * describe.ts). Per tutto il resto si usa intensityAtDistance.
 */
export function intensityRaw(mag: number, depthKm: number, epicentralKm: number, volcanic = false): number {
  const [k0, k1, k2, k3, k4] = CORREZIONE.k;
  const r = hypocentralKm(epicentralKm, depthKm);
  const L = Math.log(Math.max(1, r));
  let delta = k0 + k1 * mag + k2 * L + (volcanic ? k3 + k4 * L : 0);
  // Scosse forti: da 4,5 la correzione abbassa la stima sempre meno, da 5 in su non la abbassa più (può solo alzarla).
  if (delta < 0 && mag > 4.5) delta *= Math.max(0, (5 - mag) / 0.5);
  // Lontano dall'epicentro la correzione si spegne a poco a poco: resta la formula internazionale.
  const { pienaKm, finoKm } = CORREZIONE;
  const peso = epicentralKm <= pienaKm ? 1 : epicentralKm >= finoKm ? 0 : (finoKm - epicentralKm) / (finoKm - pienaKm);
  return awwRaw(mag, r) + delta * peso;
}

/** Il grado atteso a una certa distanza dall'epicentro (km), con la correzione HSIT. Il minimo è 1 (non avvertita). */
export function intensityAtDistance(mag: number, depthKm: number, epicentralKm: number, volcanic = false): number {
  return Math.max(1, intensityRaw(mag, depthKm, epicentralKm, volcanic));
}

/** Il grado atteso in un punto preciso. */
export function intensityAt(q: LatLon & { mag: number; depthKm: number }, at: LatLon): number {
  return intensityAtDistance(q.mag, q.depthKm, distanceKm(at, q), isVolcanic(q));
}
