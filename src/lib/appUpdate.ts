/**
 * Aggiornamenti del sito già aperto.
 *
 * Il sito si salva sul dispositivo (service worker). Quando pubblichiamo una versione nuova, chi ha la pagina aperta
 * sta ancora usando il codice vecchio; e il codice vecchio, per le parti che si scaricano solo quando servono (per
 * esempio la mappa), chiede file che sul server non ci sono più. Qui le regole per passare alla versione nuova
 * senza pagine bianche e senza ricariche a sorpresa mentre si legge.
 */

const KEY = 'quakeitalia:ricarica-aggiornamento';
/** Se abbiamo già ricaricato da poco e il problema resta, non ricarichiamo di nuovo: si mostra un messaggio. */
const PAUSA_MS = 30_000;
/** Nei primi secondi, se nessuno ha ancora toccato la pagina, una ricarica non disturba. */
const APPENA_APERTA_MS = 10_000;

let inAttesa = false;
let toccata = false;

/** Un errore di codice che non si scarica: di solito un file della versione precedente, tolto dal server. */
export function isChunkError(err: unknown): boolean {
  const msg = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch dynamically|ChunkLoadError|Unable to preload CSS|Outdated Optimize Dep/i.test(
    msg,
  );
}

/**
 * Ricarica la pagina, ma non due volte di fila: se l'ultima ricarica fatta da qui è di meno di 30 secondi fa,
 * restituisce false e non fa niente (il problema non era la versione vecchia).
 */
export function reloadOnce(now = Date.now()): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (now - last < PAUSA_MS) return false;
    sessionStorage.setItem(KEY, String(now));
  } catch {
    // Senza sessionStorage (alcune modalità private) non possiamo evitare un giro di ricariche: meglio il messaggio.
    return false;
  }
  window.location.reload();
  return true;
}

/** Da chiamare una volta all'avvio: ricorda se la persona ha già iniziato a usare la pagina. */
export function watchInteraction() {
  const segna = () => {
    toccata = true;
    for (const t of EVENTI) window.removeEventListener(t, segna, true);
  };
  for (const t of EVENTI) window.addEventListener(t, segna, { capture: true, passive: true });
}
const EVENTI = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/**
 * È pronta una versione nuova. Se la pagina è appena stata aperta e nessuno l'ha toccata, si ricarica subito;
 * altrimenti la versione nuova parte al prossimo cambio di pagina (vedi {@link applyPendingUpdate}).
 */
export function onUpdateReady(sinceLoadMs = performance.now()) {
  if (!toccata && sinceLoadMs < APPENA_APERTA_MS) window.location.reload();
  else inAttesa = true;
}

/** Al cambio di pagina: se c'è una versione nuova in attesa, carica la nuova pagina da zero, con il codice nuovo. */
export function applyPendingUpdate(): boolean {
  if (!inAttesa) return false;
  inAttesa = false;
  window.location.reload();
  return true;
}
