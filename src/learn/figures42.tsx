/**
 * Figura dell'articolo «Il piano di protezione civile del tuo Comune».
 * Vista 1: le aree di emergenza e l'informazione ai cittadini, dalla direttiva del 30 aprile 2021 (Gazzetta Ufficiale
 * n. 160 del 6 luglio 2021), riportate in breve.
 * Vista 2: comuni con un piano per regione, Dipartimento della Protezione Civile (CC BY 4.0), preparati da
 * scripts/build-piani-data.mjs.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { formatInt } from '../lib/format';
import dati from '../data/learn/piani.json';

type Vista = 'cosa' | 'quanti';

const DIRETTIVA = 'https://www.gazzettaufficiale.it/eli/gu/2021/07/06/160/sg/pdf';

const AREE = [
  {
    nome: 'Aree di attesa',
    perTe: 'Dove vai subito',
    testo: 'I primi luoghi dove ritrovarsi in sicurezza: possono essere piazze, parcheggi e spazi all’aperto, da usare per un tempo breve.',
  },
  {
    nome: 'Aree e centri di assistenza',
    perTe: 'Se non puoi tornare a casa',
    testo: 'Aree con tende, cucine e bagni, oppure edifici coperti, pubblici o privati, come scuole e palestre, usati per ospitare chi è stato evacuato.',
  },
  {
    nome: 'Aree di ammassamento',
    perTe: 'Per chi soccorre',
    testo: 'Il luogo dove si raccolgono soccorritori, mezzi e materiali. Non è il tuo punto di ritrovo.',
  },
];

const INFORMA = [
  'i rischi presenti sul territorio',
  'cosa fare prima, durante e dopo',
  'le aree di attesa e i centri di assistenza',
  'come vieni avvisato e come ci si allontana',
  'le vie di fuga e le strade alternative',
  'i punti di informazione e i numeri utili',
];

const percento = (r: { comuni: number; conPiano: number }) => (100 * r.conPiano) / r.comuni;
const testoPercento = (v: number) => `${v.toLocaleString('it-IT', { maximumFractionDigits: 1 })}%`;

export function PianiComunaliSection() {
  const [vista, setVista] = useState<Vista>('cosa');

  return (
    <Figure
      title={vista === 'cosa' ? 'Cosa cercare nel piano del tuo Comune' : 'Quanti Comuni hanno un piano'}
      caption={
        vista === 'cosa' ? (
          <>
            <strong>Riassunto nostro</strong> della direttiva del 30 aprile 2021. Il piano del tuo Comune può usare parole
            o cartelli diversi: <strong>vale quello che dice il Comune</strong>.
          </>
        ) : (
          <>
            <strong>La quota di Comuni con un piano</strong>, regione per regione, secondo il Dipartimento della
            Protezione Civile (dati di {dati.aggiornamento}). <strong>Avere un piano non vuol dire</strong> che sia
            aggiornato, completo o conosciuto da chi ci abita. Da allora qualche Regione può avere numeri più nuovi.
          </>
        )
      }
      source={
        vista === 'cosa'
          ? 'Direttiva del Presidente del Consiglio dei Ministri del 30 aprile 2021, Gazzetta Ufficiale n. 160 del 6 luglio 2021'
          : `Dipartimento della Protezione Civile, «Piani di protezione civile comunali: dati di dettaglio», ${dati.aggiornamento}, CC BY 4.0`
      }
      sourceHref={vista === 'cosa' ? DIRETTIVA : dati.url}
      table={
        <>
          <table>
            <caption>Comuni con un piano di protezione civile ({dati.aggiornamento})</caption>
            <thead>
              <tr>
                <th scope="col">Regione o Provincia autonoma</th>
                <th scope="col">Comuni</th>
                <th scope="col">Con un piano</th>
                <th scope="col">Quota</th>
              </tr>
            </thead>
            <tbody>
              {dati.regioni.map((r) => (
                <tr key={r.nome}>
                  <th scope="row">{r.nome}</th>
                  <td>{formatInt(r.comuni)}</td>
                  <td>{formatInt(r.conPiano)}</td>
                  <td>{testoPercento(percento(r))}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{formatInt(dati.totale.comuni)}</td>
                <td>{formatInt(dati.totale.conPiano)}</td>
                <td>{testoPercento(percento(dati.totale))}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Fonti: <ExternalLink href={dati.url}>Dipartimento della Protezione Civile</ExternalLink> (pagina letta il{' '}
            {dati.scaricato}) e <ExternalLink href={DIRETTIVA}>direttiva del 30 aprile 2021</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa vuoi vedere"
        options={[
          { value: 'cosa', label: 'Cosa cercare' },
          { value: 'quanti', label: 'Chi ha un piano' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'cosa' && (
        <div className="stack-sm">
          <ul className="stack-sm">
            {AREE.map((a) => (
              <li key={a.nome}>
                <span className="strong">
                  {a.nome}. {a.perTe}.
                </span>{' '}
                {a.testo}
              </li>
            ))}
          </ul>
          <p>
            <span className="strong">Sul sito del Comune</span> la direttiva chiede di spiegare, in modo semplice:
          </p>
          <ul>
            {INFORMA.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </div>
      )}
      {vista === 'quanti' && (
        <ul className="hbars hbars--wide-label" aria-label="Quota di Comuni con un piano di protezione civile">
          {[{ nome: 'Italia', ...dati.totale }, ...dati.regioni].map((r) => (
            <li key={r.nome}>
              <span className="hbars__label">{r.nome}</span>
              <span className="hbars__value">{testoPercento(percento(r))}</span>
              <span className="hbars__track" aria-hidden="true">
                <span style={{ width: `${percento(r)}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Figure>
  );
}
