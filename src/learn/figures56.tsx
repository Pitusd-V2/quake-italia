/**
 * Figura dell'articolo sullo Stretto di Messina e la Sicilia orientale: come si muovono le stazioni GPS, e la mappa di
 * sorgenti del DISS e terremoti forti. Dati: scripts/build-stretto-data.mjs.
 */
import { useState } from 'react';
import data from '../data/learn/stretto.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'gps' | 'mappa';

const W = 320;
const R = data.riquadro;
const k = Math.cos((((R.minLat + R.maxLat) / 2) * Math.PI) / 180);
const s = W / ((R.maxLon - R.minLon) * k);
const H = Math.round((R.maxLat - R.minLat) * s);
const x = (lon: number) => (lon - R.minLon) * k * s;
const y = (lat: number) => (R.maxLat - lat) * s;
const linea = (c: number[][], chiusa = false) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo!).toFixed(1)},${y(la!).toFixed(1)}`).join('') + (chiusa ? 'Z' : '');
const num = (v: number, cifre = 1) => v.toLocaleString('it-IT', { maximumFractionDigits: cifre });

/** Pixel per ogni millimetro l'anno. */
const PER_MM = 7;

const CITTA = [
  { nome: 'Messina', lat: 38.194, lon: 15.554, dx: -5, dy: -5, a: 'end' },
  { nome: 'Reggio', lat: 38.111, lon: 15.647, dx: 6, dy: 9, a: 'start' },
  { nome: 'Catania', lat: 37.502, lon: 15.087, dx: -5, dy: 4, a: 'end' },
  { nome: 'Siracusa', lat: 37.075, lon: 15.286, dx: -5, dy: 4, a: 'end' },
  { nome: 'Ragusa', lat: 36.925, lon: 14.725, dx: -5, dy: 4, a: 'end' },
  { nome: 'Vibo', lat: 38.676, lon: 16.1, dx: 5, dy: 0, a: 'start' },
] as const;

/** Il colore dice il tipo di faglia. */
const TIPI: Record<string, { colore: string; testo: string }> = {
  normale: { colore: 'var(--chart-2)', testo: 'Faglie normali' },
  trascorrente: { colore: 'var(--chart-1)', testo: 'Faglie trascorrenti' },
  inversa: { colore: 'var(--text-muted)', testo: 'Faglie inverse' },
};
const tipo = (t: string) => TIPI[t] ?? { colore: 'var(--text-muted)', testo: 'Altro tipo' };

function Freccia({ da, est, nord, spessore, colore }: { da: [number, number]; est: number; nord: number; spessore: number; colore: string }) {
  const [x0, y0] = da;
  const x1 = x0 + est * PER_MM;
  const y1 = y0 - nord * PER_MM;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const l = 3 + spessore * 1.6;
  const punta = (d: number) => `${(x1 - l * Math.cos(a + d)).toFixed(1)},${(y1 - l * Math.sin(a + d)).toFixed(1)}`;
  return (
    <g stroke={colore} fill={colore}>
      <line x1={x0} y1={y0} x2={x1} y2={y1} strokeWidth={spessore} />
      <polygon points={`${x1.toFixed(1)},${y1.toFixed(1)} ${punta(0.5)} ${punta(-0.5)}`} strokeWidth="0.5" />
    </g>
  );
}

export function StrettoSection() {
  const [vista, setVista] = useState<Vista>('gps');

  return (
    <Figure
      title={vista === 'gps' ? 'Due sponde che non si muovono insieme' : 'Le faglie del modello DISS e i terremoti forti'}
      caption={
        vista === 'gps' ? (
          <>
            Ogni freccia è il movimento di una stazione GPS, con l’Europa ferma: più è lunga, più la stazione è veloce.{' '}
            <strong>
              La sponda calabrese e quella siciliana differiscono di circa {num(data.differenza.totale, 0)} millimetri
              l’anno
            </strong>
            : la Sicilia va verso nord più in fretta. Sono valori indicativi, calcolati da noi, e non sono la misura di quanto si
            allarga lo Stretto.
          </>
        ) : (
          <>
            Le aree colorate sono le <strong>sorgenti del database DISS</strong>, un modello delle faglie che possono dare
            forti terremoti; i cerchi sono i {data.terremoti.length} terremoti di magnitudo 5,5 o più dal 1600 al 2020 nel
            riquadro (CPTI15). Non sono disegnate le sorgenti che il DISS classifica come dibattute.
          </>
        )
      }
      source={vista === 'gps' ? 'Serpelloni e altri (2022), dati supplementari (CC BY 4.0)' : 'INGV, DISS 3.3.1 e CPTI15'}
      sourceHref={vista === 'gps' ? data.gpsDoi : 'https://doi.org/10.13127/diss3.3.1'}
      table={
        <>
          <table>
            <caption>Terremoti di magnitudo momento 5,5 o più nel riquadro</caption>
            <thead>
              <tr>
                <th scope="col">Anno</th>
                <th scope="col">Zona</th>
                <th scope="col">Mw</th>
              </tr>
            </thead>
            <tbody>
              {data.terremoti.map((q, i) => (
                <tr key={i}>
                  <th scope="row">{q.anno}</th>
                  <td>{q.area}</td>
                  <td>{num(q.mw, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            GPS, con l’Europa ferma (mediane): sponda siciliana, {data.sicilia.stazioni} stazioni, {num(data.sicilia.nord)}{' '}
            mm l’anno verso nord e {num(data.sicilia.est)} verso est; sponda calabrese, {data.calabria.stazioni} stazioni,{' '}
            {num(data.calabria.nord)} verso nord e {num(data.calabria.est)} verso est. Sulla mappa c’è una stazione per ogni
            zona di circa 15 km, tra quelle con almeno {data.anniMinimi} anni di misure. Velocità:{' '}
            <ExternalLink href={data.gpsDoi}>Serpelloni e altri (2022)</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'gps', label: 'Il movimento' },
          { value: 'mappa', label: 'Faglie e terremoti' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="diagram"
        role="img"
        aria-label={
          vista === 'gps'
            ? `Mappa con le frecce del movimento delle stazioni GPS: in Sicilia orientale vanno verso nord più in fretta che in Calabria, con una differenza di circa ${num(data.differenza.totale, 0)} millimetri l’anno sullo Stretto.`
            : `Mappa di Stretto di Messina, Calabria meridionale e Sicilia orientale: sorgenti sismogenetiche e ${data.terremoti.length} terremoti forti dal 1600.`
        }
      >
        <rect width={W} height={H} rx="8" fill="var(--surface-2)" />
        {data.coste.map((c, i) => (
          <path key={i} d={linea(c)} fill="none" stroke="var(--text-muted)" strokeWidth="1.2" />
        ))}
        {vista === 'gps' ? (
          <>
            {data.gps.map(([lat, lon, est, nord], i) => (
              <Freccia key={i} da={[x(lon!), y(lat!)]} est={est!} nord={nord!} spessore={1.2} colore="var(--chart-1)" />
            ))}
            <g>
              <Freccia da={[W - 72, H - 32]} est={0} nord={5} spessore={2} colore="var(--text)" />
              <text x={W - 64} y={H - 46} fontSize="11" fontWeight="700" fill="var(--text)">
                5 mm l’anno
              </text>
            </g>
          </>
        ) : (
          <>
            {data.sorgenti.map((f) => (
              <path key={f.id} d={f.contorno.map((a) => linea(a, true)).join('')} fill={tipo(f.tipo).colore} fillOpacity="0.2" stroke={tipo(f.tipo).colore} strokeWidth="0.6" />
            ))}
            {data.terremoti.map((q, i) => (
              <circle key={i} cx={x(q.lon)} cy={y(q.lat)} r={(q.mw - 5) * 6} fill="none" stroke="var(--text)" strokeWidth="1.3" />
            ))}
          </>
        )}
        {CITTA.map((c) => (
          <g key={c.nome}>
            <rect x={x(c.lon) - 2} y={y(c.lat) - 2} width="4" height="4" fill="var(--text)" />
            <text x={x(c.lon) + c.dx} y={y(c.lat) + c.dy} textAnchor={c.a} fontSize="11" fontWeight="700" fill="var(--text)" stroke="var(--surface-2)" strokeWidth="3" paintOrder="stroke">
              {c.nome}
            </text>
          </g>
        ))}
        <line x1={W - 10 - (50 / 111.2) * s} x2={W - 10} y1={H - 10} y2={H - 10} stroke="var(--text)" strokeWidth="2" />
        <text x={W - 10} y={H - 15} textAnchor="end" fontSize="10" fill="var(--text)">
          50 km
        </text>
      </svg>
      {vista === 'mappa' && (
        <p className="chart-legend">
          {[...new Set(data.sorgenti.map((f) => tipo(f.tipo)))].map((t) => (
            <span key={t.testo} className="chart-legend__item">
              <span className="chart-legend__key chart-legend__key--dot" style={{ background: t.colore }} aria-hidden="true" />
              {t.testo}
            </span>
          ))}
          <span className="chart-legend__item">
            <strong aria-hidden="true">○</strong> Terremoti
          </span>
        </p>
      )}
    </Figure>
  );
}
