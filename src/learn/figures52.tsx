/**
 * Figura dell'articolo sul terremoto del 9 novembre 2022 al largo delle Marche: dove è stato avvertito (questionari
 * «Hai Sentito Il Terremoto?») e dove sono state le scosse (catalogo INGV). Dati: scripts/build-marche2022-data.mjs.
 */
import { useState } from 'react';
import data from '../data/learn/marche2022.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'sentita' | 'sequenza';

const W = 320;
const num = (v: number) => v.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: 1 });

/** Proiezione semplice di un riquadro su un disegno largo W. */
function proiezione(minLat: number, maxLat: number, minLon: number, maxLon: number) {
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const s = W / ((maxLon - minLon) * k);
  return {
    H: Math.round((maxLat - minLat) * s),
    x: (lon: number) => (lon - minLon) * k * s,
    y: (lat: number) => (maxLat - lat) * s,
    km: s / 111.2,
  };
}

const lati = data.comuni.map((c) => c[0]!);
const lons = data.comuni.map((c) => c[1]!);
const TUTTA = proiezione(Math.min(...lati) - 0.2, Math.max(...lati) + 0.2, Math.min(...lons) - 0.2, Math.max(...lons) + 0.2);
const R = data.riquadro;
const VICINA = proiezione(Number(R.minlat), Number(R.maxlat), Number(R.minlon), Number(R.maxlon));

/** Classi di grado, dalla più bassa; l'ultima è la più alta. */
const CLASSI = [
  { da: 0, mix: 0, r: 1.6, testo: 'non sentita' },
  { da: 2, mix: 30, r: 2, testo: '2' },
  { da: 3, mix: 55, r: 2.4, testo: '3' },
  { da: 4, mix: 80, r: 2.9, testo: '4' },
  { da: 5, mix: 100, r: 3.6, testo: '5–6' },
];
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;
const classe = (g: number) => CLASSI.reduce((i, c, j) => (g >= c.da ? j : i), 0);

const CITTA_LONTANE = [
  { nome: 'Ancona', lat: 43.617, lon: 13.519, dx: 6, dy: 8, a: 'start' },
  { nome: 'Roma', lat: 41.893, lon: 12.483, dx: -6, dy: 4, a: 'end' },
  { nome: 'Venezia', lat: 45.438, lon: 12.336, dx: 5, dy: -4, a: 'start' },
  { nome: 'Torino', lat: 45.07, lon: 7.687, dx: 0, dy: -7, a: 'start' },
] as const;
const CITTA_VICINE = [
  { nome: 'Pesaro', lat: 43.91, lon: 12.913 },
  { nome: 'Fano', lat: 43.843, lon: 13.017 },
  { nome: 'Senigallia', lat: 43.714, lon: 13.218 },
  { nome: 'Ancona', lat: 43.617, lon: 13.519 },
] as const;

