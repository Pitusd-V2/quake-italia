/**
 * Figura dell'articolo sulla previsione operativa: le probabilità settimanali durante la sequenza del Centro Italia.
 * I numeri sono trascritti dalla relazione del Gruppo di Lavoro INGV (2 febbraio 2017, doi 10.5281/zenodo.267984,
 * licenza CC BY-ND 4.0): il disegno è nostro, quindi non c'è una copia tra i dati aperti.
 */
import { useState } from 'react';
import { Segmented } from '../components/ui';
import { Figure } from './figures';

type Soglia = '5' | '6';

/** Probabilità in percentuale, con il modo in cui la relazione le scrive. */
const NUMERI = {
  '5': { prima: { p: 0.15, testo: '1 su 670' }, massimo: { p: 26, testo: '1 su 4' } },
  '6': { prima: { p: 0.015, testo: '1 su 6.700' }, massimo: { p: 3, testo: '1 su 33' } },
} as const;

const [LATO, PASSO, SOPRA] = [13, 15, 22];

function Griglia({ x, titolo, p, testo }: { x: number; titolo: string; p: number; testo: string }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <text x="0" y="13" fontSize="12" fontWeight="700" fill="var(--text)">
        {titolo}
      </text>
      {Array.from({ length: 100 }, (_, i) => {
        /* Quanta parte del quadrato è piena, da 0 a 1; una traccia resta visibile anche quando è minuscola. */
        const pieno = Math.min(1, Math.max(0, p - i));
        const col = i % 10;
        const riga = SOPRA + Math.floor(i / 10) * PASSO;
        return (
          <g key={i}>
            <rect x={col * PASSO} y={riga} width={LATO} height={LATO} fill="none" stroke="var(--border)" />
            {pieno > 0 && <rect x={col * PASSO} y={riga} width={Math.max(1.5, pieno * LATO)} height={LATO} fill="var(--chart-2)" />}
          </g>
        );
      })}
      <text x="0" y={SOPRA + 10 * PASSO + 18} fontSize="15" fontWeight="700" fill="var(--text)">
        {testo}
      </text>
    </g>
  );
}

export function ProbabilitaSequenzaSection() {
  const [soglia, setSoglia] = useState<Soglia>('5');
  const { prima, massimo } = NUMERI[soglia];
  return (
    <Figure
      title="Centro Italia 2016: quanto salì la probabilità"
      caption={
        <>
          <strong>Probabilità di almeno una scossa di magnitudo {soglia} o più in una settimana</strong>, nella zona della
          sequenza. Ogni quadrato vale 1 possibilità su 100. A sinistra prima del 24 agosto 2016, a destra il valore più
          alto raggiunto durante la sequenza. La zona del conto cambiò con il passare dei mesi. Per la magnitudo 6, la striscia di «Prima» è disegnata più larga del vero, perché si veda.
        </>
      }
      source="Gruppo di Lavoro INGV, relazione del 2 febbraio 2017"
      sourceHref="https://doi.org/10.5281/zenodo.267984"
      table={
        <>
          <table>
            <caption>Probabilità in una settimana</caption>
            <thead>
              <tr>
                <th scope="col">Quando</th>
                <th scope="col">M5 o più</th>
                <th scope="col">M6 o più</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Prima del 24 agosto 2016</th>
                <td>1 su 670 (0,15%)</td>
                <td>1 su 6.700 (0,015%)</td>
              </tr>
              <tr>
                <th scope="row">Prima del 30 ottobre 2016</th>
                <td>1 su 8 (12%)</td>
                <td>non riportata</td>
              </tr>
              <tr>
                <th scope="row">Il valore più alto</th>
                <td>1 su 4 (26%)</td>
                <td>1 su 33 (3%)</td>
              </tr>
              <tr>
                <th scope="row">Settimana dal 25 gennaio 2017</th>
                <td>1 su 20 (5%)</td>
                <td>1 su 200 (0,5%)</td>
              </tr>
            </tbody>
          </table>
          <p>Le stime erano sperimentali e andavano al Dipartimento della Protezione Civile. Il disegno è nostro.</p>
        </>
      }
    >
      <Segmented<Soglia>
        legend="Quale scossa"
        options={[
          { value: '5', label: 'Magnitudo 5 o più' },
          { value: '6', label: '6 o più' },
        ]}
        value={soglia}
        onChange={setSoglia}
      />
      <svg
        viewBox="0 0 320 196"
        className="diagram"
        role="img"
        aria-label={`Due griglie di 100 quadrati. Magnitudo ${soglia} o più: prima del 24 agosto ${prima.testo}, valore più alto durante la sequenza ${massimo.testo}.`}
      >
        <Griglia x={2} titolo="Prima" p={prima.p} testo={prima.testo} />
        <Griglia x={170} titolo="Il massimo" p={massimo.p} testo={massimo.testo} />
      </svg>
    </Figure>
  );
}
