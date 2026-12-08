import { useState, type CSSProperties } from 'react';
import type { Level } from '../lib/describe';
import { formatWhen } from '../lib/format';
import { formatKm } from '../lib/geo';
import { gradoHsit, HSIT_MIN_RISPOSTE, hsitEventPage, livelloGrado, nomeGrado, sentitaDa, type HsitComune, type HsitRisposte } from '../lib/hsit';
import { ExternalLink } from './ui';

/** Quanti comuni si vedono subito e quanti al massimo con «Mostra altri»: per gli altri c'è la mappa dell'INGV. */
const PRIMI = 6;
const AL_MASSIMO = 40;

const lvlStyle = (l: Level) => ({ '--lvl': `var(--lvl${l})` }) as CSSProperties;
const piu = (n: number, uno: string, tanti: string) => `${n.toLocaleString('it-IT')} ${n === 1 ? uno : tanti}`;

/**
 * «Cosa hanno risposto le persone»: le intensità per comune dei questionari dell'INGV, così come sono, accanto alla
 * nostra stima. Solo i comuni con almeno 3 risposte, come le mappe dell'INGV.
 */
export function HsitAnswers({ id, risposte, casa, now }: { id: string; risposte: HsitRisposte; casa: HsitComune | null; now: Date }) {
  const [tutti, setTutti] = useState(false);
  const validi = risposte.comuni.filter((c) => c.risposte >= HSIT_MIN_RISPOSTE);
  const visti = validi.slice(0, tutti ? AL_MASSIMO : PRIMI);
  const altri = validi.length - visti.length;
  const daControllare = validi.some((c) => c.grado >= 6);
  return (
    <section className="card stack" aria-labelledby="hsit-risposte">
      <h2 id="hsit-risposte">Cosa hanno risposto le persone</h2>
      {validi.length > 0 ? (
        <p>
          Finora {piu(risposte.totale, 'risposta', 'risposte')} al questionario «Hai Sentito Il Terremoto?» dell’INGV, da{' '}
          {piu(risposte.comuni.length, 'comune', 'comuni')}. Qui quelli con almeno {HSIT_MIN_RISPOSTE} risposte, dal più
          vicino all’epicentro.
        </p>
      ) : (
        <p>
          Finora {piu(risposte.totale, 'risposta', 'risposte')} al questionario «Hai Sentito Il Terremoto?» dell’INGV, ma
          nessun comune ne ha ancora almeno {HSIT_MIN_RISPOSTE}: troppo poche per dire come si è sentita.
        </p>
      )}
      {visti.length > 0 && (
        <ul className="legend hsit-list">
          {visti.map((c) => (
            <li key={`${c.nome}|${c.provincia}`} style={lvlStyle(livelloGrado(c.grado))}>
              <span className="legend__dot" aria-hidden="true" />
              <span>
                <span className="strong">{c.nome}</span>
                <span className="muted">
                  {' '}
                  · {formatKm(c.distanzaKm)}
                  {c === casa && ' · il tuo comune'}
                </span>
                <span className="block">
                  {nomeGrado(c.grado)} <span className="muted">· grado {gradoHsit(c.grado)} · {sentitaDa(c)}</span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {validi.length > PRIMI && (
        <div className="row">
          <button type="button" className="btn btn--ghost" aria-expanded={tutti} onClick={() => setTutti(!tutti)}>
            {tutti ? 'Mostra meno' : `Mostra altri ${Math.min(altri, AL_MASSIMO - PRIMI)} comuni`}
          </button>
        </div>
      )}
      {tutti && altri > 0 && <p className="small">E altri {piu(altri, 'comune', 'comuni')}: li trovi nella mappa dell’INGV.</p>}
      <p className="small muted">
        Sono dati preliminari: l’INGV li calcola in automatico dalle risposte dei cittadini
        {risposte.aggiornato && <> (aggiornati {formatWhen(risposte.aggiornato, now)})</>} e cambiano man mano che ne
        arrivano altre. Ogni grado vale per tutto il comune: dentro lo stesso comune c’è chi l’ha sentita di più e chi di
        meno.{daControllare && ' Dal VI grado in su, ricorda l’INGV, servono i controlli sul posto dei tecnici.'}
      </p>
      <p className="small">
        Fonte: INGV, Hai Sentito Il Terremoto (www.hsit.it).{' '}
        <ExternalLink href={hsitEventPage(id)}>Mappa e tabelle complete</ExternalLink>. Hai sentito la scossa?{' '}
        <a href="#hsit">Rispondi anche tu</a>.
      </p>
    </section>
  );
}
