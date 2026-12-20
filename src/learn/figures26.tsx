/**
 * Figura dell'articolo «1857, la Basilicata e Robert Mallet».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 ed epicentro del catalogo CPTI15 (INGV, CC BY 4.0),
 * preparati da scripts/build-basilicata1857-data.mjs; il centro secondo Mallet è Caggiano (Mallet 1862, citato da
 * Burrato e Valensise 2008); coste di Natural Earth (le stesse della mappa delle faglie). La terza vista è uno schema
 * disegnato a mano, non un dato.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/basilicata1857.json';
import faglieData from '../data/learn/faglie.json';

type Vista = 'effetti' | 'centro' | 'metodo';
type Inquadratura = 'vicino' | 'ampio';
type Punto = [number, number];
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };

const PUNTI = dati.punti as unknown as Osservazione[];
const NOMI_CLASSI = Object.keys(dati.perGrado);
const PER_GRADO = dati.perGrado as Record<string, number>;
const { centro } = dati;
const MALLET = centro.mallet as Punto;
const CATALOGO = centro.catalogo as Punto;

const RIQUADRI: Record<Inquadratura, Riquadro> = {
  vicino: { minLon: 14.9, maxLon: 16.6, minLat: 39.9, maxLat: 41.05 },
  ampio: {
    minLon: Math.min(...PUNTI.map((p) => p[1])) - 0.2,
    maxLon: Math.max(...PUNTI.map((p) => p[1])) + 0.2,
    minLat: Math.min(...PUNTI.map((p) => p[0])) - 0.15,
    maxLat: Math.max(...PUNTI.map((p) => p[0])) + 0.15,
  },
};
const RIQUADRO_CENTRO: Riquadro = { minLon: 15.15, maxLon: 16.25, minLat: 40.15, maxLat: 40.76 };

/** Dalla più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 6 },
  { mix: 78, r: 5 },
  { mix: 55, r: 4 },
  { mix: 34, r: 3.4 },
  { mix: 18, r: 3 },
  { mix: 0, r: 2.8 },
];
const SENZA = STILI.length - 1;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Dove scrivere il nome di ogni località. */
const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  Caggiano: { testo: 'Caggiano', dx: -10, dy: -6, ancora: 'end' },
  Polla: { testo: 'Polla', dx: -9, dy: 12, ancora: 'end' },
  Montemurro: { testo: 'Montemurro', dx: 4, dy: -10, ancora: 'middle' },
  'Grumento Nova': { testo: 'Saponara', dx: -6, dy: 18, ancora: 'end' },
  Potenza: { testo: 'Potenza', dx: 9, dy: 4, ancora: 'start' },
};

/** Schema del metodo: angolo (gradi) in cui sta ogni colonna caduta e di quanto la sua direzione «sbaglia». */
const COLONNE = [
  { a: 205, errore: 0 },
  { a: 320, errore: 0 },
  { a: 25, errore: 0 },
  { a: 95, errore: 0 },
  { a: 150, errore: 17 },
];

