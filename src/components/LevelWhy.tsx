import { Link } from 'react-router';
import { DAMAGE_MAG, DEEP_KM, depthText, levelOfIntensity, magLevel, MODERATA_MAG, NEAR_KM, SHALLOW_KM } from '../lib/describe';
import { formatInt, formatMag } from '../lib/format';
import { TARATURA, volcanicArea } from '../lib/intensity';
import { mcsDegree } from '../lib/mcs';
import type { Quake } from '../lib/types';

const num = (v: number) => String(v).replace('.', ',');
const roman = (i: number) => mcsDegree(Math.min(12, Math.max(1, Math.round(i))))?.roman ?? '';

/**
 * «Perché "Moderata"?»: da dove viene il nome di questa scossa, con i suoi numeri. Chiuso di base: chi vuole capire lo
 * apre, gli altri leggono solo il nome. Il metodo completo è in «Dati aperti».
 */
export function LevelWhy({ quake }: { quake: Quake }) {
  const lvl = magLevel(quake.mag, quake.depthKm, quake);
  const area = volcanicArea(quake);
  const deep = quake.depthKm > DEEP_KM;
  const shallow = quake.depthKm <= SHALLOW_KM;
  const depth = depthText(quake.depthKm, quake);
  // Il nome è salito per le soglie dei danni (o per quella del IV grado), non per la formula.
  const raised = lvl.level > levelOfIntensity(lvl.intensity);
  const step = shallow ? DAMAGE_MAG.shallowStep : 0;
  return (
    <details className="details">
      <summary>Perché «{lvl.name}»?</summary>
      <div className="stack-sm">
        <p>
          Il nome dice come si sente la scossa vicino all’epicentro, a circa {NEAR_KM} km: è il grado della scala Mercalli
          che ci aspettiamo lì. Per questa scossa, di magnitudo {formatMag(quake.mag)} e {depth.startsWith('quasi') ? depth : `a ${depth}`}, la
          stima è {lvl.level === 0 ? 'sotto il II grado: quasi nessuno la sente' : `circa il grado ${roman(lvl.intensity)}`}.
          {area && (
            <>
              {' '}
              È {area === 'Etna' ? 'sull’Etna' : area === 'Ischia' ? 'a Ischia' : area === 'Vesuvio' ? 'al Vesuvio' : 'ai Campi Flegrei'} e molto
              superficiale: lì le onde si smorzano prima che nel resto d’Italia, e la stima ne tiene conto.
            </>
          )}
          {deep && (
            <>
              {' '}
              È una scossa profonda: le persone la sentono un po’ più di quanto dica la formula, e per questo aggiungiamo un
              grado.
            </>
          )}
        </p>
        {raised && lvl.level === 2 && (
          <p>
            Da magnitudo {num(MODERATA_MAG)} il nome è almeno «Moderata»: vicino all’epicentro le persone segnalano il IV
            grado anche quando la scossa è più profonda del solito.
          </p>
        )}
        {raised && lvl.level >= 4 && (
          <p>
            Da magnitudo {num(DAMAGE_MAG.forte - step)} il nome è almeno «Forte», da {num(DAMAGE_MAG.moltoForte - step)}{' '}
            «Molto forte»{shallow ? ' (mezzo punto prima del solito, perché è molto superficiale)' : ''}: in Italia scosse così
            hanno fatto danni, soprattutto agli edifici vecchi.
          </p>
        )}
        <p>
          La stima viene dalla formula di Allen, Wald e Worden (2012), corretta con le risposte dei cittadini al questionario
          «Hai sentito il terremoto?» dell’INGV: {formatInt(TARATURA.coppie)} confronti comune per comune sulle scosse dal{' '}
          {TARATURA.anni.replace('–', ' al ')}, verificata poi su quelle successive. Più lontano dall’epicentro la scossa si
          sente meno; ai piani alti, su terreni morbidi o in case vecchie si sente di più.
        </p>
        <p>
          <Link to="/dati#nomi-scosse">Come lo calcoliamo, con i dati e la prova</Link>
        </p>
      </div>
    </details>
  );
}
