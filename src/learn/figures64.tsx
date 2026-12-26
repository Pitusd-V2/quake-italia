/**
 * Figura dell'articolo su muratura e cemento armato: di che cosa sono fatte le case italiane e di quando sono.
 * Dati: scripts/build-case-data.mjs (Istat, Censimento 2011, CC BY 4.0).
 */
import { useState } from 'react';
import data from '../data/learn/case.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { formatInt } from '../lib/format';

type Vista = 'materiale' | 'epoca';

const W = 320;
const [SINISTRA, LARGO] = [4, 262];
const quota = (v: number) => (100 * v) / data.totale;
const scrivi = (v: number) => `${quota(v).toLocaleString('it-IT', { maximumFractionDigits: 0 })}%`;

export function CaseItalianeSection() {
  const [vista, setVista] = useState<Vista>('materiale');
  const voci = data[vista];
  const massimo = Math.max(...voci.map((v) => v.edifici));
  const riga = 38;
  return (
    <Figure
      title="Le case italiane, per materiale ed epoca"
      caption={
        <>
          <strong>Edifici dove si abita, al Censimento del 2011</strong>: {formatInt(data.totale)} in tutto. Sono edifici,
          non appartamenti, e il censimento non dice quanto resistono a un terremoto. Materiale ed epoca qui sono contati
          separatamente.
        </>
      }
      source="Istat, variabili censuarie 2011, licenza CC BY 4.0"
      sourceHref="https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/"
      table={
        <>
          {(['materiale', 'epoca'] as const).map((quale) => (
            <table key={quale}>
              <caption>Edifici residenziali per {quale === 'materiale' ? 'materiale' : 'epoca di costruzione'}</caption>
              <tbody>
                {data[quale].map((v) => (
                  <tr key={v.nome}>
                    <th scope="row">{v.nome}</th>
                    <td>
                      {formatInt(v.edifici)} ({scrivi(v.edifici)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
          <p>
            La somma delle sezioni di censimento è nostra. Dati scaricati il {data.scaricato}:{' '}
            <ExternalLink href={data.url}>il file dell’Istat</ExternalLink> (50 MB).
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa guardare"
        options={[
          { value: 'materiale', label: 'Di che cosa' },
          { value: 'epoca', label: 'Di quando' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <svg
        viewBox={`0 0 ${W} ${voci.length * riga + 4}`}
        className="diagram"
        role="img"
        aria-label={`Barre: ${voci.map((v) => `${v.nome} ${scrivi(v.edifici)}`).join(', ')}.`}
      >
        {voci.map((v, i) => (
          <g key={v.nome} transform={`translate(0 ${i * riga})`}>
            <text x={SINISTRA} y="13" fontSize="12" fill="var(--text)">
              {v.nome}
            </text>
            <rect x={SINISTRA} y="18" width={(v.edifici / massimo) * LARGO} height="14" fill="var(--chart-2)" />
            <text x={SINISTRA + (v.edifici / massimo) * LARGO + 6} y="30" fontSize="11" fontWeight="700" fill="var(--text)">
              {scrivi(v.edifici)}
            </text>
          </g>
        ))}
      </svg>
    </Figure>
  );
}
