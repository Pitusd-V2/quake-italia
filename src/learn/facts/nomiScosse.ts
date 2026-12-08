/**
 * Numeri della correzione che il sito applica alla formula dell'intensità (src/lib/intensity.ts), per l'articolo
 * «Magnitudo e intensità». Vengono da src/data/learn/nomi-scosse.json, scritto da
 * scripts/build-correzione-intensita.mjs: il testo li legge da qui.
 *
 * «Giusto» vuol dire stessa classe d'intensità dei questionari (II o meno, III, IV, V, VI o più), sulle coppie
 * comune–terremoto dal 2019, mai usate per tarare la correzione.
 */
import { correzione, verifica } from '../../data/learn/nomi-scosse.json';

interface Esito {
  giusto: number;
  alto: number;
  basso: number;
}

export interface GruppoVerifica {
  gruppo: string;
  coppie: number;
  /** La formula pubblicata, da sola. */
  formula: Esito;
  /** La formula con la correzione, come la usa il sito. */
  sito: Esito;
  /** La correzione applicata a ogni distanza, senza spegnersi: serve solo a mostrare perché il sito la spegne. */
  piena: Esito;
}

function gruppo(nome: string): GruppoVerifica {
  const g = (verifica.gruppi as GruppoVerifica[]).find((x) => x.gruppo === nome);
  if (!g) throw new Error(`Manca il gruppo «${nome}» in src/data/learn/nomi-scosse.json`);
  return g;
}

/** Anni, scosse e coppie comune–terremoto usati per tarare la correzione. */
export const taratura = correzione.taratura;
export const anniVerifica = verifica.anni;
/** Fino a quanti km dall'epicentro la correzione vale piena, da dove si spegne, fino a che profondità vale per i vulcani. */
export const correzioneKm = { piena: correzione.pienaKm, fino: correzione.finoKm, vulcano: correzione.vulcanoKm };

export const verificaTutti = gruppo('tutti');
export const verificaVicino = gruppo('entro 10 km');
export const verificaVulcani = gruppo('vulcani, entro 15 km');
export const verificaLontano = gruppo('150–400 km');
