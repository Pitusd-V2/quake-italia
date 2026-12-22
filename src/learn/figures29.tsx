/**
 * Figura dell'articolo «1976, il Friuli».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per il 6 maggio e per la scossa delle 9:21 (UTC)
 * del 15 settembre 1976, ed epicentri del catalogo CPTI15 (INGV, CC BY 4.0), preparati da
 * scripts/build-friuli1976-data.mjs; coste di Natural Earth.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/friuli1976.json';

type Vista = 'maggio' | 'settembre';
type Inquadratura = 'vicino' | 'ampio';
type Punto = [number, number];
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };

const PUNTI: Record<Vista, Osservazione[]> = {
  maggio: dati.maggio.punti as unknown as Osservazione[],
  settembre: dati.settembre.punti as unknown as Osservazione[],
};
const PER_GRADO: Record<Vista, Record<string, number>> = {
  maggio: dati.maggio.perGrado as Record<string, number>,
  settembre: dati.settembre.perGrado as Record<string, number>,
};
const CLASSI = dati.classi;

/** Le due viste usano le stesse inquadrature, per confrontarle alla pari. */
const RIQUADRI: Record<Inquadratura, Riquadro> = {
  vicino: { minLon: 12.6, maxLon: 13.5, minLat: 45.9, maxLat: 46.5 },
  ampio: {
    minLon: Math.min(...PUNTI.maggio.map((p) => p[1])) - 0.2,
    maxLon: Math.max(...PUNTI.maggio.map((p) => p[1])) + 0.2,
    minLat: Math.min(...PUNTI.maggio.map((p) => p[0])) - 0.15,
    maxLat: Math.max(...PUNTI.maggio.map((p) => p[0])) + 0.15,
  },
};

/** Dalla più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 5.4 },
  { mix: 74, r: 4.4 },
  { mix: 50, r: 3.6 },
  { mix: 30, r: 3 },
  { mix: 12, r: 2.6 },
  { mix: 0, r: 2.6 },
];
const SENZA = STILI.length - 1;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Dove scrivere il nome di ogni paese. */
const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  Udine: { testo: 'Udine', dx: 8, dy: 4, ancora: 'start' },
  Pordenone: { testo: 'Pordenone', dx: -2, dy: -8, ancora: 'start' },
  Tolmezzo: { testo: 'Tolmezzo', dx: 0, dy: -9, ancora: 'middle' },
  'Gemona del Friuli': { testo: 'Gemona', dx: 9, dy: -5, ancora: 'start' },
  Osoppo: { testo: 'Osoppo', dx: -9, dy: 6, ancora: 'end' },
  Venzone: { testo: 'Venzone', dx: 0, dy: -10, ancora: 'middle' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 2 });

