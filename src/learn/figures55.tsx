/**
 * Figura dell'articolo sulle onde di Stromboli del 30 dicembre 2002: dove arrivò l'acqua e quanto in alto.
 * Dati: scripts/build-stromboli-data.mjs (INGV, Italian Tsunami Effects Database; costa e località da OpenStreetMap).
 */
import { useState } from 'react';
import data from '../data/learn/stromboli.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'mappa' | 'altezze';

const W = 320;
const [LON0, LON1, LAT0, LAT1] = [15.18, 15.3, 38.768, 38.826];
const KM_LAT = 111.2;
const KM_LON = KM_LAT * Math.cos((((LAT0 + LAT1) / 2) * Math.PI) / 180);
const perKm = W / ((LON1 - LON0) * KM_LON);
const H = Math.round((LAT1 - LAT0) * KM_LAT * perKm);
const x = (lon: number) => (lon - LON0) * KM_LON * perKm;
const y = (lat: number) => (LAT1 - lat) * KM_LAT * perKm;
const forma = (anello: number[][]) => `${anello.map(([lon, lat], i) => `${i ? 'L' : 'M'}${x(lon!).toFixed(1)},${y(lat!).toFixed(1)}`).join('')}Z`;
const num = (v: number) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });

/** I punti di Stromboli con l'altezza misurata, da nord a sud: così le linee verso i nomi non si incrociano. */
const MISURATI = data.punti
  .filter((p) => p.isola && p.runup != null && p.pos)
  .sort((a, b) => b.pos![1]! - a.pos![1]!);
const CON_ALTEZZA = data.punti.filter((p) => p.runup != null);
const MASSIMA = Math.max(...CON_ALTEZZA.map((p) => p.runup!));
const ginostra = data.punti.find((p) => p.nome === 'Ginostra')!;
const scari = data.punti.find((p) => p.nome === 'Scari')!;

export function OndeStromboliSection() {
  const [vista, setVista] = useState<Vista>('mappa');
  const [clon, clat] = data.cratere;

  return (
    <Figure
      title="Fin dove salì l’acqua"
      caption={
        <>
          La quota più alta raggiunta dall’acqua sulla terra, sopra il livello del mare: non è l’altezza dell’onda al
          largo. A Stromboli si arrivò a <strong>{num(MASSIMA)} metri</strong>; a Scari il mare entrò per{' '}
          {num(scari.allagati!)} metri.
        </>
      }
      source="INGV, Italian Tsunami Effects Database (CC BY 4.0)"
      sourceHref="https://doi.org/10.13127/tsunami/ited.1.0"
      table={
        <>
          <table>
            <caption>I punti del database per il 30 dicembre 2002</caption>
            <thead>
              <tr>
                <th scope="col">Luogo</th>
                <th scope="col">Quota massima (m)</th>
              </tr>
            </thead>
            <tbody>
              {data.punti.map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{p.nome}</th>
                  <td>{p.runup != null ? num(p.runup) : 'non indicata'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Le altezze sono quelle del database, che le riprende dai rilievi fatti dopo l’evento. Sulla mappa ogni
            località è messa sul punto di costa più vicino: la posizione è indicativa. Costa, Sciara del Fuoco e località:{' '}
            <ExternalLink href="https://www.openstreetmap.org/copyright">© contributori di OpenStreetMap</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Come guardare"
        options={[
          { value: 'mappa', label: 'Dove' },
          { value: 'altezze', label: 'Quanto in alto' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'mappa' ? (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="diagram"
          role="img"
          aria-label={`Mappa di Stromboli: le frane scesero dalla Sciara del Fuoco, sul lato nord-ovest; l’acqua salì fino a ${num(MASSIMA)} metri sulla costa nord-est, dove si trova il paese.`}
        >
          <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="8" fill="var(--chart-1)" fillOpacity="0.12" stroke="var(--border)" />
          {data.costa.map((a, i) => (
            <path key={i} d={forma(a)} fill="var(--surface-2)" stroke="var(--text)" strokeWidth="1" />
          ))}
          <path d={forma(data.sciara)} fill="var(--chart-2)" fillOpacity="0.55" />
          <line x1="34" y1="34" x2={x(15.2045)} y2={y(38.804)} stroke="var(--text)" strokeWidth="0.8" />
          <text x="6" y="18" fontSize="11" fontWeight="700" fill="var(--text)">
            Sciara del Fuoco
          </text>
          <text x="6" y="30" fontSize="10" fill="var(--text)">
            da qui le frane
          </text>
          <path d={`M${x(clon!)},${y(clat!) - 5}l5,9h-10z`} fill="var(--text)" />
          <text x={x(clon!)} y={y(clat!) + 17} textAnchor="middle" fontSize="10" fill="var(--text)">
            crateri
          </text>
          <circle cx={x(ginostra.pos![0]!)} cy={y(ginostra.pos![1]!)} r="3" fill="var(--surface)" stroke="var(--text)" strokeWidth="1.2" />
          <text x={x(ginostra.pos![0]!) + 7} y={y(ginostra.pos![1]!) + 4} fontSize="10" fill="var(--text)">
            Ginostra
          </text>
          {MISURATI.map((p, i) => {
            const px = x(p.pos![0]!);
            const py = y(p.pos![1]!);
            const ly = 16 + i * ((H - 30) / (MISURATI.length - 1));
            return (
              <g key={p.nome}>
                <line x1={px} y1={py} x2="214" y2={ly - 2} stroke="var(--text)" strokeWidth="0.7" />
                <circle cx={px} cy={py} r="3.5" fill="var(--text)" />
                <text x="218" y={ly - 2} fontSize="12" fontWeight="700" fill="var(--text)">
                  {num(p.runup!)} m
                </text>
                <text x="218" y={ly + 9} fontSize="10" fill="var(--text)">
                  {p.nome}
                </text>
              </g>
            );
          })}
          <line x1="10" x2={10 + perKm} y1={H - 12} y2={H - 12} stroke="var(--text)" strokeWidth="2" />
          <text x="10" y={H - 17} fontSize="10" fill="var(--text)">
            1 km
          </text>
        </svg>
      ) : (
        <ul className="hbars hbars--wide-label" aria-label="Quota massima raggiunta dall’acqua, in metri">
          {CON_ALTEZZA.map((p) => (
            <li key={p.nome}>
              <span>{p.isola ? p.nome : p.nome.replace(', San Pietro', ' (altra isola)')}</span>
              <span className="hbars__value">{num(p.runup!)} m</span>
              <span className="hbars__track" aria-hidden="true">
                <span style={{ width: `${(p.runup! / MASSIMA) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Figure>
  );
}
