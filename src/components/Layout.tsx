import { lazy, Suspense, useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { Activity, BookOpen, Ear, House, Landmark, LifeBuoy, Settings, X, type LucideIcon } from 'lucide-react';
import { useSettings } from '../state/settings';
import { useQuakeFeed } from '../state/quakes';
import { useQuakeAlerts, alertText } from '../hooks/useQuakeAlerts';
import { Logo } from './Logo';
import { DataStatus } from './DataStatus';
import { LoadingCards } from './ui';
import { TAGLINE } from '../lib/brand';
import { applyPendingUpdate } from '../lib/appUpdate';
import { AppErrorBoundary } from './AppErrorBoundary';
import { metaFor } from '../seo/pages';

// Pannello simulazioni: esiste solo in sviluppo, in produzione viene eliminato.
const SimPanel = import.meta.env.DEV ? lazy(() => import('../dev/SimPanel')) : null;

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  /** Altre pagine che "appartengono" a questa voce: la voce resta evidenziata anche lì. */
  section?: string[];
}

const HOME_ITEM: NavItem = { to: '/', label: 'Vicino a te', icon: House, end: true };
const QUAKES_ITEM: NavItem = { to: '/terremoti', label: 'Terremoti', icon: Activity };
const TOWN_ITEM: NavItem = { to: '/il-mio-comune', label: 'Il mio comune', icon: Landmark };
// «La casa ha dei danni» si cerca dopo una scossa forte: sta con «Cosa fare».
const SAFETY_ITEM: NavItem = { to: '/cosa-fare', label: 'Cosa fare', icon: LifeBuoy, section: ['/cosa-fare', '/danni-casa', '/prepara-la-casa'] };
// «Capire» è la parte culturale del progetto: ha una voce sua. Dentro ci sono anche «È vero?» e (sul telefono) «Analisi».
const learnItem = (section: string[]): NavItem => ({ to: '/capire', label: 'Capire', icon: BookOpen, section });

// Niente cassetto «Altro»: ogni voce dice cosa c'è dentro. Le stesse 5 voci, con le stesse icone, sul telefono
// e sul computer. «Analisi» (per esperti) è dentro «Capire»; Impostazioni a destra su computer, in «Il mio comune» sul telefono.
// «Capire» sta al centro: gli articoli sono l'anima del progetto (6/12/2026).
const LEARN_ITEM = learnItem(['/capire', '/e-vero', '/analisi', '/come-scriviamo']);
const NAV_ITEMS: NavItem[] = [HOME_ITEM, QUAKES_ITEM, LEARN_ITEM, TOWN_ITEM, SAFETY_ITEM];
const BOTTOM_NAV = NAV_ITEMS;
const TOP_NAV = NAV_ITEMS;

/** true se `pathname` è la pagina `base` o una sua sotto-pagina (es. /capire/magnitudo). */
function isUnder(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

function NavLinks({ items, className }: { items: NavItem[]; className: string }) {
  const { pathname } = useLocation();
  return (
    <>
      {items.map(({ to, label, icon: Icon, end, section }) => {
        const cls = className;
        const content = (
          <>
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </>
        );
        if (!section) {
          return (
            <NavLink key={to} to={to} end={end} className={cls}>
              {content}
            </NavLink>
          );
        }
        // Voce "sezione": "page" sulla sua pagina, "true" sulle pagine che le appartengono.
        const current = pathname === to ? 'page' : section.some((p) => isUnder(pathname, p)) ? 'true' : undefined;
        return (
          <Link key={to} to={to} className={cls} aria-current={current}>
            {content}
          </Link>
        );
      })}
    </>
  );
}

/** Dopo un cambio pagina: torna in cima e sposta il focus sul titolo (per i lettori di schermo). */
function useRouteFocus() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  // Titolo della scheda del browser (e descrizione), uguali a quelli delle pagine generate al build.
  useEffect(() => {
    const meta = metaFor(pathname);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  }, [pathname]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    const h1 = document.querySelector<HTMLElement>('#main h1');
    h1?.focus({ preventScroll: true });
  }, [pathname]);
  // Indirizzi con un punto preciso della pagina (/capire/glossario#faglia, /e-vero#rumor-animali): ci andiamo.
  // Se quel punto arriva un attimo dopo (pagine che scaricano i loro dati), riproviamo per un secondo e mezzo.
  useEffect(() => {
    if (!hash) return;
    let id: string;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    let tries = 0;
    let timer = 0;
    const go = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView();
        el.focus({ preventScroll: true });
      } else if (tries++ < 15) timer = window.setTimeout(go, 100);
    };
    go();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
}

