import { describe, expect, it } from 'vitest';
import { spaceBetweenTags } from '../../scripts/html-spacing.mjs';

describe('Spazi tra le parole nelle pagine per Google', () => {
  it('separa titolo e descrizione di una scheda', () => {
    expect(spaceBetweenTags('<span class="strong">È vero? Le voci sui terremoti</span><span class="muted">Previsioni, «tempo»</span>')).toBe(
      '<span class="strong">È vero? Le voci sui terremoti</span> <span class="muted">Previsioni, «tempo»</span>',
    );
  });

  it('separa le voci del menu, anche con più elementi in mezzo', () => {
    expect(spaceBetweenTags('<a><span>Vicino a te</span></a><a class="x"><span>Terremoti</span></a>')).toBe(
      '<a><span>Vicino a te</span></a> <a class="x"><span>Terremoti</span></a>',
    );
  });

  it('non tocca testo già spaziato, né i tag senza parole intorno', () => {
    const ok = '<p>Una <strong>parola</strong> in mezzo.</p><div><span></span><span>x</span></div>';
    expect(spaceBetweenTags(ok)).toBe(ok);
  });

  it('funziona anche con tre pezzi di fila', () => {
    expect(spaceBetweenTags('<span>A</span><span>B</span><span>C</span>')).toBe('<span>A</span> <span>B</span> <span>C</span>');
  });
});

describe('Spazi tra le parole: icone in mezzo', () => {
  it('separa le voci del menu anche quando c’è un’icona tra le due', () => {
    expect(spaceBetweenTags('<a><span>Vicino a te</span></a><a><svg viewBox="0 0 24 24"><path d="M1 1"></path></svg><span>Terremoti</span></a>')).toBe(
      '<a><span>Vicino a te</span></a> <a><svg viewBox="0 0 24 24"><path d="M1 1"></path></svg><span>Terremoti</span></a>',
    );
  });
});