export function Marche2022Section() {
  const [vista, setVista] = useState<Vista>('sentita');
  const P = vista === 'sentita' ? TUTTA : VICINA;
  const coste = data.coste.map((c) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${P.x(lo!).toFixed(1)},${P.y(la!).toFixed(1)}`).join(''));
  const [eLat, eLon] = data.epicentro as [number, number];
  // Dai gradi bassi a quelli alti: restano tutti visibili.
  const comuni = [...data.comuni].sort((a, b) => a[2]! - b[2]!);
  const barra = vista === 'sentita' ? 100 : 10;

  return (
    <Figure
      title={vista === 'sentita' ? 'Fin dove si è sentita' : 'Dove sono state le scosse'}
      caption={
        vista === 'sentita' ? (
          <>
            <strong>Avvertita in {num(data.comuniSentita)} comuni</strong> tra quelli con almeno 3 questionari, fino a
            Torino, a {num(data.piuLontano.km)} km. Ogni cerchio è un comune; il grado, in scala MCS, è la stima dell’INGV dalle risposte,
            non un sopralluogo. La ✕ è l’epicentro.
          </>
        ) : (
          <>
            <strong>Quasi tutto in mare:</strong> {num(data.scosse)} scosse localizzate in 30 giorni, dal 9 novembre, in questo
            riquadro. Cerchio più grande, magnitudo più alta. La ✕ è la scossa di magnitudo 5,5.
          </>
        )
      }
      source="INGV, Hai Sentito Il Terremoto; catalogo dei terremoti dell’INGV"
      sourceHref="https://doi.org/10.13127/HSIT"
      table={
        <>
          <table>
            <caption>Il grado stimato dai questionari in alcune città</caption>
            <thead>
              <tr>
                <th scope="col">Comune</th>
                <th scope="col">Grado</th>
                <th scope="col">Questionari</th>
                <th scope="col">km (HSIT)</th>
              </tr>
            </thead>
            <tbody>
              {data.esempi.map((e) => (
                <tr key={e.nome}>
                  <th scope="row">{e.nome}</th>
                  <td>{num(e.grado)}</td>
                  <td>{num(e.risposte)}</td>
                  <td>{num(e.km)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <caption>Scosse nel riquadro, nei primi 7 giorni</caption>
            <thead>
              <tr>
                <th scope="col">Giorno</th>
                <th scope="col">Scosse</th>
              </tr>
            </thead>
            <tbody>
              {data.giorni.slice(0, 7).map((g) => (
                <tr key={g.giorno}>
                  <th scope="row">{g.giorno.split('-').reverse().join('/')}</th>
                  <td>{num(g.scosse)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Questionari ricevuti in tutto: {num(data.risposte)}. Dati «Hai Sentito Il Terremoto» aggiornati al{' '}
            {data.aggiornatoHsit.split('-').reverse().join('/')}, riportati senza modifiche:{' '}
            <ExternalLink href="https://www.hsit.it">www.hsit.it</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'sentita', label: 'Chi l’ha sentita' },
          { value: 'sequenza', label: 'Le scosse' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <svg
        viewBox={`0 0 ${W} ${P.H}`}
        className="diagram"
        role="img"
        aria-label={
          vista === 'sentita'
            ? `Mappa di ${data.comuniConTre} comuni: i gradi più alti sono sulla costa tra Pesaro e Ancona, ma la scossa è stata avvertita fino a ${data.piuLontano.nome}.`
            : `Mappa di ${data.scosse} scosse, quasi tutte in mare al largo di Pesaro, Fano e Senigallia.`
        }
      >
        <rect width={W} height={P.H} rx="8" fill="var(--surface-2)" />
        {coste.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="var(--text-muted)" strokeWidth="1" />
        ))}
        {vista === 'sentita'
          ? comuni.map(([la, lo, g], i) => {
              const c = CLASSI[classe(g!)]!;
              return (
                <circle
                  key={i}
                  cx={P.x(lo!).toFixed(1)}
                  cy={P.y(la!).toFixed(1)}
                  r={c.r}
                  fill={c.mix ? colore(c.mix) : 'var(--surface)'}
                  stroke="var(--text-muted)"
                  strokeWidth="0.4"
                />
              );
            })
          : data.sequenza.map(([la, lo, , mag], i) => (
              <circle
                key={i}
                cx={P.x(lo!).toFixed(1)}
                cy={P.y(la!).toFixed(1)}
                r={mag! >= 5 ? 7 : mag! >= 4 ? 5 : mag! >= 3 ? 3.5 : mag! >= 2 ? 2.2 : 1.4}
                fill="var(--chart-1)"
                fillOpacity="0.35"
                stroke="var(--chart-1)"
                strokeWidth="0.6"
              />
            ))}
        {(vista === 'sentita' ? CITTA_LONTANE : CITTA_VICINE.map((c) => ({ ...c, dx: -6, dy: 4, a: 'end' as const }))).map((c) => (
          <g key={c.nome}>
            <rect x={P.x(c.lon) - 2} y={P.y(c.lat) - 2} width="4" height="4" fill="var(--text)" />
            <text
              x={P.x(c.lon) + c.dx}
              y={P.y(c.lat) + c.dy}
              textAnchor={c.a}
              fontSize="11"
              fontWeight="700"
              fill="var(--text)"
              stroke="var(--surface-2)"
              strokeWidth="3"
              paintOrder="stroke"
            >
              {c.nome}
            </text>
          </g>
        ))}
        <path
          d={`M${P.x(eLon) - 6},${P.y(eLat) - 6}l12,12m0,-12l-12,12`}
          stroke="var(--text)"
          strokeWidth="2.4"
          fill="none"
        />
        <line x1="10" x2={10 + barra * P.km} y1={P.H - 10} y2={P.H - 10} stroke="var(--text)" strokeWidth="2" />
        <text x="10" y={P.H - 15} fontSize="10" fill="var(--text)">
          {barra} km
        </text>
      </svg>
      {vista === 'sentita' && (
        <p className="chart-legend">
          {CLASSI.map((c) => (
            <span key={c.testo} className="chart-legend__item">
              <span
                className="chart-legend__key chart-legend__key--dot"
                style={{ background: c.mix ? colore(c.mix) : 'var(--surface)', border: '1px solid var(--text-muted)' }}
                aria-hidden="true"
              />
              {c.da ? `Grado ${c.testo}` : 'Non sentita'}
            </span>
          ))}
        </p>
      )}
    </Figure>
  );
}