export function Friuli1976Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('maggio');
  const [inquadratura, setInquadratura] = useState<Inquadratura>('vicino');
  const larghezza = Math.min(width, 560);

  const q = RIQUADRI[inquadratura];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');
  const kmBarra = inquadratura === 'vicino' ? 10 : 100;
  const barra = (kmBarra / 111.2) * s;

  const visibili = PUNTI[vista].filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));

  const dellaScossa = dati[vista];
  const epiMaggio = dati.epicentri.filter((e) => e.mese === 5);
  const epiSettembre = dati.epicentri.filter((e) => e.mese === 9);
  const croce = (lat: number, lon: number) => `M${mx(lon) - 6},${my(lat) - 6}l12,12m0,-12l-12,12`;
  const piu = (lat: number, lon: number) => `M${mx(lon)},${my(lat) - 7}v14m-7,-7h14`;

  return (
    <Figure
      title={vista === 'maggio' ? '6 maggio 1976, luogo per luogo' : '15 settembre 1976: la terra torna a tremare'}
      caption={
        vista === 'maggio' ? (
          <>
            <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti della scossa del 6
            maggio ({dati.maggio.osservazioni} in tutto; {visibili.length} stanno in questa inquadratura).{' '}
            <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
            grande, effetti più forti. <strong>I cerchi vuoti</strong> sono luoghi senza un numero. La croce a X è
            l’epicentro del catalogo CPTI15, calcolato dai danni. Il grado dice cosa successe in un luogo, non quanto era grande il terremoto.
          </>
        ) : (
          <>
            <strong>La scossa del 15 settembre delle 9:21 (ora di Greenwich)</strong>, una delle forti di quel mese. Il
            database ha {dati.settembre.osservazioni} luoghi, molti meno che a maggio:{' '}
            <strong>non vuol dire che i danni si fermassero lì</strong>. Molte case erano già lesionate, quindi il grado
            può comprendere danni di prima. <strong>Le croci a +</strong> sono gli epicentri delle tre scosse più forti di
            settembre (una l’11, due il 15). La X è quello di maggio, calcolato dai danni: non serve a vedere come si spostarono le scosse.
          </>
        )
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
                <th scope="col">6 maggio</th>
                <th scope="col">15 settembre</th>
              </tr>
            </thead>
            <tbody>
              {CLASSI.map((k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{PER_GRADO.maggio[k]}</td>
                  <td>{PER_GRADO.settembre[k]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{dati.maggio.osservazioni}</td>
                <td>{dati.settembre.osservazioni}</td>
              </tr>
            </tbody>
          </table>
          <table>
            <caption>I paesi nominati sulla mappa</caption>
            <thead>
              <tr>
                <th scope="col">Paese</th>
                <th scope="col">6 maggio</th>
                <th scope="col">15 settembre</th>
              </tr>
            </thead>
            <tbody>
              {dati.paesi.map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{p.nome}</th>
                  <td>{p.maggio}</td>
                  <td>{p.settembre ?? 'non riportato'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il grado più alto di maggio, {dati.maggio.massimo}, è dato a: {dati.maggio.piuColpiti.join(', ')}. Magnitudo
            momento nel catalogo CPTI15: {italiano(epiMaggio[0].mw)} il 6 maggio;{' '}
            {epiSettembre.map((e) => `${italiano(e.mw)} (${e.giorno} settembre)`).join(', ')}.
          </p>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Quale scossa"
        options={[
          { value: 'maggio', label: '6 maggio' },
          { value: 'settembre', label: '15 settembre' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <Segmented<Inquadratura>
        legend="Inquadratura della mappa"
        options={[
          { value: 'vicino', label: 'Area più colpita' },
          { value: 'ampio', label: 'Tutti i luoghi' },
        ]}
        value={inquadratura}
        onChange={setInquadratura}
      />
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={`Mappa del Friuli: ${visibili.length} luoghi con il loro grado d’intensità per la scossa del ${vista === 'maggio' ? '6 maggio' : '15 settembre'} 1976, fino a ${dellaScossa.massimo}.`}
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
                  r={inquadratura === 'ampio' ? st.r * 0.75 : st.r}
                  fill={c === SENZA ? 'var(--surface)' : colore(st.mix)}
                  stroke={c === SENZA ? 'var(--text)' : c >= 3 ? 'var(--text-muted)' : 'var(--surface)'}
                  strokeWidth={c === SENZA ? 1 : 0.7}
                />
              );
            })}
            {epiMaggio.map((e) => (
              <path key="maggio" d={croce(e.luogo[0], e.luogo[1])} stroke="var(--text)" strokeWidth={2.4} fill="none" />
            ))}
            {vista === 'settembre' &&
              epiSettembre.map((e, k) => (
                <path key={k} d={piu(e.luogo[0], e.luogo[1])} stroke="var(--chart-1)" strokeWidth={2.6} fill="none" />
              ))}
            {inquadratura === 'vicino' &&
              dati.paesi.map((p) => {
                // A settembre le croci degli epicentri cadono a destra di Gemona: il nome passa a sinistra.
                const n =
                  vista === 'settembre' && p.nome === 'Gemona del Friuli'
                    ? { testo: 'Gemona', dx: -6, dy: -9, ancora: 'end' as const }
                    : NOMI[p.nome];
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
        )}
        <span className="chart-legend__item">
          <strong aria-hidden="true">✕</strong> Epicentro di maggio
        </span>
        {vista === 'settembre' && (
          <span className="chart-legend__item">
            <strong aria-hidden="true" style={{ color: 'var(--chart-1)' }}>+</strong> Epicentri di settembre
          </span>
        )}
      </p>
    </Figure>
  );
}
