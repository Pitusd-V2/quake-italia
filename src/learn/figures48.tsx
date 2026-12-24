/**
 * Figura dell'articolo «La Luna e le maree»: terremoti italiani secondo la fase della Luna (1960-2025).
 * Calcolo nostro sul catalogo HORUS: scripts/build-luna-data.mjs.
 */
import { useState } from 'react';
import data from '../data/learn/luna.json';
import { Segmented } from '../components/ui';
import { Figure } from './figures';

type Repliche = 'con' | 'senza';
type Soglia = 'm3' | 'm4';

const FASI = [
  'Luna nuova',
  'Falce crescente',
  'Primo quarto',
  'Gibbosa crescente',
  'Luna piena',
  'Gibbosa calante',
  'Ultimo quarto',
  'Falce calante',
];

const num = (v: number) => v.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: 0 });
const chiave = (r: Repliche) => (r === 'con' ? 'conRepliche' : 'senzaRepliche');

export function LunaSection() {
  const [repliche, setRepliche] = useState<Repliche>('con');
  const [soglia, setSoglia] = useState<Soglia>('m3');
  const serie = data.serie[soglia][chiave(repliche)];
  const max = Math.max(...serie.fasi.map((f) => Math.max(f.osservati, f.alto)));
  const mag = soglia === 'm3' ? '3' : '4';

  return (
    <Figure
      title={repliche === 'con' ? 'Con tutte le scosse, la Luna nuova spicca' : 'Senza le repliche, nessuna fase spicca'}
      caption={
        <>
          <strong>
            {num(serie.totale)} terremoti di magnitudo {mag} o più
          </strong>{' '}
          sulla terraferma italiana, {data.metodo.anni[0]}–{data.metodo.anni[1]}
          {repliche === 'senza' ? ', tolte le repliche' : ''}. La linea verticale è il numero atteso se la fase non contasse
          nulla.{' '}
          {repliche === 'con' && soglia === 'm3' ? (
            <>
              A Luna nuova sono molte di più, ma <strong>{num(data.lunaNuovaMese.scosse)} vengono da un solo mese</strong>,
              l’ottobre 2016: la scossa di Norcia del 30 cadde nel giorno della Luna nuova.
            </>
          ) : null}
        </>
      }
      source="Elaborazione nostra sul catalogo HORUS dell’INGV"
      sourceHref={`https://doi.org/${data.doi}`}
      table={
        <>
          <table>
            <caption>
              Terremoti di magnitudo {mag} o più per fase della Luna{repliche === 'senza' ? ', senza repliche' : ''}
            </caption>
            <thead>
              <tr>
                <th scope="col">Fase</th>
                <th scope="col">Terremoti</th>
                <th scope="col">Attesi a caso</th>
              </tr>
            </thead>
            <tbody>
              {serie.fasi.map((f, i) => (
                <tr key={FASI[i]}>
                  <th scope="row">{FASI[i]}</th>
                  <td>{num(f.osservati)}</td>
                  <td>
                    {num(f.basso)}–{num(f.alto)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            «Attesi a caso» è l’intervallo in cui il conteggio di una fase cade circa 95 volte su 100, se la fase non conta.
            Con otto fasi, che una esca per caso non è strano. L’intervallo presuppone scosse indipendenti: le
            repliche non lo sono. Le repliche sono riconosciute con il metodo di Gardner e
            Knopoff (1974). La fase della Luna non misura la spinta della marea su una faglia.
          </p>
        </>
      }
    >
      <Segmented<Repliche>
        legend="Repliche"
        options={[
          { value: 'con', label: 'Con le repliche' },
          { value: 'senza', label: 'Senza repliche' },
        ]}
        value={repliche}
        onChange={setRepliche}
      />
      <Segmented<Soglia>
        legend="Magnitudo"
        options={[
          { value: 'm3', label: '3 o più' },
          { value: 'm4', label: '4 o più' },
        ]}
        value={soglia}
        onChange={setSoglia}
      />
      <ul className="hbars hbars--wide-label hbars--ref" aria-label="Terremoti per fase della Luna">
        {serie.fasi.map((f, i) => (
          <li key={FASI[i]}>
            <span>{FASI[i]}</span>
            <span className="hbars__value">
              {num(f.osservati)} <span className="muted">(a caso {num(f.basso)}–{num(f.alto)})</span>
            </span>
            <span className="hbars__track" aria-hidden="true">
              <span style={{ width: `${(f.osservati / max) * 100}%` }} />
              <i className="hbars__ref" style={{ left: `${(f.attesi / max) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}
