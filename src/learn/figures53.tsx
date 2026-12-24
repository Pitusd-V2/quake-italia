/**
 * Figura dell'articolo sul Marsili: il profilo del fondale attraverso il vulcano, fino alla costa della Calabria, con
 * le proporzioni vere e con le altezze ingrandite. Dati: scripts/build-marsili-data.mjs (EMODnet Bathymetry).
 */
import { useState } from 'react';
import data from '../data/learn/marsili.json';
import { Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'vere' | 'alte';

const W = 320;
const ALTE = 15;
const FONDO_M = 3800;
const perKm = W / data.lunghezzaKm;
const num = (v: number) => v.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: 0 });
/** Un valore ogni 10 km circa, per la tabella. */
const TABELLA = data.profilo.filter((p, i, a) => i === 0 || Math.floor(p[0]! / 10) > Math.floor(a[i - 1]![0]! / 10));

export function MarsiliSection() {
  const [vista, setVista] = useState<Vista>('alte');
  const esagera = vista === 'alte' ? ALTE : 1;
  const perM = (perKm / 1000) * esagera;
  const SOPRA = 40;
  const H = FONDO_M * perM;
  const x = (km: number) => km * perKm;
  const y = (m: number) => SOPRA + m * perM;
  const linea = data.profilo.map(([km, z], i) => `${i ? 'L' : 'M'}${x(km!).toFixed(1)},${y(-z!).toFixed(2)}`).join('');
  const cx = x(data.cimaKm);
  const cy = y(data.cimaProfondita);

  return (
    <Figure
      title="Il Marsili visto di fianco"
      caption={
        vista === 'alte' ? (
          <>
            <strong>Altezze ingrandite {ALTE} volte</strong> per vederle. Da circa {num(data.fondoProfondita)} metri di
            fondo il vulcano sale fino a circa {num(data.cimaProfondita)} metri sotto il mare. La cima è a circa{' '}
            {num(data.cimaCostaKm)} km dalla costa calabrese lungo questa linea.
          </>
        ) : (
          <>
            <strong>Proporzioni vere:</strong> larghezze e altezze con la stessa scala. Un vulcano alto quasi 3 km, su una
            linea di {num(data.lunghezzaKm)} km, è un rilievo basso.
          </>
        )
      }
      source="EMODnet Bathymetry Consortium (CC BY 4.0)"
      sourceHref="https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1"
      table={
        <>
          <table>
            <caption>Profondità lungo la linea, circa ogni 10 km</caption>
            <thead>
              <tr>
                <th scope="col">km da ovest</th>
                <th scope="col">Profondità (m)</th>
              </tr>
            </thead>
            <tbody>
              {TABELLA.map(([km, z]) => (
                <tr key={km}>
                  <th scope="row">{num(km!)}</th>
                  <td>{num(-z!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            La linea è una scelta nostra: passa per il punto più alto del vulcano nel modello e arriva vicino a Paola. Il
            modello del fondale ha i suoi limiti: la cima vera può essere un po’ più alta. Non serve per navigare.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Come guardare"
        options={[
          { value: 'alte', label: `Altezze × ${ALTE}` },
          { value: 'vere', label: 'Proporzioni vere' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <svg
        viewBox={`0 0 ${W} ${Math.round(SOPRA + H + 26)}`}
        className="diagram"
        role="img"
        aria-label={`Profilo del fondale: il Marsili sale da circa ${data.fondoProfondita} metri di profondità a circa ${data.cimaProfondita} metri sotto il mare, a ${data.cimaCostaKm} chilometri dalla costa della Calabria.`}
      >
        <rect x="0" y={SOPRA} width={W} height={H} fill="var(--chart-1)" fillOpacity="0.12" />
        <path d={`${linea}L${W},${SOPRA}L${W},${SOPRA + H}L0,${SOPRA + H}Z`} fill="var(--surface-2)" />
        <path d={linea} fill="none" stroke="var(--text)" strokeWidth="1.2" />
        <line x1="0" x2={W} y1={SOPRA} y2={SOPRA} stroke="var(--chart-1)" strokeWidth="1.5" />
        <text x="0" y={SOPRA - 6} fontSize="10" fill="var(--text)">
          livello del mare
        </text>
        <line x1={cx} x2={cx} y1="18" y2={cy - 2} stroke="var(--text)" strokeWidth="0.8" />
        <text x={cx} y="13" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
          Marsili
        </text>
        <text x={W} y={SOPRA - 6} textAnchor="end" fontSize="11" fontWeight="700" fill="var(--text)">
          Calabria
        </text>
        {vista === 'alte' &&
          [1000, 2000, 3000].map((m) => (
            <g key={m}>
              <line x1="0" x2={W} y1={y(m)} y2={y(m)} stroke="var(--border)" strokeDasharray="3 4" />
              <text x="2" y={y(m) - 3} fontSize="10" fill="var(--text)">
                {num(m)} m
              </text>
            </g>
          ))}
        <line x1={W - 20 * perKm - 2} x2={W - 2} y1={SOPRA + H + 8} y2={SOPRA + H + 8} stroke="var(--text)" strokeWidth="2" />
        <text x={W - 2} y={SOPRA + H + 22} textAnchor="end" fontSize="10" fill="var(--text)">
          20 km
        </text>
      </svg>
    </Figure>
  );
}
