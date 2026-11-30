import { Link } from 'react-router';
import { Activity, ChevronRight, History } from 'lucide-react';
import { ExternalLink, Notice } from '../components/ui';
import { findCard } from './catalog';
import type { Situazione, VoceDiario } from './articleTypes';

const longDate = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dateText = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));
const DAY = 86_400_000;

/** Quanti giorni sono passati dalla pubblicazione del bollettino (oggi, nel browser di chi legge). */
export function daysSince(iso: string, now = Date.now()): number {
  return Math.floor((now - Date.parse(`${iso}T00:00:00Z`)) / DAY);
}

/**
 * «La situazione» e il diario di un articolo su un fenomeno in corso.
 * I numeri vengono da un solo bollettino ufficiale, letto da una persona: niente dati presi in automatico.
 * Se il bollettino è più vecchio di `giorniValidita`, lo diciamo e rimandiamo all'elenco ufficiale dei bollettini.
 */
export function SituazioneBox({ s, diario = [], now = Date.now() }: { s: Situazione; diario?: VoceDiario[]; now?: number }) {
  const vecchio = daysSince(s.pubblicato, now) > s.giorniValidita;
  return (
    <section className="card stack situazione" aria-labelledby="situazione-titolo">
      <h2 id="situazione-titolo" className="icon-title">
        <Activity aria-hidden="true" /> La situazione
      </h2>
      <p className="small muted">
        I numeri del momento, dal {s.bollettino} (pubblicato il {dateText(s.pubblicato)}). Li aggiorniamo quando esce il
        bollettino successivo; ultimo aggiornamento il {dateText(s.letto)}.
      </p>

      {vecchio && (
        <Notice tone="warn" title="Potrebbero esserci numeri più nuovi">
          <p>
            Questo bollettino ha più di {s.giorniValidita} giorni e non lo abbiamo ancora sostituito. I bollettini aggiornati
            sono sul <ExternalLink href={s.elenco}>sito ufficiale</ExternalLink>.
          </p>
        </Notice>
      )}

      <dl className="situazione__dati">
        {s.dati.map((d) => (
          <div key={d.voce}>
            <dt>{d.voce}</dt>
            <dd>
              <span className="strong">{d.valore}</span>
              {(d.nota || d.pagina) && (
                <span className="small muted">
                  {d.nota}
                  {d.nota && d.pagina ? ' · ' : ''}
                  {d.pagina ? `pag. ${d.pagina}` : ''}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      {s.valutazione && (
        <blockquote className="situazione__valutazione">
          <p>«{s.valutazione.testo}»</p>
          <p className="small muted">La valutazione del bollettino{s.valutazione.pagina ? `, pag. ${s.valutazione.pagina}` : ''}.</p>
        </blockquote>
      )}

      <p className="small">
        Fonte: <ExternalLink href={s.url}>{s.bollettino}</ExternalLink>. Su cosa fare decidono la Protezione Civile e il tuo
        Comune: segui le loro indicazioni.
      </p>

      {diario.length > 0 && (
        <details className="situazione__diario">
          <summary>
            <History aria-hidden="true" className="inline-icon" /> Il diario: i fatti importanti ({diario.length})
          </summary>
          <p className="small muted">
            Qui segniamo solo i fatti che cambiano il quadro (livello di allerta, scosse più forti di prima, cambi nella
            velocità del suolo, studi importanti), ognuno con la sua fonte ufficiale. I numeri del riquadro, invece, si
            aggiornano a ogni bollettino.
          </p>
          <ol className="situazione__voci">
            {diario.map((v) => (
              <li key={`${v.data}-${v.testo}`}>
                <time dateTime={v.data} className="strong">
                  {dateText(v.data)}
                </time>
                <span>{v.testo}</span>
                <span className="small">
                  Fonte: <ExternalLink href={v.fonte.url}>{v.fonte.testo}</ExternalLink>
                </span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}

/**
 * La versione breve di «La situazione», per le pagine dove arriva chi vive vicino al fenomeno (scheda di un terremoto,
 * «Il mio comune», pagina iniziale). Gli stessi numeri dell'articolo, letti dal catalogo: si aggiornano insieme.
 * Mostra solo i numeri segnati «breve», con il periodo del bollettino e il link alla spiegazione: un numero da solo
 * spaventa, accanto alla spiegazione no.
 */
export function SituazioneBreve({ slug, nome, now = Date.now() }: { slug: string; nome: string; now?: number }) {
  const card = findCard(slug);
  const s = card?.situazione;
  if (!card || !s) return null;
  const vecchio = daysSince(s.pubblicato, now) > s.giorniValidita;
  const brevi = s.dati.filter((d) => d.breve);
  return (
    <section className="card stack-sm situazione situazione--breve" aria-labelledby={`breve-${slug}`}>
      <h2 id={`breve-${slug}`} className="icon-title">
        <Activity aria-hidden="true" /> {nome}: la situazione
      </h2>
      <p className="small muted">Ultimo bollettino ufficiale: {s.periodo}.</p>
      <ul className="situazione__brevi">
        {brevi.map((d) => (
          <li key={d.voce}>
            <span className="small muted">{d.voce}</span> <span className="strong">{d.valore}</span>
          </li>
        ))}
      </ul>
      {vecchio && (
        <p className="small">
          Potrebbe esserci un bollettino più nuovo: <ExternalLink href={s.elenco}>i bollettini ufficiali</ExternalLink>.
        </p>
      )}
      <Link to={`/capire/${slug}#situazione-titolo`} className="ask">
        <span className="strong">Cosa vogliono dire questi numeri</span>
        <ChevronRight aria-hidden="true" />
      </Link>
    </section>
  );
}
