/**
 * Figura dell'articolo «Satelliti e GPS: vedere la terra che si muove».
 * Dati: spostamenti GPS del 24 agosto 2016 (RING Working Group, INGV, CC BY 4.0) e interferogramma Sentinel-1 del
 * 21–27 agosto 2016 (Marinkovic e Larsen, CC0), preparati da scripts/build-satelliti-data.mjs; coste Natural Earth.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/satelliti.json';
import frange from '../assets/satelliti-frange.webp';

type Vista = 'gps' | 'radar';
type Stazione = (typeof dati.stazioni)[number];

const Q = dati.mappa;
const R = dati.radar;
/** Sotto questo spostamento orizzontale (mm) la freccia sarebbe più corta del punto: resta solo il punto. */
const SOGLIA_MM = 4;
/** Le stazioni con il nome sulla mappa (le altre sono nella tabella dello studio). */
const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  AMAT: { testo: 'Amatrice', dx: 8, dy: 14, ancora: 'start' },
  NRCI: { testo: 'Norcia', dx: -6, dy: -8, ancora: 'end' },
  LNSS: { testo: 'Leonessa', dx: 6, dy: 12, ancora: 'start' },
  ASC1: { testo: 'Ascoli', dx: 0, dy: -10, ancora: 'middle' },
};
const PAESI = [
  { nome: 'Norcia', luogo: [42.793, 13.094], destra: false },
  // a destra, per non coprire la stella dell’epicentro che sta subito a ovest
  { nome: 'Accumoli', luogo: [42.694, 13.247], destra: true },
  { nome: 'Amatrice', luogo: [42.628, 13.29], destra: false },
];

