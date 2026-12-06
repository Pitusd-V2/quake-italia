import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { CATALOG } from './catalog';
import { closedSlug, HomeReading, homeReadingItems, NEW_DAYS, newestArticles, questionOfTheDay } from './HomeReading';
import type { Quake } from '../lib/types';

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const newest = () => [...CATALOG].map((c) => c.scritto).sort().at(-1)!;

describe('Home: il blocco «Da leggere»', () => {
  it('i nuovi sono gli ultimi articoli scritti', () => {
    const [a, b] = newestArticles(2);
    expect(a.scritto).toBe(newest());
    expect(a.scritto >= b.scritto).toBe(true);
    for (const c of CATALOG) expect(c.scritto <= a.scritto).toBe(true);
  });

  it('la domanda di oggi resta la stessa per tutto il giorno, cambia il giorno dopo e non ripete i nuovi', () => {
    const fresh = newestArticles(2).map((c) => c.slug);
    const morning = questionOfTheDay(new Date('2026-12-01T06:00:00Z'), fresh)!;
    const evening = questionOfTheDay(new Date('2026-12-01T21:00:00Z'), fresh)!;
    const tomorrow = questionOfTheDay(new Date('2026-12-02T09:00:00Z'), fresh)!;
    expect(morning.slug).toBe(evening.slug);
    expect(tomorrow.slug).not.toBe(morning.slug);
    expect(fresh).not.toContain(morning.slug);
  });

  it('in un giorno tranquillo: due nuovi (con «Nuovo» solo per due settimane) e la domanda di oggi', () => {
    const day = newest();
    const soon = homeReadingItems(at(day));
    expect(soon.urgent).toBe(false);
    expect(soon.items).toHaveLength(3);
    expect(soon.items[0].badge).toBe('Nuovo');
    expect(soon.items[2].note).toBe('La domanda di oggi');
    const later = new Date(Date.parse(`${day}T12:00:00Z`) + (NEW_DAYS + 1) * 86_400_000);
    expect(homeReadingItems(later).items[0].badge).toBeUndefined();
  });

  it('durante una sequenza vicina mostra le domande di quel momento', () => {
    const now = new Date('2026-12-01T12:00:00Z');
    const seq = { id: 'x', lat: 42.8, lon: 13.1, mag: 4.3, depthKm: 9, magType: 'ML', place: '4 km E Norcia (PG)', time: new Date(now.getTime() - 3_600_000 * 5) } as Quake;
    const r = homeReadingItems(now, seq);
    expect(r.urgent).toBe(true);
    expect(r.items.map((i) => i.card.slug)).toEqual(['repliche-e-sequenze', 'foreshock']);
  });

  it('nei giorni tranquilli il primo articolo è in evidenza; durante una sequenza resta l’elenco delle domande', () => {
    const now = new Date('2026-12-01T12:00:00Z');
    const html = (props: Parameters<typeof HomeReading>[0]) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomeReading, props)));
    const calm = html({ now, featured: true });
    const first = homeReadingItems(now).items[0].card;
    expect(calm).toContain('home-feature');
    expect(calm).toContain('Da leggere oggi');
    expect(calm).not.toContain('Chiudi');
    expect(html({ now, featured: true, onClose: () => {} })).toContain('>Chiudi</button>');
    expect(calm).toContain(`href="/capire/${first.slug}"`);
    const seq = { id: 'x', lat: 42.8, lon: 13.1, mag: 4.3, depthKm: 9, magType: 'ML', place: '4 km E Norcia (PG)', time: new Date(now.getTime() - 3_600_000 * 5) } as Quake;
    const busy = html({ now, sequence: seq, featured: true });
    expect(busy).not.toContain('home-feature');
    expect(busy).toContain('Da leggere adesso');
  });

  it('il riquadro chiuso si ricorda solo con uno slug scritto bene', () => {
    expect(closedSlug({ slug: 'onde-e-sismografi' })).toBe('onde-e-sismografi');
    expect(closedSlug({ slug: '<script>' })).toBeUndefined();
    expect(closedSlug(null)).toBeUndefined();
    expect(closedSlug('onde-e-sismografi')).toBeUndefined();
  });
});
