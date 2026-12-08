import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

describe('Aggiornamenti del sito già aperto', () => {
  let reload: ReturnType<typeof vi.fn>;
  let store: Map<string, string>;

  beforeEach(() => {
    vi.resetModules();
    reload = vi.fn();
    store = new Map();
    vi.stubGlobal('window', { location: { reload }, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('riconosce i pezzi di codice che non si scaricano', async () => {
    const { isChunkError } = await import('./appUpdate');
    expect(isChunkError(new TypeError('Failed to fetch dynamically imported module: https://quakeitalia.it/assets/QuakeMap-abc.js'))).toBe(true);
    expect(isChunkError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isChunkError(new Error('error loading dynamically imported module'))).toBe(true);
    expect(isChunkError(new TypeError('Cannot read properties of undefined'))).toBe(false);
  });

  it('ricarica una volta sola, non in un giro senza fine', async () => {
    const { reloadOnce } = await import('./appUpdate');
    expect(reloadOnce(1_000_000)).toBe(true);
    expect(reloadOnce(1_010_000)).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(reloadOnce(1_040_000)).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('senza sessionStorage non ricarica (si mostra il messaggio)', async () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        throw new Error('bloccato');
      },
    });
    const { reloadOnce } = await import('./appUpdate');
    expect(reloadOnce()).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('versione nuova appena aperta la pagina: ricarica subito', async () => {
    const { onUpdateReady, applyPendingUpdate } = await import('./appUpdate');
    onUpdateReady(2_000);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(applyPendingUpdate()).toBe(false);
  });

  it('versione nuova mentre si legge: aspetta il cambio di pagina', async () => {
    const { onUpdateReady, applyPendingUpdate } = await import('./appUpdate');
    onUpdateReady(60_000);
    expect(reload).not.toHaveBeenCalled();
    expect(applyPendingUpdate()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(applyPendingUpdate()).toBe(false);
  });

  it('se la pagina è già stata toccata, niente ricarica anche nei primi secondi', async () => {
    const listeners: Record<string, () => void> = {};
    vi.stubGlobal('window', {
      location: { reload },
      addEventListener: (t: string, f: () => void) => void (listeners[t] = f),
      removeEventListener: vi.fn(),
    });
    const { onUpdateReady, watchInteraction } = await import('./appUpdate');
    watchInteraction();
    listeners.pointerdown();
    onUpdateReady(2_000);
    expect(reload).not.toHaveBeenCalled();
  });

  it('il messaggio d’errore ha il pulsante per ricaricare', async () => {
    const { AppErrorBoundary } = await import('../components/AppErrorBoundary');
    const b = new AppErrorBoundary({ children: null });
    b.state = { failed: true, reloading: false };
    const html = renderToStaticMarkup(createElement('div', null, b.render()));
    expect(html).toContain('Questa pagina non si è caricata');
    expect(html).toContain('Ricarica la pagina');
  });
});
