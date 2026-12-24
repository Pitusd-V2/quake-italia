/**
 * Figura dell'articolo «Come parlare di terremoti ai bambini».
 * Numeri delle tabelle 1, 2 e 4 di Forresi e altri (2020), European Child & Adolescent Psychiatry, trascritti il
 * 24/12/2026 dal manoscritto accettato nell'archivio dell'Università di Modena e Reggio Emilia. La figura è nostra.
 * Lasciati fuori i lutti e i feriti dichiarati dai ragazzi: tabella e testo dello studio non coincidono.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'vissuto' | 'dopo';

interface Riga {
  nome: string;
  colpita: number;
  confronto: number;
  nota?: string;
}

const STUDIO = 'https://doi.org/10.1007/s00787-019-01370-0';
const COPIA = 'https://iris.unimore.it/bitstream/11380/1197818/5/ECAP-D-18-00404.pdf';
const RAGAZZI = { colpita: 431, confronto: 251 };

const VISSUTO: Riga[] = [
  { nome: 'Dovette lasciare casa', colpita: 73.7, confronto: 2 },
  { nome: 'Ebbe la casa danneggiata', colpita: 19.1, confronto: 0 },
];

const DOPO: Riga[] = [
  { nome: 'Difficoltà nel complesso', colpita: 14.9, confronto: 9.6 },
  { nome: 'Problemi di comportamento', colpita: 20.5, confronto: 14.3 },
  { nome: 'Problemi con i coetanei', colpita: 15.2, confronto: 6.8 },
  { nome: 'Difficoltà con le emozioni', colpita: 10, confronto: 9.6, nota: 'quasi uguali' },
  { nome: 'Probabile disturbo da stress post-traumatico', colpita: 1.9, confronto: 0.4, nota: 'differenza non certa' },
];

const pct = (v: number) => `${v.toLocaleString('it-IT', { maximumFractionDigits: 1 })}%`;

export function BambiniSection() {
  const [vista, setVista] = useState<Vista>('vissuto');
  const righe = vista === 'vissuto' ? VISSUTO : DOPO;

  return (
    <Figure
      title={vista === 'vissuto' ? 'Emilia 2012: cosa avevano vissuto' : 'Due anni dopo: come stavano'}
      caption={
        vista === 'vissuto' ? (
          <>
            <strong>Ragazzi tra 9 e 14 anni</strong> della provincia di Modena: {RAGAZZI.colpita} nella zona colpita,{' '}
            {RAGAZZI.confronto} in una zona di confronto dove, secondo lo studio, non c’erano stati danni. Sono le loro
            risposte a un questionario.
          </>
        ) : (
          <>
            <strong>Quanti ragazzi su cento</strong> avevano un punteggio al limite o oltre, o segni di un probabile disturbo,
            secondo le loro risposte a un questionario. La maggior parte stava dentro la norma. Un questionario{' '}
            <strong>non è una diagnosi</strong>.
          </>
        )
      }
      source="Forresi e altri (2020), European Child & Adolescent Psychiatry"
      sourceHref={STUDIO}
      table={
        <>
          <table>
            <caption>Ragazzi di 9–14 anni, provincia di Modena, due anni dopo il 2012</caption>
            <thead>
              <tr>
                <th scope="col">Misura</th>
                <th scope="col">Zona colpita</th>
                <th scope="col">Zona di confronto</th>
              </tr>
            </thead>
            <tbody>
              {[...VISSUTO, ...DOPO].map((r) => (
                <tr key={r.nome}>
                  <th scope="row">{r.nome}</th>
                  <td>{pct(r.colpita)}</td>
                  <td>{pct(r.confronto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Numeri dal <ExternalLink href={COPIA}>manoscritto accettato</ExternalLink> dello{' '}
            <ExternalLink href={STUDIO}>studio</ExternalLink>. Lo studio fotografa un solo momento: non può dire che ogni
            differenza sia dovuta al terremoto.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'vissuto', label: 'Cosa vissero' },
          { value: 'dopo', label: 'Due anni dopo' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div className="stack-sm">
        {righe.map((r) => (
          <div key={r.nome}>
            <p className="strong">
              {r.nome}
              {r.nota ? ` (${r.nota})` : ''}
            </p>
            <ul className="hbars hbars--wide-label" aria-label={r.nome}>
              <li>
                <span>Zona colpita</span>
                <span className="hbars__value">{pct(r.colpita)}</span>
                <span className="hbars__track" aria-hidden="true">
                  <span style={{ width: `${r.colpita}%` }} />
                </span>
              </li>
              <li>
                <span>Zona di confronto</span>
                <span className="hbars__value">{pct(r.confronto)}</span>
                <span className="hbars__track" aria-hidden="true">
                  <span style={{ width: `${r.confronto}%`, background: 'var(--chart-fit)' }} />
                </span>
              </li>
            </ul>
          </div>
        ))}
      </div>
    </Figure>
  );
}
