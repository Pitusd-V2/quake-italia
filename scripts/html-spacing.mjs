/**
 * Spazi tra le parole nell'HTML pronto per Google e per chi legge senza JavaScript.
 *
 * Nell'app molti testi sono pezzi uno accanto all'altro, come titolo e descrizione di una scheda:
 * `<span class="strong">È vero?</span><span class="muted">Previsioni…</span>`. Sullo schermo il CSS li mette su due
 * righe, ma nel codice non c'è nessuno spazio, e Google li legge attaccati: «terremotiPrevisioni».
 * Qui aggiungiamo uno spazio quando una parola finisce dentro un elemento e la successiva comincia nel successivo,
 * anche se in mezzo c'è un'icona (<svg>…</svg>), come nelle voci del menu.
 *
 * Tocca solo l'HTML scritto al build (scripts/prerender.mjs): nel browser l'app lo sostituisce appena parte.
 */
const INLINE = 'span|strong|a|time|em|b|code|dt|dd|small';
const END = String.raw`[\p{L}\p{N}.,:;!?»)%]`;
const START = String.raw`[\p{L}\p{N}«(]`;
// Un'icona intera, senza mai scavalcarne la fine: altrimenti l'espressione potrebbe inghiottire mezza pagina.
const SVG = String.raw`<svg\b(?:(?!</svg>)[\s\S])*</svg>`;
const CLOSE = String.raw`(?:</(?:${INLINE})>|${SVG})+`;
const OPEN = String.raw`(?:<(?:${INLINE}|br)\b[^>]*>|${SVG})+`;
const SPLIT = new RegExp(`(${END})(${CLOSE})(${OPEN})(${START})`, 'gu');

export function spaceBetweenTags(html) {
  // Si ripete finché cambia qualcosa: una corrispondenza «consuma» la lettera dopo, che può servire alla seguente.
  let out = html;
  for (let i = 0; i < 5; i++) {
    const next = out.replace(SPLIT, '$1$2 $3$4');
    if (next === out) break;
    out = next;
  }
  return out;
}
