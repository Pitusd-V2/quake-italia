/**
 * Figura dell'articolo su Friuli e Alpi orientali: la velocità verso nord delle stazioni GPS dalla pianura alle
 * montagne, e la mappa di sorgenti del DISS e terremoti forti. Dati: scripts/build-nordest-data.mjs.
 */
import { useState } from 'react';
import data from '../data/learn/nordest.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'gps' | 'mappa';

const W = 320;
const num = (v: number, cifre = 1) => v.toLocaleString('it-IT', { maximumFractionDigits: cifre });

// Grafico: latitudine in orizzontale (sud a sinistra), velocità verso nord in verticale.
const SX = 26;
const H = 200;
const VMIN = -3;
const VMAX = 3.5;
const gx = (lat: number) => SX + ((lat - data.linea.latSud) / (data.linea.latNord - data.linea.latSud)) * (W - SX - 4);
const gy = (v: number) => 8 + ((VMAX - v) / (VMAX - VMIN)) * (H - 16);
const CITTA_LINEA = [
  { nome: 'Venezia', lat: 45.44 },
  { nome: 'Pordenone', lat: 45.96 },
  { nome: 'Gemona', lat: 46.28 },
  { nome: 'Austria', lat: 46.85 },
];

// Mappa.
const R = data.riquadro;
const k = Math.cos((((R.minLat + R.maxLat) / 2) * Math.PI) / 180);
const s = W / ((R.maxLon - R.minLon) * k);
const MH = Math.round((R.maxLat - R.minLat) * s);
const mx = (lon: number) => (lon - R.minLon) * k * s;
const my = (lat: number) => (R.maxLat - lat) * s;
const linea = (c: number[][], chiusa = false) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo!).toFixed(1)},${my(la!).toFixed(1)}`).join('') + (chiusa ? 'Z' : '');
const CITTA_MAPPA = [
  { nome: 'Venezia', lat: 45.438, lon: 12.336, dx: 5, dy: 4, a: 'start' },
  { nome: 'Belluno', lat: 46.14, lon: 12.217, dx: -5, dy: 0, a: 'end' },
  { nome: 'Udine', lat: 46.063, lon: 13.235, dx: 5, dy: 8, a: 'start' },
  { nome: 'Gemona', lat: 46.277, lon: 13.138, dx: -5, dy: -3, a: 'end' },
  { nome: 'Pordenone', lat: 45.956, lon: 12.66, dx: 5, dy: 8, a: 'start' },
  { nome: 'Treviso', lat: 45.667, lon: 12.245, dx: -5, dy: 4, a: 'end' },
] as const;

/** Il colore dice il tipo di faglia. */
const TIPI: Record<string, { colore: string; testo: string }> = {
  inversa: { colore: 'var(--chart-2)', testo: 'Faglie inverse' },
  trascorrente: { colore: 'var(--chart-1)', testo: 'Faglie trascorrenti' },
  normale: { colore: 'var(--text-muted)', testo: 'Faglie normali' },
};
const tipo = (t: string) => TIPI[t] ?? { colore: 'var(--text-muted)', testo: 'Altro tipo' };

export function NordEstSection() {
  const [vista, setVista] = useState<Vista>('gps');
  const km = Math.round((data.linea.latNord - data.linea.latSud) * 111.2);

  return (
    <Figure
      title={vista === 'gps' ? 'La pianura va verso nord più delle montagne' : 'Le faglie del modello DISS e i terremoti forti'}
      caption={
        vista === 'gps' ? (
          <>
            <strong>Circa {num(data.pianura.mediana)} mm l’anno verso nord in pianura, {num(data.montagne.mediana)} nel tratto più a nord</strong>{' '}
            (valori centrali e indicativi, con l’Europa ferma). In mezzo il terreno si accorcia. Ogni punto è una stazione GPS; il conto
            è nostro, su velocità di Serpelloni e altri (2022).
          </>
        ) : (
          <>
            Le aree colorate sono le <strong>sorgenti del database DISS</strong>, un modello delle faglie che possono dare
            forti terremoti; i cerchi sono i {data.terremoti.length} terremoti di magnitudo 5,5 o più dal 1600 al 2020 nel
            riquadro (CPTI15).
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
            GPS: {data.stazioni} stazioni con almeno {data.anniMinimi} anni di misure in una striscia larga{' '}
            {2 * data.linea.mezzaLarghezzaKm} km lungo il meridiano {num(data.linea.lon)}° E, per {km} km. Mediana a sud di{' '}
            {num(data.pianura.a, 2)}° N: {data.pianura.stazioni} stazioni; a nord di {num(data.montagne.da)}° N:{' '}
            {data.montagne.stazioni} stazioni. Velocità:{' '}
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
      {vista === 'gps' ? (
        <svg
          viewBox={`0 0 ${W} ${H + 34}`}
          className="diagram"
          role="img"
          aria-label={`Velocità verso nord di ${data.stazioni} stazioni GPS: circa ${num(data.pianura.mediana)} millimetri l’anno in pianura, che calano andando verso le montagne.`}
        >
          {[-2, 0, 2].map((v) => (
            <g key={v}>
              <line x1={SX} x2={W - 4} y1={gy(v)} y2={gy(v)} stroke={v === 0 ? 'var(--text-muted)' : 'var(--border)'} strokeDasharray={v === 0 ? undefined : '3 4'} />
              <text x={SX - 4} y={gy(v) + 3} textAnchor="end" fontSize="10" fill="var(--text)">
                {v}
              </text>
            </g>
          ))}
          <text x={SX + 4} y="10" fontSize="10" fill="var(--text)">
            mm l’anno verso nord
          </text>
          {data.gps.map(([lat, , v], i) => (
            <circle key={i} cx={gx(lat!)} cy={gy(v!)} r="3" fill="var(--chart-1)" fillOpacity="0.75" />
          ))}
          {CITTA_LINEA.map((c) => (
            <g key={c.nome}>
              <line x1={gx(c.lat)} x2={gx(c.lat)} y1={H - 6} y2={H} stroke="var(--text-muted)" />
              <text x={gx(c.lat)} y={H + 12} textAnchor="middle" fontSize="10" fill="var(--text)">
                {c.nome}
              </text>
            </g>
          ))}
          <text x={SX} y={H + 28} fontSize="10" fill="var(--text-muted)">
            ← sud
          </text>
          <text x={W - 4} y={H + 28} textAnchor="end" fontSize="10" fill="var(--text-muted)">
            nord →
          </text>
        </svg>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${MH}`}
          className="diagram"
          role="img"
          aria-label={`Mappa del Nord-Est: le sorgenti sismogenetiche corrono al piede delle montagne dal Veneto al Friuli, con ${data.terremoti.length} terremoti forti dal 1600.`}
        >
          <rect width={W} height={MH} rx="8" fill="var(--surface-2)" />
          {data.coste.map((c, i) => (
            <path key={i} d={linea(c)} fill="none" stroke="var(--text-muted)" strokeWidth="1" />
          ))}
          {data.sorgenti.map((f) => (
            <path key={f.id} d={f.contorno.map((a) => linea(a, true)).join('')} fill={tipo(f.tipo).colore} fillOpacity="0.22" stroke={tipo(f.tipo).colore} strokeWidth="0.6" />
          ))}
          {data.terremoti.map((q, i) => (
            <circle key={i} cx={mx(q.lon)} cy={my(q.lat)} r={(q.mw - 5) * 6} fill="none" stroke="var(--text)" strokeWidth="1.4" />
          ))}
          {CITTA_MAPPA.map((c) => (
            <g key={c.nome}>
              <rect x={mx(c.lon) - 2} y={my(c.lat) - 2} width="4" height="4" fill="var(--text)" />
              <text x={mx(c.lon) + c.dx} y={my(c.lat) + c.dy} textAnchor={c.a} fontSize="11" fontWeight="700" fill="var(--text)" stroke="var(--surface-2)" strokeWidth="3" paintOrder="stroke">
                {c.nome}
              </text>
            </g>
          ))}
          <line x1="10" x2={10 + (25 / 111.2) * s} y1={MH - 10} y2={MH - 10} stroke="var(--text)" strokeWidth="2" />
          <text x="10" y={MH - 15} fontSize="10" fill="var(--text)">
            25 km
          </text>
        </svg>
      )}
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