const cm = (mm: number) => (Math.abs(mm) / 10).toLocaleString('it-IT', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const oriz = (s: Stazione) => Math.hypot(s.est, s.nord);
const verso = (s: Stazione) =>
  `${cm(s.nord)} cm ${s.nord >= 0 ? 'a nord' : 'a sud'}, ${cm(s.est)} cm ${s.est >= 0 ? 'a est' : 'a ovest'}, ${cm(s.su)} cm ${s.su >= 0 ? 'in alto' : 'in basso'}`;

/** La stella dell'epicentro. */
function stella(x: number, y: number, r: number) {
  return Array.from({ length: 10 }, (_, k) => {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const q = k % 2 ? r * 0.45 : r;
    return `${k ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`;
  }).join('') + 'Z';
}

export function SatellitiSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('gps');
  const larghezza = Math.min(width, 520);

  const K = Math.cos((((Q.minLat + Q.maxLat) / 2) * Math.PI) / 180);
  const s = larghezza / ((Q.maxLon - Q.minLon) * K);
  const mh = (Q.maxLat - Q.minLat) * s;
  const mx = (lon: number) => (lon - Q.minLon) * K * s;
  const my = (lat: number) => (Q.maxLat - lat) * s;
  const barra = (20 / 111.2) * s;
  /** Pixel per millimetro di spostamento, proporzionati alla larghezza. */
  const pxmm = larghezza / 260;

  const visibili = dati.stazioni.filter((p) => p.lon >= Q.minLon && p.lon <= Q.maxLon && p.lat >= Q.minLat && p.lat <= Q.maxLat);
  const principali = [...dati.stazioni].sort((a, b) => oriz(b) - oriz(a)).slice(0, 8);

  const rh = (larghezza * R.altezza) / R.larghezza;
  const rx = (lon: number) => ((lon - R.minLon) / (R.maxLon - R.minLon)) * larghezza;
  const ry = (lat: number) => ((R.maxLat - lat) / (R.maxLat - R.minLat)) * rh;

  const scritta = { fontSize: 12, fontWeight: 700, fill: 'var(--text)', stroke: 'var(--surface)', strokeWidth: 3, paintOrder: 'stroke' } as const;

  return (
    <Figure
      title={vista === 'gps' ? '24 agosto 2016: di quanto si mossero le stazioni GPS' : '24 agosto 2016: le frange viste dal radar'}
      caption={
        vista === 'gps' ? (
          <>
            <strong>Ogni freccia</strong> parte da una stazione GPS e mostra verso dove il terreno si è spostato, in
            orizzontale, tra i giorni prima e quelli dopo il 24 agosto. Le frecce sono <strong>ingrandite moltissimo</strong>: in realtà sono pochi
            centimetri (vedi la scala). I punti senza freccia si sono mossi meno di mezzo centimetro. La stella è
            l’epicentro della scossa di magnitudo 6,0.
          </>
        ) : (
          <>
            <strong>Due immagini radar</strong> di Sentinel-1, del 21 e del 27 agosto, messe a confronto. Ogni giro completo
            di colori vuol dire circa <strong>2,8 cm in più</strong> di spostamento, lungo la direzione in cui guarda il
            satellite. <strong>Gli anelli</strong> a nord di Accumoli, e la zona fitta e confusa subito a est, sono dove il
            terreno si è mosso di più. Le macchie larghe lontano dagli anelli non bastano a dire che il suolo si è mosso:
            possono venire anche dall’aria e da altri disturbi. La stella è l’epicentro della scossa di magnitudo 6,0.
          </>
        )
      }
      source={
        vista === 'gps'
          ? 'RING Working Group, INGV (2016), CC BY 4.0; coste Natural Earth'
          : 'Marinkovic e Larsen (2016), CC0; contiene dati Copernicus Sentinel modificati (2016)'
      }
      sourceHref={vista === 'gps' ? dati.gpsDoi : dati.radarDoi}
      table={
        <>
          <table>
            <caption>Le otto stazioni che si spostarono di più in orizzontale</caption>
            <thead>
              <tr>
                <th scope="col">Stazione</th>
                <th scope="col">Spostamento</th>
              </tr>
            </thead>
            <tbody>
              {principali.map((p) => (
                <tr key={p.sigla}>
                  <th scope="row">
                    {p.sigla}
                    {NOMI[p.sigla] ? ` (${NOMI[p.sigla].testo})` : ''}
                  </th>
                  <td>{verso(p)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il margine d’errore è di circa 1-2 millimetri in orizzontale e di 3-7 in verticale. Per questo, tranne che ad
            Amatrice, l’alto e il basso di queste stazioni non si distinguono da zero. Dati preparati il {dati.scaricato}:{' '}
            <ExternalLink href={dati.gpsDoi}>spostamenti GPS</ExternalLink>,{' '}
            <ExternalLink href={dati.radarDoi}>immagini radar</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'gps', label: 'Le stazioni GPS' },
          { value: 'radar', label: 'Il radar' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && vista === 'gps' && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={`Mappa dell’Italia centrale con ${visibili.length} stazioni GPS. Il 24 agosto 2016 Amatrice si spostò di ${verso(dati.stazioni.find((p) => p.sigla === 'AMAT')!)}. I numeri sono nella tabella.`}
          >
            {(dati.coste as unknown as [number, number][][]).map((c, k) => (
              <path
                key={k}
                d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('')}
                className="learn-map__coast"
              />
            ))}
            {dati.scosse.slice(0, 1).map((e) => (
              <path key={e.ora} d={stella(mx(e.luogo[1]), my(e.luogo[0]), 8)} fill="var(--chart-fit)" stroke="var(--surface)" />
            ))}
            {visibili.map((p) => {
              const x = mx(p.lon);
              const y = my(p.lat);
              const l = oriz(p) * pxmm;
              const a = Math.atan2(-p.nord, p.est);
              const [x2, y2] = [x + l * Math.cos(a), y + l * Math.sin(a)];
              const punta = `M${x2},${y2}L${x2 - 7 * Math.cos(a - 0.45)},${y2 - 7 * Math.sin(a - 0.45)}L${x2 - 7 * Math.cos(a + 0.45)},${y2 - 7 * Math.sin(a + 0.45)}Z`;
              return (
                <g key={p.sigla}>
                  <circle cx={x} cy={y} r={2.4} fill="var(--text-muted)" />
                  {oriz(p) >= SOGLIA_MM && (
                    <>
                      <line x1={x} y1={y} x2={x2} y2={y2} stroke="var(--chart-1)" strokeWidth={2.4} />
                      <path d={punta} fill="var(--chart-1)" />
                    </>
                  )}
                </g>
              );
            })}
            {visibili
              .filter((p) => NOMI[p.sigla])
              .map((p) => (
                <text key={p.sigla} x={mx(p.lon) + NOMI[p.sigla].dx} y={my(p.lat) + NOMI[p.sigla].dy} textAnchor={NOMI[p.sigla].ancora} {...scritta}>
                  {NOMI[p.sigla].testo}
                </text>
              ))}
            <path d={`M8,${mh - 14}v6h${barra}v-6`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
            <text x={8 + barra / 2} y={mh - 13} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
              20 km
            </text>
            <line x1={8} x2={8 + 20 * pxmm} y1={mh - 40} y2={mh - 40} stroke="var(--chart-1)" strokeWidth={2.4} />
            <text x={8} y={mh - 46} fontSize={11} fontWeight={700} fill="var(--text)">
              freccia = 2 cm
            </text>
          </svg>
        )}
        {width > 0 && vista === 'radar' && (
          <svg
            width={larghezza}
            height={rh}
            role="img"
            aria-label="Immagine radar a colori della zona di Amatrice: anelli concentrici a nord di Accumoli e, subito a est del paese, una zona dove i colori sono così fitti da confondersi. È dove il terreno si è spostato di più."
          >
            <image href={frange} width={larghezza} height={rh} preserveAspectRatio="none" />
            {PAESI.map((p) => (
              <g key={p.nome}>
                <circle cx={rx(p.luogo[1])} cy={ry(p.luogo[0])} r={3} fill="#000" stroke="#fff" />
                <text x={rx(p.luogo[1]) + (p.destra ? 8 : -8)} y={ry(p.luogo[0]) + 4} textAnchor={p.destra ? 'start' : 'end'} fontSize={13} fontWeight={700} fill="#000" stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {p.nome}
                </text>
              </g>
            ))}
            {dati.scosse.slice(0, 1).map((e) => (
              <path key={e.ora} d={stella(rx(e.luogo[1]), ry(e.luogo[0]), 9)} fill="#fff" stroke="#000" />
            ))}
            <path d={`M8,${rh - 14}v6h${(10 / 111.2 / (R.maxLat - R.minLat)) * rh}v-6`} fill="none" stroke="#000" strokeWidth={2} />
            <text x={10} y={rh - 17} fontSize={11} fontWeight={700} fill="#000" stroke="#fff" strokeWidth={3} paintOrder="stroke">
              10 km
            </text>
          </svg>
        )}
      </div>
      {vista === 'gps' && (
        <p className="chart-legend">
          <LegendItem kind="dot" color="var(--text-muted)">
            Stazione GPS
          </LegendItem>
          <LegendItem kind="dot" color="var(--chart-fit)">
            Stella: epicentro
          </LegendItem>
        </p>
      )}
    </Figure>
  );
}
