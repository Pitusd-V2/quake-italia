import { Fragment, lazy, Suspense, useId, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { useSettings } from '../state/settings';
import { useQuakeFeed } from '../state/quakes';
import { useNow } from '../hooks/useNow';
import { distanceKm } from '../lib/geo';
import { levelStartMags, MAG_LEVELS, magLevel, placeText, SHALLOW_KM } from '../lib/describe';
import { formatInt, formatMag, hoursAgo } from '../lib/format';
import type { LatLon } from '../lib/types';
import { isLat, isLon } from '../lib/sanitize';
import { QuakeCard, QuakeList } from '../components/QuakeCard';
import { LevelBars } from '../components/MagBadge';
import { ErrorBox, LoadingCards, PageHeader, Segmented, Switch } from '../components/ui';

const QuakeMap = lazy(() => import('../components/QuakeMap'));

type Period = '24h' | '3g' | '7g';
type View = 'elenco' | 'mappa';
const PERIOD_HOURS: Record<Period, number> = { '24h': 24, '3g': 72, '7g': 168 };
const PERIODS: { value: Period; label: string }[] = [
  { value: '24h', label: 'Ultime 24 ore' },
  { value: '3g', label: '3 giorni' },
  { value: '7g', label: '7 giorni' },
];
/** Come il periodo viene scritto nel riassunto del pulsante "Filtri". */
const PERIOD_SUMMARY: Record<Period, string> = {
  '24h': 'Ultime 24 ore',
  '3g': 'Ultimi 3 giorni',
  '7g': 'Ultimi 7 giorni',
};
const VIEWS: { value: View; label: string }[] = [
  { value: 'elenco', label: 'Elenco' },
  { value: 'mappa', label: 'Mappa' },
];

function parseCenter(s: string | null): LatLon | null {
  const m = s?.split(',').map(Number);
  return m && m.length === 2 && isLat(m[0]) && isLon(m[1]) ? { lat: m[0], lon: m[1] } : null;
}

/** I nomi delle scosse: il grado Mercalli vicino all'epicentro e, per orientarsi, la magnitudo da cui parte a 10 km. */
export function MapLegend() {
  const from = levelStartMags(10);
  const mag = (m: number | null | undefined) => (m == null ? '' : formatMag(m));
  return (
    <ul className="legend" aria-label="Legenda dei colori">
      {MAG_LEVELS.map((l) => (
        <li key={l.level} style={{ ['--lvl' as string]: `var(--lvl${l.level})` }}>
          <span className="legend__dot" aria-hidden="true" />
          <LevelBars level={l.level} />
          <span>
            {l.name}
            <span className="muted">
              {' '}
              · grado {l.mcs} · {l.level === 0 ? `sotto ${mag(from[1])}` : `da ${mag(from[l.level])}`}
            </span>
          </span>
        </li>
      ))}
      <li className="legend__note small muted">
        Il nome dice come si sente la scossa vicino all’epicentro (il grado della scala Mercalli). Le magnitudo valgono per
        una scossa a 10 km di profondità, la più comune in Italia. Più vicina alla superficie (fino a {SHALLOW_KM} km), la
        stessa scossa si sente più forte vicino all’epicentro, ma in un’area più piccola. Ai vulcani (Campi Flegrei,
        Ischia, Vesuvio, Etna) le scosse superficiali si smorzano prima. <Link to="/dati#nomi-scosse">Come lo calcoliamo</Link>
      </li>
    </ul>
  );
}

export function QuakesPage() {
  const { settings, update } = useSettings();
  const feed = useQuakeFeed();
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<string | null>(null);
  // Pannello dei filtri chiuso all'inizio: l'elenco deve vedersi subito, anche sul telefono.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();
  const filtersBtn = useRef<HTMLButtonElement>(null);

  const period = (PERIODS.some((p) => p.value === params.get('periodo')) ? params.get('periodo') : '24h') as Period;
  const view = (params.get('vista') === 'mappa' ? 'mappa' : 'elenco') as View;
  const onlyNear = params.get('vicino') === '1' && !!settings.home;
  const center = parseCenter(params.get('centro'));

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (v === null) next.delete(k);
    else next.set(k, v);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    if (!feed.data) return [];
    const since = hoursAgo(PERIOD_HOURS[period], now.getTime()).getTime();
    return feed.data.filter(
      (q) =>
        q.time.getTime() >= since &&
        // «Microscosse» come il nome sulle schede: dipende anche dalla profondità (e dai vulcani), non solo dal 2.
        (settings.showMicro || magLevel(q.mag, q.depthKm, q).level > 0) &&
        (!onlyNear || distanceKm(settings.home!, q) <= settings.radiusKm),
    );
  }, [feed.data, period, now, settings.showMicro, settings.home, settings.radiusKm, onlyNear]);

  const strongest = list.reduce<(typeof list)[number] | undefined>((a, b) => (!a || b.mag > a.mag ? b : a), undefined);
  const selectedQuake = selected ? list.find((q) => q.id === selected) : undefined;

  // Riassunto dei filtri attivi, sempre visibile nel pulsante anche a pannello chiuso.
  const filterSummary = [
    PERIOD_SUMMARY[period],
    onlyNear ? `entro ${settings.radiusKm} km da ${settings.home!.name}` : 'tutta Italia',
    ...(settings.showMicro ? ['anche le microscosse'] : []),
  ];

  const closeFilters = () => {
    setFiltersOpen(false);
    filtersBtn.current?.focus();
  };

  return (
    <div className={`container ${view === 'mappa' ? 'container--wide' : ''} stack-lg quakes-page`}>
      <PageHeader title="Terremoti in Italia" intro="Tutti i terremoti registrati dall'INGV, dal più recente." />

      {/* Barra compatta: Elenco/Mappa sempre a vista, il resto dei filtri dietro un solo pulsante. */}
      <section className="quakes-toolbar" aria-label="Cosa vuoi vedere">
        <Segmented
          legend="Come vuoi vederli?"
          hideLegend
          options={VIEWS}
          value={view}
          onChange={(v) => setParam('vista', v === 'elenco' ? null : v)}
        />

        <button
          ref={filtersBtn}
          type="button"
          className="filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls={filtersId}
          onClick={() => setFiltersOpen((o) => !o)}
        >
          <span className="filters-toggle__title">
            <SlidersHorizontal aria-hidden="true" /> Filtri
            <span className="visually-hidden">:</span>
          </span>
          <span className="filters-toggle__summary">
            {filterSummary.map((s, i) => (
              <Fragment key={s}>
                {i > 0 && (
                  <>
                    <span className="visually-hidden">, </span>
                    <span className="filters-toggle__sep" aria-hidden="true">
                      {' · '}
                    </span>
                  </>
                )}
                {s}
              </Fragment>
            ))}
          </span>
          <span className="filters-toggle__action">
            {filtersOpen ? 'Chiudi' : 'Cambia'}
            {filtersOpen ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </span>
        </button>

        <div
          id={filtersId}
          className="card filters filters-panel"
          hidden={!filtersOpen}
          onKeyDown={(e) => {
            if (e.key === 'Escape') closeFilters();
          }}
        >
          <Segmented legend="Periodo" options={PERIODS} value={period} onChange={(v) => setParam('periodo', v === '24h' ? null : v)} />
          {settings.home && (
            <Switch
              label={`Solo vicino a ${settings.home.name}`}
              description={`Entro ${settings.radiusKm} km`}
              checked={onlyNear}
              onChange={(v) => setParam('vicino', v ? '1' : null)}
            />
          )}
          <Switch
            label="Mostra anche le microscosse"
            description="Scosse che di solito le persone non sentono: in genere sotto magnitudo 2, un po’ di più se profonde"
            checked={settings.showMicro}
            onChange={(v) => update({ showMicro: v })}
          />
          <button type="button" className="btn btn--primary btn--block" onClick={closeFilters}>
            Fatto
          </button>
        </div>
      </section>

      {feed.isPending && <LoadingCards />}
      {feed.isError && !feed.data && <ErrorBox message={(feed.error as Error).message} onRetry={() => feed.refetch()} />}

      {feed.data && (
        <p className="summary" role="status">
          <span className="strong">{formatInt(list.length)}</span> {list.length === 1 ? 'terremoto' : 'terremoti'}
          {strongest && (
            <>
              . Il più forte: magnitudo <span className="strong">{formatMag(strongest.mag)}</span>, {placeText(strongest.place).full}.
            </>
          )}
        </p>
      )}

      {feed.data && view === 'elenco' && (
        <QuakeList
          quakes={list}
          now={now}
          home={settings.home}
          emptyText="Nessun terremoto in questo periodo con questi filtri. Prova un periodo più lungo."
        />
      )}

      {feed.data && view === 'mappa' && (
        <div className="map-layout">
          <Suspense fallback={<div className="quake-map quake-map--loading">Sto caricando la mappa…</div>}>
            <QuakeMap
              quakes={list}
              home={settings.home}
              selectedId={selected}
              onSelect={setSelected}
              focus={center ? { center, zoom: 9 } : 'italy'}
              className="quake-map--page"
            />
          </Suspense>
          <aside className="map-side stack" aria-live="polite">
            {selectedQuake ? (
              <>
                <h2 className="visually-hidden">Terremoto selezionato</h2>
                <QuakeCard quake={selectedQuake} now={now} home={settings.home} headingLevel={3} />
                <button type="button" className="btn btn--ghost" onClick={() => setSelected(null)}>
                  Chiudi
                </button>
              </>
            ) : (
              <p className="muted">Tocca un cerchio sulla mappa per vedere di che terremoto si tratta.</p>
            )}
            <h2 className="h3">Legenda</h2>
            <p className="small muted">Più il cerchio è grande, più la scossa è forte. Il contorno scuro indica le scosse dell'ultima ora.</p>
            <MapLegend />
          </aside>
        </div>
      )}

      <QuakesGuide />
    </div>
  );
}

