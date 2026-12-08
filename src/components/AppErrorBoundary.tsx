import { Component, type ReactNode } from 'react';
import { isChunkError, reloadOnce } from '../lib/appUpdate';

/**
 * Se una pagina si rompe, mostriamo un messaggio invece di una pagina bianca.
 * Se il problema è un pezzo di codice della versione precedente (succede subito dopo un aggiornamento del sito),
 * la pagina si ricarica da sola, una volta.
 */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean; reloading: boolean }> {
  state = { failed: false, reloading: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (isChunkError(error) && reloadOnce()) this.setState({ reloading: true });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.state.reloading)
      return (
        <div className="container">
          <p className="muted" role="status">
            Sto caricando la versione nuova del sito…
          </p>
        </div>
      );
    return (
      <div className="container stack">
        <div className="notice notice--warn" role="alert">
          <div className="notice__body stack-sm">
            <p className="strong">Questa pagina non si è caricata</p>
            <p>Succede di rado, per esempio subito dopo un aggiornamento del sito o se la connessione si interrompe. Di solito basta ricaricare.</p>
            <div className="row">
              <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
                Ricarica la pagina
              </button>
              {/* Link normale, non del router: la pagina iniziale si carica da zero. */}
              <a href="/" className="btn btn--secondary">
                Vai alla pagina iniziale
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
