/**
 * Figura dell'articolo «Paura, ansia e sonno dopo un terremoto».
 * Dati: tabelle 1 e 2 di Tempesta e altri (2013), PLOS ONE (CC BY), preparati da scripts/build-sonno-data.mjs.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/sonno.json';

type Vista = 'prima' | 'distanza';

/** Fondo della barra: la scala arriva a 21, ma le medie stanno tutte sotto 8. L'asse parte da zero. */
const FONDO = 8;
const n2 = (v: number) => v.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n3 = (v: number) => v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const primaDopo = dati.gruppi.filter((g) => String(g.id).startsWith('1-'));
const distanza = dati.gruppi.filter((g) => g.id !== '1-PRE').sort((a, b) => a.km - b.km);

export function SonnoSection() {
  const [vista, setVista] = useState<Vista>('prima');
  const righe = vista === 'prima' ? primaDopo : distanza;

  return (
    <Figure
      title={vista === 'prima' ? 'All’Aquila, prima e dopo il terremoto' : 'Due anni dopo, a distanze diverse'}
      caption={
        vista === 'prima' ? (
          <>
            <strong>Il punteggio medio del sonno</strong> di due gruppi di aquilani: uno interrogato due anni prima del
            terremoto, l’altro due anni dopo. <strong>Più alto vuol dire dormire peggio.</strong> La riga verticale è la
            soglia di {dati.soglia}: da lì in su lo studio parla di possibile disturbo del sonno. Non sono le stesse
            persone.
          </>
        ) : (
          <>
            <strong>Due anni dopo</strong>, le medie più alte sono all’Aquila e nelle città più vicine. La tendenza non è
            perfetta: Perugia, Orvieto e Terni, a circa 99 km, stanno proprio sulla soglia. È la media di un gruppo, non
            dice come dorme una singola persona.
          </>
        )
      }
      source="Tempesta, Curcio, De Gennaro e Ferrara (2013), PLOS ONE, CC BY"
      sourceHref={dati.doi}
      table={
        <>
          <table>
            <caption>Punteggio medio del sonno (PSQI, da 0 a {dati.scala})</caption>
            <thead>
              <tr>
                <th scope="col">Gruppo</th>
                <th scope="col">Distanza</th>
                <th scope="col">Persone</th>
                <th scope="col">Media</th>
              </tr>
            </thead>
            <tbody>
              {dati.gruppi.map((g) => (
                <tr key={g.id}>
                  <th scope="row">{g.nome}</th>
                  <td>{g.km} km</td>
                  <td>{g.persone.toLocaleString('it-IT')}</td>
                  <td>
                    {n3(g.punteggio)} (±{n3(g.errore)})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il numero tra parentesi è l’errore standard della media. Numeri trascritti il {dati.scaricato} dallo{' '}
            <ExternalLink href={dati.doi}>studio</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'prima', label: 'Prima e dopo' },
          { value: 'distanza', label: 'La distanza' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <ul className="hbars hbars--wide-label hbars--ref" aria-label="Punteggio medio del sonno per gruppo">
        {righe.map((g) => (
          <li key={g.id}>
            <span className="hbars__label">
              {vista === 'prima' ? g.nome : `${g.id === '1-POST' ? 'L’Aquila' : g.nome} · ${g.km} km`}
            </span>
            <span className="hbars__value">{n2(g.punteggio)}</span>
            <span className="hbars__track" aria-hidden="true">
              <span style={{ width: `${(g.punteggio / FONDO) * 100}%` }} />
              <i className="hbars__ref" style={{ left: `${(dati.soglia / FONDO) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}
