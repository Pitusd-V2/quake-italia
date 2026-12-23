/**
 * Figura dell'articolo «1915, Avezzano».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per il 13 gennaio 1915 ed epicentro del catalogo
 * CPTI15 (INGV, CC BY 4.0), preparati da scripts/build-avezzano1915-data.mjs; coste di Natural Earth.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { formatInt } from '../lib/format';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/avezzano1915.json';

type Vista = 'marsica' | 'italia';
type Punto = [number, number];
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };

const PUNTI = dati.punti as unknown as Osservazione[];
const PER_GRADO = dati.perGrado as Record<string, number>;
const CLASSI = dati.classi;

const RIQUADRI: Record<Vista, Riquadro> = {
  marsica: { minLon: 13.22, maxLon: 13.86, minLat: 41.85, maxLat: 42.2 },
  italia: {
    minLon: Math.min(...PUNTI.map((p) => p[1])) - 0.2,
    maxLon: Math.max(...PUNTI.map((p) => p[1])) + 0.2,
    minLat: Math.min(...PUNTI.map((p) => p[0])) - 0.15,
    maxLat: Math.max(...PUNTI.map((p) => p[0])) + 0.15,
  },
};

/** Dalla più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 5.6 },
  { mix: 80, r: 4.8 },
  { mix: 62, r: 4 },
  { mix: 46, r: 3.5 },
  { mix: 30, r: 3 },
  { mix: 12, r: 2.6 },
  { mix: 0, r: 2.6 },
];
const SENZA = STILI.length - 1;
/** Dalla quinta classe in giù i colori sono chiari: serve un bordo per vederli. */
const CHIARE = 4;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

type Etichetta = { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' };
/** Dove scrivere il nome di ogni luogo, in ognuna delle due viste. */
const NOMI: Record<Vista, Record<string, Etichetta>> = {
  marsica: {
    Avezzano: { testo: 'Avezzano', dx: -8, dy: 14, ancora: 'end' },
    Celano: { testo: 'Celano', dx: 0, dy: -9, ancora: 'middle' },
    Pescina: { testo: 'Pescina', dx: 7, dy: -5, ancora: 'start' },
    'Gioia dei Marsi': { testo: 'Gioia', dx: 8, dy: 9, ancora: 'start' },
    'San Benedetto dei Marsi': { testo: 'San Benedetto', dx: -2, dy: 17, ancora: 'middle' },
    Ortucchio: { testo: 'Ortucchio', dx: -8, dy: 10, ancora: 'end' },
    Tagliacozzo: { testo: 'Tagliacozzo', dx: 2, dy: -9, ancora: 'start' },
  },
  italia: {
    "L'Aquila": { testo: 'L’Aquila', dx: 0, dy: -10, ancora: 'middle' },
    Roma: { testo: 'Roma', dx: -7, dy: 3, ancora: 'end' },
    Napoli: { testo: 'Napoli', dx: -6, dy: 13, ancora: 'end' },
    Pescara: { testo: 'Pescara', dx: 7, dy: -5, ancora: 'start' },
  },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 2 });
const nomePulito = (n: string) => n.replace("'", '’');