function NewQuakeBanner() {
  const feed = useQuakeFeed();
  const { settings } = useSettings();
  const { pathname } = useLocation();
  const { latest, dismiss } = useQuakeAlerts(feed.data);
  const text = latest ? alertText(latest, settings) : null;

  // Se l'utente apre la pagina di quella scossa, l'avviso ha fatto il suo lavoro.
  useEffect(() => {
    if (latest && pathname === `/terremoto/${latest.id}`) dismiss();
  }, [latest, pathname, dismiss]);
  return (
    <div className="banner-region" aria-live="polite">
      {latest && text && (
        <div className="banner">
          <Link to={`/terremoto/${latest.id}`} className="banner__link" onClick={dismiss}>
            <span className="strong">Nuova {text.title.charAt(0).toLowerCase() + text.title.slice(1)}</span>
            <span>{text.body}</span>
          </Link>
          <button type="button" className="icon-btn" onClick={dismiss} aria-label="Chiudi avviso">
            <X aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function Layout() {
  useRouteFocus();
  const { pathname } = useLocation();
  const first = useRef(true);
  // Se è pronta una versione nuova del sito, la usiamo al cambio di pagina: la nuova pagina si carica da zero.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    applyPendingUpdate();
  }, [pathname]);

  return (
    <div className="app">
      <a href="#main" className="skip-link">
        Vai al contenuto
      </a>
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__identity">
            <Logo />
          </div>
          <nav className="top-nav" aria-label="Menu principale">
            <NavLinks items={TOP_NAV} className="top-nav__link" />
          </nav>
          {/* Su computer: Impostazioni con la scritta, in stile leggero. Sul telefono stanno in «Il mio comune». */}
          <NavLink to="/impostazioni" className="header-settings" title="Impostazioni">
            <Settings aria-hidden="true" /> <span className="header-settings__label">Impostazioni</span>
          </NavLink>
          <Link to="/ho-sentito" className="btn--felt-small" aria-label="Ho sentito una scossa">
            <Ear aria-hidden="true" />
            <span className="only-wide">Ho sentito una scossa</span>
            <span className="only-narrow">Ho sentito</span>
          </Link>
        </div>
      </header>

      <NewQuakeBanner />

      <main id="main" className="app-main">
        <Suspense fallback={<div className="container"><LoadingCards label="Sto aprendo la pagina…" /></div>}>
          {/* La chiave azzera il messaggio d’errore quando si cambia pagina. */}
          <AppErrorBoundary key={pathname}>
            <Outlet />
          </AppErrorBoundary>
        </Suspense>
      </main>

      <footer className="app-footer">
        <div className="container stack-sm">
          <DataStatus compact />
          <p className="small muted">
            Dati: <a href="https://terremoti.ingv.it/" target="_blank" rel="noopener noreferrer">INGV</a> (licenza CC BY 4.0).{' '}
            <strong>Quake Italia</strong> — {TAGLINE} Progetto indipendente e gratuito: non è un sito ufficiale dell'INGV e
            non è un sistema di allerta. In caso di emergenza chiama il <a href="tel:112">112</a>.
          </p>
          <p className="small footer-links">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/termini">Termini d’uso</Link>
            <Link to="/informazioni">Informazioni e crediti</Link>
            <Link to="/come-scriviamo">Come scriviamo gli articoli</Link>
            <Link to="/dati">Dati aperti</Link>
            <Link to="/impostazioni">Impostazioni</Link>
            <Link to="/analisi">Analisi per esperti</Link>
          </p>
        </div>
      </footer>

      {/* Sul telefono 5 voci grandi e leggibili; le altre pagine sono raccolte in "Altro". */}
      <nav className="bottom-nav" aria-label="Menu principale">
        <NavLinks items={BOTTOM_NAV} className="bottom-nav__link" />
      </nav>

      {SimPanel && (
        <Suspense fallback={null}>
          <SimPanel />
        </Suspense>
      )}
    </div>
  );
}
