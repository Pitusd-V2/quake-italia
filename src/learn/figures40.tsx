/**
 * Figura dell'articolo «Anziani e persone con disabilità».
 * Vista 1: numeri di Alexander e Magni (2013), PLOS Currents (CC BY 4.0), preparati da scripts/build-anziani-data.mjs.
 * Viste 2 e 3: riassunto nostro di indicazioni ufficiali della Protezione Civile (le fonti sono sotto ogni vista).
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/anziani.json';

type Vista = 'aquila' | 'prima' | 'aiuta';

const INDICAZIONI =
  'https://www.protezionecivile.gov.it/static/2ea242ef9eb8c7f7198774ac828934ad/indicazioni-operative-la-pianificazione-degli-interventi-di-protezione-civile-favore-di-persone-con-specifiche-necessita.pdf';
const IO_NON_RISCHIO = 'https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/';
const MOTORIA = 'https://www.protezionecivile.gov.it/en/approfondimento/what-to-do---assistance-to-motor-disabled/';
const SENSI = 'https://www.protezionecivile.gov.it/en/approfondimento/what-to-do---assistance-to-sensorial-disabled-people/';
const ZAINO = 'https://www.protezionecivile.gov.it/it/approfondimento/sai-come-prepararti-unemergenza/';
const VIGILI = 'https://www.vigilfuoco.it/sites/default/files/2022-10/soccorso_disabili.pdf';

const PRIMA = [
  { titolo: 'Fatti conoscere', testo: 'Segnala al Comune le tue necessità. Chiedi come fare: ogni Comune si organizza a modo suo.' },
  { titolo: 'Cerca persone vicine', testo: 'Vicini, parenti, chi ti assiste: decidi con loro chi viene a vedere come stai e chi avvisa i soccorsi.' },
  { titolo: 'Leggi il piano del Comune', testo: 'Scopri dove sono le aree di attesa e controlla che tu possa raggiungerle.' },
  { titolo: 'Prepara il kit', testo: 'Documenti, cassetta di pronto soccorso, torcia, radio a pile e ciò che ti serve ogni giorno, come farmaci e occhiali di riserva.' },
];

const AIUTA = [
  {
    chi: 'Con chi non vede',
    come: ['Annunciati e parla in modo chiaro.', 'Spiega prima che cosa state per fare.', 'Segnala scale, porte e altri ostacoli.', 'In un posto sicuro, non lasciare la persona da sola.'],
  },
  {
    chi: 'Con chi non sente o sente poco',
    come: ['Tieni il viso all’altezza dei suoi occhi, con la testa ferma: aiuti a leggere le labbra.', 'Usa frasi brevi, con un tono normale.', 'Scrivi le parole che non passano.'],
  },
  {
    chi: 'Con chi è in carrozzina',
    come: ['Controlla che il percorso sia libero.', 'Su gradini e scale non improvvisare: mettiti d’accordo con la persona su come fare e, se potete, fatevi aiutare.', 'Se c’è pericolo, chiama il 112.'],
  },
];

export function AnzianiSection() {
  const [vista, setVista] = useState<Vista>('aquila');
  const fondo = 80;

  return (
    <Figure
      title={
        vista === 'aquila'
          ? 'L’Aquila 2009: vittime in più del previsto'
          : vista === 'prima'
            ? 'Prima della scossa: quattro cose da fare'
            : 'Se aiuti qualcuno'
      }
      caption={
        vista === 'aquila' ? (
          <>
            <strong>Quante vittime in più</strong> ci furono, in due gruppi d’età, rispetto a quante ce ne sarebbero state se
            il terremoto avesse colpito tutte le età allo stesso modo. Su {dati.vittime} vittime in tutto. La barra chiara è
            la distanza tra il risultato più basso e il più alto: lo studio fa tre calcoli. Tra i 20 e i 29 anni pesano le case e gli alloggi degli studenti.
          </>
        ) : vista === 'prima' ? (
          <>
            <strong>Riassunto nostro</strong> delle indicazioni della Protezione Civile. Le regole per tutti sono nella pagina
            «Cosa fare». Se non puoi ripararti sotto un tavolo, leggi in questa pagina «Durante la scossa». Dopo la
            scossa non si usa l’ascensore.
          </>
        ) : (
          <>
            <strong>Dalle schede della Protezione Civile</strong> (in inglese), tradotte e riassunte da noi. Dall’opuscolo dei
            Vigili del Fuoco viene un’altra regola: prima di spostare qualcuno, accordati con lui su come farlo.
          </>
        )
      }
      source={
        vista === 'aquila'
          ? 'Alexander e Magni (2013), PLOS Currents Disasters, CC BY 4.0'
          : vista === 'prima'
            ? 'Dipartimento della Protezione Civile, indicazioni per le persone con specifiche necessità; Io non rischio'
            : 'Dipartimento della Protezione Civile, assistenza alle persone con disabilità; Vigili del Fuoco'
      }
      sourceHref={vista === 'aquila' ? dati.studio : vista === 'prima' ? INDICAZIONI : SENSI}
      table={
        <>
          <table>
            <caption>Vittime in più del previsto, L’Aquila 2009</caption>
            <thead>
              <tr>
                <th scope="col">Età</th>
                <th scope="col">Vittime in più</th>
              </tr>
            </thead>
            <tbody>
              {dati.gruppi.map((g) => (
                <tr key={g.eta}>
                  <th scope="row">{g.eta}</th>
                  <td>
                    da {g.minimo} a {g.massimo}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Fonti: <ExternalLink href={dati.studio}>lo studio</ExternalLink>,{' '}
            <ExternalLink href={INDICAZIONI}>le indicazioni operative</ExternalLink>,{' '}
            <ExternalLink href={IO_NON_RISCHIO}>Io non rischio</ExternalLink>,{' '}
            <ExternalLink href={SENSI}>disabilità dei sensi</ExternalLink>,{' '}
            <ExternalLink href={MOTORIA}>disabilità motoria</ExternalLink>, <ExternalLink href={ZAINO}>lo zaino di emergenza</ExternalLink>,{' '}
            <ExternalLink href={VIGILI}>l’opuscolo dei Vigili del Fuoco</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'aquila', label: 'L’Aquila' },
          { value: 'prima', label: 'Prima' },
          { value: 'aiuta', label: 'Se aiuti' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'aquila' && (
        <ul className="hbars hbars--wide-label" aria-label="Vittime in più del previsto per gruppo d’età">
          {dati.gruppi.map((g) => (
            <li key={g.eta}>
              <span className="hbars__label">{g.eta}</span>
              <span className="hbars__value">
                da {g.minimo} a {g.massimo}
              </span>
              <span className="hbars__track hbars__track--range" aria-hidden="true">
                <span className="hbars__soft" style={{ width: `${(g.massimo / fondo) * 100}%` }} />
                <span style={{ width: `${(g.minimo / fondo) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {vista === 'prima' && (
        <ol className="stack-sm">
          {PRIMA.map((p) => (
            <li key={p.titolo}>
              <span className="strong">{p.titolo}.</span> {p.testo}
            </li>
          ))}
        </ol>
      )}
      {vista === 'aiuta' && (
        <div className="stack-sm">
          {AIUTA.map((a) => (
            <div key={a.chi}>
              <span className="strong">{a.chi}</span>
              <ul>
                {a.come.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </Figure>
  );
}