/**
 * Come leggere l'elenco: poche righe fisse in fondo alla pagina, per chi non sa cosa guardare. Non cambiano con i dati,
 * quindi sono anche nell'HTML generato al build (Google legge una pagina con del testo, non solo «in caricamento»).
 * Niente numeri che invecchiano: ogni fatto viene da un articolo, che ha le fonti.
 */
function QuakesGuide() {
  return (
    <section className="card stack quakes-guide" aria-labelledby="quakes-guide-title">
      <h2 id="quakes-guide-title" className="h3">
        Come leggere questo elenco
      </h2>
      <p>
        <span className="strong">Da dove arrivano.</span> Sono i terremoti che la rete sismica dell’INGV registra in Italia e nei mari vicini;
        la pagina li riprende dall’INGV e si aggiorna da sola ogni minuto. Dopo circa 2 minuti arriva una stima automatica, che i
        sismologi di turno rivedono di solito entro mezz’ora: per questo magnitudo e luogo possono cambiare un po’.{' '}
        <Link to="/capire/come-si-trova-un-terremoto">Come l’INGV trova un terremoto</Link>.
      </p>
      <p>
        <span className="strong">La magnitudo.</span> Misura quanto è grande la scossa alla sorgente, non quanto si sente in un posto. La
        scala non è lineare: ogni punto in più vuol dire circa 32 volte più energia. Sotto magnitudo 2 le persone di solito non sentono
        niente. <Link to="/capire/magnitudo-e-intensita">Magnitudo e intensità</Link>.
      </p>
      <p>
        <span className="strong">Luogo e profondità.</span> Il luogo è l’epicentro, il punto in superficie sopra quello in cui la rottura è
        cominciata. A parità di magnitudo, una scossa superficiale si sente più forte vicino all’epicentro; sotto la Calabria ci sono
        anche terremoti a centinaia di chilometri di profondità. <Link to="/capire/perche-l-italia-trema">Perché l’Italia trema</Link>.
      </p>
      <p>
        <span className="strong">Perché sono così tanti.</span> Ogni giorno l’INGV ne registra decine, quasi tutti piccolissimi: le scosse
        deboli sono moltissime, quelle forti rare. <Link to="/capire/tante-piccole-poche-grandi">Tante piccole, poche grandi</Link> ·{' '}
        <Link to="/capire/i-terremoti-sono-aumentati">I terremoti sono aumentati?</Link>
      </p>
      <p>
        <span className="strong">Cosa non dice.</span> L’elenco racconta cosa è già successo: nessuno sa dire se dopo una scossa ne arriverà
        una più forte. <Link to="/capire/si-possono-prevedere">Si possono prevedere i terremoti?</Link> ·{' '}
        <Link to="/capire/repliche-e-sequenze">Repliche e sequenze</Link>
      </p>
      <p className="small muted">
        Hai sentito tremare? <Link to="/ho-sentito">Cerca la tua scossa</Link> · <Link to="/cosa-fare">Cosa fare in caso di terremoto</Link>
      </p>
    </section>
  );
}
