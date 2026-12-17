/**
 * Figura dell'articolo «Come si ricostruisce un terremoto di 500 anni fa».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 e catalogo CPTI15 v4.0 (INGV, CC BY 4.0), preparati da
 * scripts/build-ricostruzione-data.mjs; coste di Natural Earth (le stesse della mappa delle faglie).
 * Non c'è nessun calcolo nostro sul metodo: epicentro e magnitudo sono quelli del catalogo.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/ricostruzione.json';
import faglieData from '../data/learn/faglie.json';

type Vista = 'caso' | 'grafico';
type Inquadratura = 'ampio' | 'vicino';
type Punto = [number, number];
/** [latitudine, longitudine, grado numerico] */
type Osservazione = [number, number, number];
/** [anno, osservazioni, magnitudo momento, incertezza, area epicentrale, identificativo] */
type Terremoto = [number, number, number, number, string, string];

const OSSERVAZIONI = dati.punti as unknown as Osservazione[];
const TERREMOTI = dati.grafico as unknown as Terremoto[];
const { caso, fasce } = dati;
const dec = (v: number, cifre = 2) => v.toFixed(cifre).replace('.', ',');

/** Quattro classi di grado: colore e grandezza insieme, così si leggono anche senza distinguere i colori. */
const CLASSI = [
  { nome: 'meno di 5', da: 0, mix: 14, r: 3 },
  { nome: 'da 5 a 6,5', da: 5, mix: 40, r: 4 },
  { nome: 'da 7 a 8,5', da: 7, mix: 70, r: 5.2 },
  { nome: '9 o 10', da: 9, mix: 100, r: 6.4 },
];
const classe = (grado: number) => [...CLASSI].reverse().find((c) => grado >= c.da) ?? CLASSI[0];
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Terremoti scelti per essere indicati sul grafico: pochi documenti, tanti documenti, e il caso della mappa. */
const INDICATI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  '14611127_2105_000': { testo: 'Aquilano 1461', dx: 0, dy: -12, ancora: 'start' },
  '14561205_0000_000': { testo: 'Appennino 1456', dx: 0, dy: 22, ancora: 'middle' },
  [caso.id]: { testo: 'Asolano 1695', dx: -4, dy: -14, ancora: 'end' },
};