export function Basilicata1857Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('effetti');
  const [inquadratura, setInquadratura] = useState<Inquadratura>('vicino');
  const larghezza = Math.min(width, 560);

  const q = vista === 'centro' ? RIQUADRO_CENTRO : RIQUADRI[inquadratura];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');

  const visibili = PUNTI.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));

  const lato = Math.min(width, 420);
  const alto = lato * 0.84;
  const ox = lato / 2;
  const oy = alto / 2;
  const R = lato * 0.33;

  const titolo = {
    effetti: '16 dicembre 1857, luogo per luogo',
    centro: 'Il centro secondo Mallet e secondo il catalogo',
    metodo: 'L’idea di Mallet, in uno schema',
  }[vista];

  const nome = (l: (typeof dati.localita)[number]) => {
    const n = NOMI[l.nome];
    return (
      <text
        key={`t-${l.nome}`}
        x={mx(l.luogo[1]) + n.dx}
        y={my(l.luogo[0]) + n.dy}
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
    );
  };

  return (
    <Figure
      title={titolo}
      caption={
        vista === 'effetti' ? (
          <>
            <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti del 16 dicembre 1857 (
            {dati.osservazioni} in tutto; {visibili.length} stanno in questa inquadratura).{' '}
            <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
            grande, effetti più forti. <strong>I cerchi vuoti</strong> sono luoghi senza un numero: si sa solo che ci furono
            danni, che la scossa fu sentita o che non lo fu. Il grado dice cosa è successo in un luogo, non quanto è grande
            il terremoto. Colori, classi e inquadrature sono nostri; i dati sono quelli dell’INGV.
          </>
        ) : vista === 'centro' ? (
          <>
            <strong>La stella blu</strong> è Caggiano, vicino a cui Mallet pose il punto d’origine. <strong>Il quadrato</strong>{' '}
            è l’epicentro del catalogo CPTI15, calcolato oggi dalla distribuzione dei danni. Tra i due ci sono circa{' '}
            {centro.distanzaKm} km (misura nostra). Non dicono la stessa cosa: il primo vuole essere il punto da cui la
            scossa è partita, il secondo il centro degli effetti. I cerchi pieni sono i luoghi con i gradi più alti.
          </>
        ) : (
          <>
            <strong>Schema semplificato, non dati.</strong> Secondo l’idea di Mallet, un oggetto libero di cadere si dispone
            lungo la direzione da cui è arrivata la spinta. <strong>Prolungando quelle direzioni</strong> (le linee
            tratteggiate) si arriva vicino a un punto: lì sotto, per lui, c’era l’origine. Una linea qui è fuori apposta:
            nella realtà non si incontrano tutte. Oggi si sa che i danni più gravi li fanno le onde S, arrivate dopo, e non
            le prime onde P su cui Mallet contava.
          </>
        )
      }
      source={
        vista === 'metodo'
          ? 'Schema nostro, dall’idea descritta in Mallet (1862) e raccontata da INGVterremoti (2015)'
          : 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; centro di Mallet: Burrato e Valensise (2008); coste Natural Earth'
      }
      sourceHref={vista === 'metodo' ? dati.studio : dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>I luoghi del 16 dicembre 1857 per grado d’intensità</caption>
            <thead>
              <tr>
                <th scope="col">Grado d’intensità</th>
                <th scope="col">Luoghi</th>
              </tr>
            </thead>
            <tbody>
              {NOMI_CLASSI.map((k) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{PER_GRADO[k]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{dati.osservazioni}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Il grado più alto, {dati.massimo}, è dato a: {dati.piuColpiti.join(', ')} (Grumento Nova allora si chiamava
            Saponara). Dal grado 10 in su i luoghi sono {dati.daDieci}. Mallet misurò le direzioni con 177 osservazioni in
            78 luoghi: 32 di quelle linee passavano entro un cerchio di un miglio geografico (circa 1,85 km) di raggio,
            presso Caggiano.
          </p>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. I numeri di Mallet
            sono riportati da{' '}
            <ExternalLink href={dati.studio}>Burrato e Valensise, «Rise and fall of a hypothesized seismic gap»</ExternalLink>
            . Citazione: {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare"
        options={[
          { value: 'effetti', label: 'Gli effetti' },
          { value: 'centro', label: 'Il centro' },
          { value: 'metodo', label: 'Il metodo' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'effetti' && (
        <Segmented<Inquadratura>
          legend="Inquadratura della mappa"
          options={[
            { value: 'vicino', label: 'Area più colpita' },
            { value: 'ampio', label: 'Tutti i luoghi' },
          ]}
          value={inquadratura}
          onChange={setInquadratura}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && vista !== 'metodo' && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={
              vista === 'effetti'
                ? `Mappa del terremoto del 16 dicembre 1857: ${visibili.length} luoghi con il loro grado d’intensità, fino a ${dati.massimo} a Montemurro e Saponara, tra Basilicata e Campania.`
                : `Mappa con due punti: Caggiano, vicino a cui Mallet pose il centro, e più a sud-est l’epicentro del catalogo CPTI15, a circa ${centro.distanzaKm} km.`
            }
          >
            {faglieData.coste.map((c, k) => (
              <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
            ))}
            {ordinati.map(([la, lo, c], k) => {
              const st = STILI[c];
              // Nella vista «centro» restano solo i gradi alti, per non coprire i due punti.
              if (vista === 'centro' && c > 1) return null;
              return (
                <circle
                  key={k}
                  cx={mx(lo).toFixed(1)}
                  cy={my(la).toFixed(1)}
                  r={st.r}
                  fill={c === SENZA ? 'var(--surface)' : colore(st.mix)}
                  stroke={c === SENZA ? 'var(--text)' : 'var(--surface)'}
                  strokeWidth={c === SENZA ? 1 : 0.8}
                  opacity={vista === 'centro' ? 0.6 : 1}
                />
              );
            })}
            {vista === 'centro' && (
              <>
                <line
                  x1={mx(MALLET[1])}
                  y1={my(MALLET[0])}
                  x2={mx(CATALOGO[1])}
                  y2={my(CATALOGO[0])}
                  stroke="var(--text)"
                  strokeWidth={1.6}
                  strokeDasharray="4 4"
                />
                <text
                  x={(mx(MALLET[1]) + mx(CATALOGO[1])) / 2 + 8}
                  y={(my(MALLET[0]) + my(CATALOGO[0])) / 2 - 6}
                  fontSize={12}
                  fill="var(--text)"
                  stroke="var(--surface)"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  circa {centro.distanzaKm} km
                </text>
                <path
                  d="M0,-10 L2.9,-3.1 L10,-3.1 L4.3,1.6 L6.2,8.6 L0,4.4 L-6.2,8.6 L-4.3,1.6 L-10,-3.1 L-2.9,-3.1 Z"
                  transform={`translate(${mx(MALLET[1])},${my(MALLET[0])})`}
                  fill="var(--chart-1)"
                  stroke="var(--surface)"
                  strokeWidth={1.2}
                />
                <rect x={mx(CATALOGO[1]) - 6} y={my(CATALOGO[0]) - 6} width={12} height={12} fill="var(--surface)" stroke="var(--text)" strokeWidth={2.4} />
              </>
            )}
            {(vista === 'centro' || inquadratura === 'vicino') && dati.localita.map(nome)}
          </svg>
        )}
        {width > 0 && vista === 'metodo' && (
          <svg
            width={lato}
            height={alto}
            role="img"
            aria-label="Schema: cinque colonne cadute intorno a un punto. Prolungando la direzione di ognuna, quattro linee si incontrano nello stesso punto e una passa di lato."
          >
            {COLONNE.map(({ a, errore }) => {
              const r = (a * Math.PI) / 180;
              const px = ox + R * Math.cos(r);
              const py = oy + R * Math.sin(r) * 0.95;
              const verso = (Math.atan2(oy - py, ox - px) * 180) / Math.PI + errore;
              const v = (verso * Math.PI) / 180;
              const lungo = Math.hypot(ox - px, oy - py) * 1.3;
              return (
                <g key={a}>
                  <line
                    x1={px}
                    y1={py}
                    x2={px + lungo * Math.cos(v)}
                    y2={py + lungo * Math.sin(v)}
                    stroke="var(--chart-1)"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                  />
                  {/* La colonna caduta: il fusto lungo la direzione, il capitello all'estremità lontana. */}
                  <g transform={`translate(${px},${py}) rotate(${verso})`}>
                    <rect x={-32} y={-5} width={32} height={10} rx={2} fill={colore(55)} stroke="var(--text)" strokeWidth={1} />
                    <rect x={-38} y={-8} width={6} height={16} rx={1} fill={colore(55)} stroke="var(--text)" strokeWidth={1} />
                  </g>
                </g>
              );
            })}
            <circle cx={ox} cy={oy} r={lato * 0.055} fill="none" stroke="var(--text)" strokeWidth={1.8} />
            <circle cx={ox} cy={oy} r={3} fill="var(--text)" />
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'effetti' &&
          NOMI_CLASSI.map((k, i) => (
            <LegendItem key={k} kind="dot" color={i === SENZA ? 'var(--text-muted)' : colore(STILI[i].mix)}>
              {i === SENZA ? 'Senza un grado (cerchio vuoto)' : `Grado ${k}`}
            </LegendItem>
          ))}
        {vista === 'centro' && (
          <>
            <LegendItem kind="dot" color="var(--chart-1)">
              Mallet: Caggiano (stella)
            </LegendItem>
            <LegendItem kind="bar" color="var(--text)">
              Catalogo CPTI15 (quadrato)
            </LegendItem>
            <LegendItem kind="dot" color={colore(100)}>
              Gradi da 9 a 11
            </LegendItem>
          </>
        )}
        {vista === 'metodo' && (
          <>
            <LegendItem kind="bar" color={colore(55)}>
              Colonna caduta
            </LegendItem>
            <LegendItem kind="line" color="var(--chart-1)">
              Direzione prolungata
            </LegendItem>
            <LegendItem kind="dot" color="var(--text)">
              Il punto dove si avvicinano
            </LegendItem>
          </>
        )}
      </p>
    </Figure>
  );
}
