/**
 * Registrazione del service worker e aggiornamenti (solo nel browser, non nelle pagine generate al build).
 * Regole in src/lib/appUpdate.ts.
 */
import { registerSW } from 'virtual:pwa-register';
import { onUpdateReady, reloadOnce, watchInteraction } from './lib/appUpdate';

/** Ogni quanto, al massimo, chiediamo al server se c'è una versione nuova. */
const CONTROLLO_MS = 10 * 60_000;
const OGNI_ORA_MS = 60 * 60_000;

export function startPwa() {
  watchInteraction();

  // Vite avvisa qui se una parte di codice da scaricare non c'è più (versione precedente tolta dal server).
  window.addEventListener('vite:preloadError', () => {
    reloadOnce();
  });

  registerSW({
    immediate: true,
    // La versione nuova è attiva: niente ricarica a sorpresa se si sta leggendo (vedi onUpdateReady).
    onNeedReload: () => onUpdateReady(),
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      let ultimo = Date.now();
      const controlla = () => {
        if (!navigator.onLine || Date.now() - ultimo < CONTROLLO_MS) return;
        ultimo = Date.now();
        void reg.update().catch(() => undefined);
      };
      // Chi tiene il sito aperto (o l'app installata) riceve gli aggiornamenti quando ci torna, e comunque ogni ora.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') controlla();
      });
      setInterval(controlla, OGNI_ORA_MS);
    },
  });
}
