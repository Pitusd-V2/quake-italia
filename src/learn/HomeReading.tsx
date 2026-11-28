import { Link } from 'react-router';
import { ArrowRight, BookOpen, ChevronRight } from 'lucide-react';
import { CATALOG, findCard } from './catalog';
import { contextOf, slugsForQuake } from './suggest';
import type { ArticleCard } from './articleTypes';
import type { Quake } from '../lib/types';

/** Per quanti giorni un articolo appena scritto porta l'etichetta «Nuovo». */
export const NEW_DAYS = 14;
const DAY = 86_400_000;

/** I giorni passati da una data AAAA-MM-GG (a mezzanotte UTC) a oggi. */
const daysSince = (iso: string, now: Date) => Math.floor((now.getTime() - Date.parse(`${iso}T00:00:00Z`)) / DAY);

/** Gli articoli dal più recente: a parità di data, l'ultimo nel catalogo (scritto dopo) viene prima. */
export function newestArticles(n: number, catalog: readonly ArticleCard[] = CATALOG): ArticleCard[] {
  return catalog
    .map((c, i) => ({ c, i }))
    .sort((a, b) => b.c.scritto.localeCompare(a.c.scritto) || b.i - a.i)
    .slice(0, n)
    .map((x) => x.c);
}

/**
 * «La domanda di oggi»: un articolo che cambia ogni giorno (lo stesso per tutti, tutto il giorno), scelto tra quelli
 * che non sono già in mostra. Così anche gli articoli più vecchi tornano in vista. Nessun caso: dipende solo dalla data.
 */
export function questionOfTheDay(now: Date, exclude: readonly string[], catalog: readonly ArticleCard[] = CATALOG): ArticleCard | undefined {
  const pool = catalog.filter((c) => !exclude.includes(c.slug)).sort((a, b) => a.slug.localeCompare(b.slug));
  if (!pool.length) return undefined;
  const day = Math.floor((now.getTime() + 3_600_000) / DAY); // circa l'ora italiana: cambia intorno a mezzanotte
  return pool[day % pool.length];
}

interface Item {
  card: ArticleCard;
  badge?: string;
  note?: string;
}

/** Cosa mostrare: durante una sequenza vicina, le domande di quel momento; negli altri giorni, i nuovi e la domanda di oggi. */
export function homeReadingItems(now: Date, sequence?: Quake): { urgent: boolean; items: Item[] } {
  if (sequence) {
    const slugs = slugsForQuake(contextOf(sequence, now, { sequence: true })).slice(0, 2);
    const items = slugs.map((s) => findCard(s)).filter((c): c is ArticleCard => !!c);
    if (items.length) return { urgent: true, items: items.map((card) => ({ card })) };
  }
  const fresh = newestArticles(2);
  const items: Item[] = fresh.map((card) => ({ card, badge: daysSince(card.scritto, now) <= NEW_DAYS ? 'Nuovo' : undefined }));
  const today = questionOfTheDay(
    now,
    fresh.map((c) => c.slug),
  );
  if (today) items.push({ card: today, note: 'La domanda di oggi' });
  return { urgent: false, items };
}

/** Il blocco «Da leggere» della home: porta a «Capire», sotto le notizie (mai davanti). */
export function HomeReading({ now, sequence }: { now: Date; sequence?: Quake }) {
  const { urgent, items } = homeReadingItems(now, sequence);
  if (!items.length) return null;
  return (
    <section className="card stack home-reading" aria-labelledby="home-reading-title">
      <h2 id="home-reading-title" className="icon-title">
        <BookOpen aria-hidden="true" /> {urgent ? 'Da leggere adesso' : 'Da leggere'}
      </h2>
      <ul className="ask-list">
        {items.map(({ card, badge, note }) => (
          <li key={card.slug}>
            <Link to={`/capire/${card.slug}`} className="ask">
              <span>
                <span className="strong">
                  {badge && <span className="badge-new">{badge}</span>}
                  {card.domanda}
                </span>
                <span className="small muted">
                  {note ? `${note} · ` : ''}
                  {card.titolo} · {card.minuti} minuti
                </span>
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/capire" className="home-reading__all">
        Tutti i {CATALOG.length} articoli di Capire <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
}
