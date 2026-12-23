/**
 * Figura dell'articolo «L’Etna: i terremoti sui fianchi del vulcano».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 (INGV, CC BY 4.0) per il 26 dicembre 2018 e
 * storia sismica di cinque località, preparati da scripts/build-etna-data.mjs; coste di Natural Earth.
 */
import { useId, useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/etna.json';

type Vista = 'mappa' | 'storia';
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
/** [anno, grado, etneo] */
type Punto = [number, number, number];

const PUNTI = dati.fleri2018.punti as unknown as Osservazione[];
const CLASSI = dati.classi;
const PER_GRADO = dati.fleri2018.perGrado as Record<string, number>;
const Q = { minLon: 15.02, maxLon: 15.21, minLat: 37.565, maxLat: 37.715 };

/** Dalla più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 7 },
  { mix: 72, r: 5.8 },
  { mix: 48, r: 4.8 },
  { mix: 28, r: 4 },
  { mix: 11, r: 3.2 },
  { mix: 0, r: 3 },
];
const SENZA = STILI.length - 1;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  Fleri: { testo: 'Fleri', dx: -10, dy: 4, ancora: 'end' },
  'Zafferana Etnea': { testo: 'Zafferana', dx: 0, dy: -10, ancora: 'middle' },
  'Santa Venerina': { testo: 'S. Venerina', dx: 8, dy: -5, ancora: 'start' },
  Acireale: { testo: 'Acireale', dx: 8, dy: 4, ancora: 'start' },
};

/** Asse del tempo e dei gradi del grafico della storia. */
const ANNI = { da: 1800, a: 2025 };
const GRADI = { da: 2, a: 10 };

export function EtnaSection() {
  const id = useId();
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('mappa');
  const [scelto, setScelto] = useState('Fleri');
  const larghezza = Math.min(width, 520);

  const K = Math.cos((((Q.minLat + Q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((Q.maxLon - Q.minLon) * K);
  const mh = (Q.maxLat - Q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - Q.minLon) * K * s;
  const my = (lat: number) => PAD + (Q.maxLat - lat) * s;
  const barra = (2 / 111.2) * s;

  const visibili = PUNTI.filter(([la, lo]) => lo >= Q.minLon && lo <= Q.maxLon && la >= Q.minLat && la <= Q.maxLat);
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));

  const luogo = dati.luoghi.find((l) => l.nome === scelto)!;
  const punti = luogo.punti as unknown as Punto[];
  const gh = 240;
  const sx = 28;
  const gx = (anno: number) => sx + ((anno - ANNI.da) / (ANNI.a - ANNI.da)) * (larghezza - sx - 8);
  const gy = (grado: number) => 10 + ((GRADI.a - grado) / (GRADI.a - GRADI.da)) * (gh - 36);

  return (
    <Figure
      title={vista === 'mappa' ? '26 dicembre 2018, luogo per luogo' : 'Quante volte: la storia di cinque località'}
      caption={
        vista === 'mappa' ? (
          <>
            <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti del terremoto del 26
            dicembre 2018 ({dati.fleri2018.osservazioni} in tutto; {visibili.length} stanno in questa inquadratura).{' '}
            <strong>Più scuro e più grande</strong> vuol dire un grado più alto sulla scala europea EMS-98: a pochi
            chilometri di distanza il grado scende molto.
          </>
        ) : (
          <>
            <strong>Ogni punto</strong> è un terremoto di cui il DBMI15 registra il grado in quel luogo, dal{' '}
            {Math.min(...punti.map((p) => p[0]))} in poi. <strong>I punti pieni</strong> hanno l’area epicentrale
            sull’Etna, quelli vuoti altrove. Un periodo senza punti non vuol dire che non sia successo nulla: le notizie
            antiche sono incomplete.
          </>
        )
      }
      source="DBMI15 v4.0 (Locati e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>26 dicembre 2018: i luoghi per grado (EMS-98)</caption>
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
            </tbody>
          </table>
          <table>
            <caption>I terremoti con grado 6 o più nelle cinque località</caption>
            <thead>
              <tr>
                <th scope="col">Località</th>
                <th scope="col">Anno e grado</th>
              </tr>
            </thead>
            <tbody>
              {dati.luoghi.map((l) => (
                <tr key={l.nome}>
                  <th scope="row">{l.nome}</th>
                  <td>{l.forti.map((o) => `${o.anno}: ${o.sigla}${o.etna ? '' : ' (non etneo)'}`).join('; ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il grado più alto del 2018, {dati.fleri2018.massimo}, è dato a: {dati.fleri2018.piuColpiti.join(', ')}. Dati
            preparati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'mappa', label: 'Il 2018' },
          { value: 'storia', label: 'La storia' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'storia' && (
        <div className="field">
          <label htmlFor={`${id}-luogo`} className="field__label">
            Scegli una località
          </label>
          <select id={`${id}-luogo`} className="input" value={scelto} onChange={(e) => setScelto(e.target.value)}>
            {dati.luoghi.map((l) => (
              <option key={l.nome} value={l.nome}>
                {l.nome}
              </option>
            ))}
          </select>
        </div>
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && vista === 'mappa' && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={`Mappa del fianco sud-orientale dell’Etna: ${visibili.length} luoghi con il loro grado d’intensità il 26 dicembre 2018, fino a ${dati.fleri2018.massimo}.`}
          >
            {(dati.coste as unknown as [number, number][][]).map((c, k) => (
              <path
                key={k}
                d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('')}
                className="learn-map__coast"
              />
            ))}
            {ordinati.map(([la, lo, c], k) => (
              <circle
                key={k}
                cx={mx(lo).toFixed(1)}
                cy={my(la).toFixed(1)}
                r={STILI[c].r}
                fill={c === SENZA ? 'var(--surface)' : colore(STILI[c].mix)}
                stroke={c === SENZA ? 'var(--text)' : c >= 3 ? 'var(--text-muted)' : 'var(--surface)'}
                strokeWidth={c === SENZA ? 1 : 0.8}
              />
            ))}
            {dati.paesi.map((p) => {
              const n = NOMI[p.nome];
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
              2 km
            </text>
          </svg>
        )}
        {width > 0 && vista === 'storia' && (
          <svg
            width={larghezza}
            height={gh}
            role="img"
            aria-label={`Grafico dei gradi registrati a ${luogo.nome}: ${luogo.forti.length} volte di grado 6 o più. I numeri sono nella tabella.`}
          >
            {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
              <g key={g}>
                <line x1={sx} x2={larghezza - 8} y1={gy(g)} y2={gy(g)} stroke="var(--chart-axis)" strokeWidth={g === 6 ? 1.4 : 0.5} />
                <text x={sx - 6} y={gy(g) + 4} textAnchor="end" fontSize={11} fill="var(--text-muted)">
                  {g}
                </text>
              </g>
            ))}
            {[1800, 1850, 1900, 1950, 2000].map((a) => (
              <text key={a} x={gx(a)} y={gh - 8} textAnchor={a === 1800 ? 'start' : 'middle'} fontSize={11} fill="var(--text-muted)">
                {a}
              </text>
            ))}
            {punti.map(([anno, grado, etna], k) => (
              <circle
                key={k}
                cx={gx(anno).toFixed(1)}
                cy={gy(grado).toFixed(1)}
                r={4}
                fill={etna ? 'var(--chart-2)' : 'var(--surface)'}
                stroke={etna ? 'var(--surface)' : 'var(--chart-1)'}
                strokeWidth={etna ? 0.8 : 1.8}
              />
            ))}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'mappa' ? (
          CLASSI.map((k, i) =>
            // I gradi chiari e il cerchio vuoto hanno un bordo, come sulla mappa: senza non si vedrebbero.
            i >= 3 ? (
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
          )
        ) : (
          <>
            <LegendItem kind="dot" color="var(--chart-2)">
              Terremoto dell’Etna
            </LegendItem>
            <span className="chart-legend__item">
              <span
                className="chart-legend__key chart-legend__key--dot"
                style={{ background: 'var(--surface)', border: '2px solid var(--chart-1)' }}
                aria-hidden="true"
              />
              Terremoto con area epicentrale altrove
            </span>
          </>
        )}
      </p>
    </Figure>
  );
}