export function RicostruzioneSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('caso');
  const [inquadratura, setInquadratura] = useState<Inquadratura>('ampio');
  const larghezza = Math.min(width, 560);

  /* ---------- Mappa ---------- */
  const q = dati.riquadro[inquadratura];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');
  const visibili = OSSERVAZIONI.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima i gradi bassi, poi quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => a[2] - b[2]);

  /* ---------- Grafico ---------- */
  const H = 300;
  const M = { top: 22, right: 14, bottom: 46, left: 52 };
  const yMax = Math.ceil(Math.max(...TERREMOTI.map((e) => e[3])) * 10) / 10;
  const xMin = Math.log10(1);
  const xMax = Math.log10(2000);
  const gx = (n: number) => M.left + ((Math.log10(n) - xMin) / (xMax - xMin)) * (larghezza - M.left - M.right);
  const gy = (er: number) => H - M.bottom - (er / yMax) * (H - M.top - M.bottom);
  const xTicks = [1, 10, 100, 1000];
  const yTicks = Array.from({ length: Math.round(yMax * 10) }, (_, i) => (i + 1) / 10);

  const dataCaso = `${caso.giorno} febbraio ${caso.anno}`;

  return (
    <Figure
      title={vista === 'caso' ? 'Un terremoto del 1695, punto per punto' : 'Quanti documenti servono per stimare la magnitudo'}
      caption={
        vista === 'caso' ? (
          <>
            <strong>Ogni cerchio</strong> è un luogo a cui gli studi hanno dato un grado d’intensità per il terremoto del{' '}
            {dataCaso} nell’Asolano ({caso.osservazioni} osservazioni nel database DBMI15; {visibili.length} stanno in questa
            inquadratura). Un solo documento può riguardare molte località. <strong>Il colore e la grandezza</strong> dicono
            il grado, su una scala di 12 gradi: più scuro e più grande, effetti più forti (i gradi più bassi sono scosse
            sentite, non danni). Dove il database scrive solo «danno» o «sentito», il luogo è messo nella classe che gli
            corrisponde per ordine. <strong>Il simbolo blu</strong> è l’epicentro del catalogo CPTI15: il centro dei luoghi
            più colpiti, calcolato dal catalogo; qui non lo rifacciamo. Il grado dice cosa è successo in un luogo, non quanto
            è grande il terremoto: la magnitudo (Mw {dec(caso.mw, 1)}) è un’altra cosa. Colori e inquadrature sono nostri; i
            dati sono quelli dell’INGV.
          </>
        ) : (
          <>
            <strong>Ogni punto</strong> è un terremoto di magnitudo momento {dec(dati.mwMin, 1)} o più, prima del{' '}
            {dati.annoMax}, la cui magnitudo il catalogo ricava dagli effetti ({TERREMOTI.length} terremoti). In orizzontale
            c’è quante osservazioni esistono (scala che cresce di dieci in dieci), in verticale l’incertezza che il
            catalogo dichiara sulla magnitudo. <strong>Le linee</strong> sono la mediana di ogni fascia: un raggruppamento
            nostro, non un risultato dell’INGV. Con meno osservazioni il catalogo dichiara una magnitudo più incerta. Attenzione:
            lo 0,46 non è calcolato terremoto per terremoto, è un valore fisso del metodo quando i dati sono pochi, e 0,1 è
            il valore più basso che il catalogo dichiara. Sono incertezze dichiarate, non errori misurati.
          </>
        )
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>Il terremoto dell’Asolano del {dataCaso}: i luoghi per grado d’intensità</caption>
            <thead>
              <tr>
                <th scope="col">Grado d’intensità</th>
                <th scope="col">Luoghi</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(dati.perGrado).map(([k, v]) => (
                <tr key={k}>
                  <td>{k === 'senza coordinate' ? 'Senza coordinate nel database' : `Grado ${k}`}</td>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            I luoghi di grado più alto (9-10 o 10): {dati.piuColpiti.map((p) => `${p.nome} (${p.grado})`).join(', ')}. Il
            catalogo CPTI15 dà come epicentro {dec(caso.epicentro.lat, 3)} N, {dec(caso.epicentro.lon, 3)} E, grado massimo{' '}
            {caso.imax}, Mw {dec(caso.mw, 1)} ± {dec(caso.erroreMw, 1)} (magnitudo ricavata dagli effetti).
          </p>
          <table>
            <caption>Osservazioni e incertezza sulla magnitudo, terremoti dal 1000 al 1899</caption>
            <thead>
              <tr>
                <th scope="col">Osservazioni</th>
                <th scope="col">Terremoti</th>
                <th scope="col">Incertezza mediana sulla magnitudo</th>
              </tr>
            </thead>
            <tbody>
              {fasce.map((f) => (
                <tr key={f.nome}>
                  <td>{f.nome}</td>
                  <td>{f.terremoti}</td>
                  <td>± {dec(f.erroreMediano)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il grafico comprende i terremoti di Mw {dec(dati.mwMin, 1)} o più con magnitudo ricavata dagli effetti. Dati
            scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>,{' '}
            <ExternalLink href={dati.cptiDoi}>CPTI15</ExternalLink>. Citazione: {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare"
        options={[
          { value: 'caso', label: 'Un caso: Asolano 1695' },
          { value: 'grafico', label: 'Quanti documenti servono' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'caso' && (
        <Segmented<Inquadratura>
          legend="Inquadratura della mappa"
          options={[
            { value: 'ampio', label: 'Tutta l’area' },
            { value: 'vicino', label: 'Da vicino' },
          ]}
          value={inquadratura}
          onChange={setInquadratura}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && vista === 'caso' && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={`Mappa del terremoto dell’Asolano del ${dataCaso}: ${visibili.length} luoghi con il loro grado d’intensità, da scossa appena sentita a grado 10, e l’epicentro del catalogo. I danni più gravi sono in un’area lunga circa 20 chilometri, attorno all’epicentro.`}
          >
            {faglieData.coste.map((c, k) => (
              <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
            ))}
            {ordinati.map(([la, lo, g], k) => {
              const c = classe(g);
              return <circle key={k} cx={mx(lo).toFixed(1)} cy={my(la).toFixed(1)} r={c.r} fill={colore(c.mix)} stroke="var(--surface)" strokeWidth={0.8} />;
            })}
            <g transform={`translate(${mx(caso.epicentro.lon).toFixed(1)},${my(caso.epicentro.lat).toFixed(1)})`}>
              <path d="M-9,0H9M0,-9V9" stroke="var(--surface)" strokeWidth={5} strokeLinecap="round" />
              <path d="M-9,0H9M0,-9V9" stroke="var(--chart-1)" strokeWidth={2.6} strokeLinecap="round" />
            </g>
          </svg>
        )}
        {width > 0 && vista === 'grafico' && (
          <svg
            width={larghezza}
            height={H}
            role="img"
            aria-label={`Grafico: per ${TERREMOTI.length} terremoti prima del 1900, il numero di osservazioni e l’incertezza sulla magnitudo. Con meno di 10 osservazioni l’incertezza mediana è ±${dec(fasce[0].erroreMediano)}; con 100 o più, ±${dec(fasce[fasce.length - 1].erroreMediano)}.`}
          >
            {yTicks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={larghezza - M.right} y1={gy(t)} y2={gy(t)} stroke="var(--chart-grid)" />
                <text x={M.left - 6} y={gy(t)} dy="0.35em" textAnchor="end" fontSize={11} fill="var(--chart-axis)">
                  {`± ${dec(t, 1)}`}
                </text>
              </g>
            ))}
            {xTicks.map((t) => (
              <g key={t}>
                <line x1={gx(t)} x2={gx(t)} y1={M.top} y2={H - M.bottom} stroke="var(--chart-grid)" />
                <text x={gx(t)} y={H - M.bottom + 16} textAnchor="middle" fontSize={11} fill="var(--chart-axis)">
                  {t}
                </text>
              </g>
            ))}
            <text x={(M.left + larghezza - M.right) / 2} y={H - 6} textAnchor="middle" fontSize={12} fill="var(--chart-axis)">
              Osservazioni per ogni terremoto
            </text>
            <text transform={`translate(11,${(M.top + H - M.bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize={12} fill="var(--chart-axis)">
              Incertezza sulla magnitudo
            </text>
            {fasce.map((f, k) => {
              const da = [1, 10, 30, 100][k];
              const a = [9, 29, 99, 2000][k];
              return (
                <line key={f.nome} x1={gx(da)} x2={gx(a + 1)} y1={gy(f.erroreMediano)} y2={gy(f.erroreMediano)} stroke="var(--chart-fit)" strokeWidth={2.4} strokeLinecap="round" />
              );
            })}
            {TERREMOTI.filter((e) => !INDICATI[e[5]]).map((e) => (
              <circle key={e[5]} cx={gx(e[1])} cy={gy(e[3])} r={3.4} fill="var(--chart-2)" fillOpacity={0.5} stroke="var(--chart-2)" strokeWidth={0.8} />
            ))}
            {TERREMOTI.filter((e) => INDICATI[e[5]]).map((e) => {
              const i = INDICATI[e[5]];
              return (
                <g key={e[5]}>
                  <circle cx={gx(e[1])} cy={gy(e[3])} r={5.2} fill="var(--chart-2)" stroke="var(--surface)" strokeWidth={1.5} />
                  <text x={gx(e[1]) + i.dx} y={gy(e[3]) + i.dy} textAnchor={i.ancora} fontSize={11.5} fontWeight={700} fill="var(--text)" stroke="var(--surface)" strokeWidth={3} paintOrder="stroke">
                    {i.testo}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'caso' ? (
          <>
            {CLASSI.map((c) => (
              <LegendItem key={c.nome} kind="dot" color={colore(c.mix)}>
                Grado {c.nome}
              </LegendItem>
            ))}
            <LegendItem kind="bar" color="var(--chart-1)">
              Epicentro (catalogo CPTI15)
            </LegendItem>
          </>
        ) : (
          <>
            <LegendItem kind="dot" color="var(--chart-2)">
              Un terremoto
            </LegendItem>
            <LegendItem kind="line" color="var(--chart-fit)">
              Mediana della fascia
            </LegendItem>
          </>
        )}
      </p>
    </Figure>
  );
}