export function Avezzano1915Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('marsica');
  const larghezza = Math.min(width, 560);

  const q = RIQUADRI[vista];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');
  const kmBarra = vista === 'marsica' ? 10 : 100;
  const barra = (kmBarra / 111.2) * s;

  const visibili = PUNTI.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));
  const [eLat, eLon] = dati.epicentro.luogo;

  return (
    <Figure
      title={vista === 'marsica' ? 'La Marsica, 13 gennaio 1915' : 'Fin dove arrivò la scossa'}
      caption={
        <>
          <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti della scossa del 13
          gennaio ({formatInt(dati.osservazioni)} in tutto; {formatInt(visibili.length)} stanno in questa mappa).{' '}
          <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
          grande, effetti più forti. <strong>I cerchi vuoti</strong> sono luoghi senza un numero
          {vista === 'italia' ? `, compresi i ${dati.nonSentito} dove la scossa non fu sentita` : ''}.{' '}
          <strong>La croce</strong> è l’epicentro del catalogo CPTI15, calcolato dai danni. Il grado dice cosa successe
          in un luogo, non quanto era grande il terremoto.
        </>
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>I luoghi per grado d’intensità</caption>
            <thead>
              <tr>
                <th scope="col">Grado</th>
                <th scope="col">Luoghi</th>
              </tr>
            </thead>
            <tbody>
              {CLASSI.map((k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{PER_GRADO[k]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{formatInt(dati.osservazioni)}</td>
              </tr>
            </tbody>
          </table>
          <table>
            <caption>Alcuni luoghi</caption>
            <thead>
              <tr>
                <th scope="col">Luogo</th>
                <th scope="col">Grado</th>
              </tr>
            </thead>
            <tbody>
              {dati.paesi.map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{nomePulito(p.nome)}</th>
                  <td>{p.grado}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il grado più alto, {dati.massimo}, è dato a: {dati.piuColpiti.join(', ')}. Magnitudo momento nel catalogo
            CPTI15: {italiano(dati.epicentro.mw)}. Nel totale ci sono anche {dati.senzaCoordinate} luoghi senza
            coordinate, che la mappa non può mostrare.
          </p>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Inquadratura della mappa"
        options={[
          { value: 'marsica', label: 'La Marsica' },
          { value: 'italia', label: 'Tutti i luoghi' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={
              vista === 'marsica'
                ? `Mappa della Marsica: ${visibili.length} luoghi con il loro grado d’intensità del 13 gennaio 1915, fino a ${dati.massimo}.`
                : `Mappa d’Italia: ${visibili.length} luoghi con il loro grado d’intensità del 13 gennaio 1915.`
            }
          >
            {(dati.coste as unknown as Punto[][]).map((c, k) => (
              <path key={k} d={linea(c)} className="learn-map__coast" />
            ))}
            {ordinati.map(([la, lo, c], k) => {
              const st = STILI[c];
              return (
                <circle
                  key={k}
                  cx={mx(lo).toFixed(1)}
                  cy={my(la).toFixed(1)}
                  r={vista === 'italia' ? st.r * 0.65 : st.r}
                  fill={c === SENZA ? 'var(--surface)' : colore(st.mix)}
                  stroke={c === SENZA ? 'var(--text)' : c >= CHIARE ? 'var(--text-muted)' : 'var(--surface)'}
                  strokeWidth={c === SENZA ? 1 : 0.7}
                />
              );
            })}
            <path
              d={`M${mx(eLon) - 7},${my(eLat) - 7}l14,14m0,-14l-14,14`}
              stroke="var(--text)"
              strokeWidth={2.6}
              fill="none"
            />
            {dati.paesi.map((p) => {
              const n = NOMI[vista][p.nome];
              if (!n) return null;
              const [la, lo] = p.luogo;
              return (
                <g key={p.nome}>
                  <circle cx={mx(lo)} cy={my(la)} r={1.8} fill="var(--text)" />
                  <text
                    x={mx(lo) + n.dx}
                    y={my(la) + n.dy}
                    textAnchor={n.ancora}
                    fontSize={12}
                    fontWeight={700}
                    fill="var(--text)"
                    stroke="var(--surface)"
                    strokeWidth={3}
                    paintOrder="stroke"
                  >
                    {n.testo}
                  </text>
                </g>
              );
            })}
            <path d={`M${PAD + 2},${mh - 14}v6h${barra}v-6`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
            <text x={PAD + 2 + barra / 2} y={mh - 13} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
              {kmBarra} km
            </text>
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {CLASSI.map((k, i) =>
          // I gradi chiari e il cerchio vuoto hanno un bordo, come sulla mappa: senza non si vedrebbero.
          i >= CHIARE ? (
            <span key={k} className="chart-legend__item">
              <span
                className="chart-legend__key chart-legend__key--dot"
                style={{
                  background: i === SENZA ? 'var(--surface)' : colore(STILI[i].mix),
                  border: `1px solid ${i === SENZA ? 'var(--text)' : 'var(--text-muted)'}`,
                }}
                aria-hidden="true"
              />
              {i === SENZA ? 'Senza un grado (cerchio vuoto)' : `Grado ${k}`}
            </span>
          ) : (
            <LegendItem key={k} kind="dot" color={colore(STILI[i].mix)}>
              Grado {k}
            </LegendItem>
          ),
        )}
        <span className="chart-legend__item">
          <strong aria-hidden="true">✕</strong> Epicentro
        </span>
      </p>
    </Figure>
  );
}
