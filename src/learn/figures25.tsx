/**
 * Figura dell'articolo «1693, il Val di Noto».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 (INGV, CC BY 4.0), preparati da
 * scripts/build-valdinoto-data.mjs; elenco delle otto città dal sito UNESCO n. 1024rev; coste di Natural Earth
 * (le stesse della mappa delle faglie). Nessun calcolo nostro: si scelgono e si contano le osservazioni.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/valdinoto.json';
import faglieData from '../data/learn/faglie.json';

type Vista = 'gennaio11' | 'gennaio9' | 'citta';
type Inquadratura = 'ampio' | 'vicino';
type Punto = [number, number];
/** [latitudine, longitudine, grado numerico] */
type Osservazione = [number, number, number];
type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };

const PUNTI_11 = dati.gennaio11.punti as unknown as Osservazione[];
const PUNTI_9 = dati.gennaio9.punti as unknown as Osservazione[];
const { citta } = dati;

/** Stesse inquadrature per le due scosse, così il confronto è alla pari. */
const RIQUADRI: Record<Inquadratura, Riquadro> = {
  ampio: {
    minLon: Math.min(...PUNTI_11.map((p) => p[1])) - 0.15,
    maxLon: Math.max(...PUNTI_11.map((p) => p[1])) + 0.15,
    minLat: Math.min(...PUNTI_11.map((p) => p[0])) - 0.1,
    maxLat: Math.max(...PUNTI_11.map((p) => p[0])) + 0.1,
  },
  vicino: { minLon: 14.2, maxLon: 15.5, minLat: 36.65, maxLat: 37.65 },
};
const RIQUADRO_CITTA: Riquadro = { minLon: 14.35, maxLon: 15.4, minLat: 36.68, maxLat: 37.6 };

/** Quattro classi di grado: colore e grandezza insieme, così si leggono anche senza distinguere i colori. */
const CLASSI = [
  { nome: 'da 4-5 a 6-7', da: 0, mix: 18, r: 3 },
  { nome: 'da 7 a 8-9', da: 7, mix: 45, r: 4 },
  { nome: '9 o 9-10', da: 9, mix: 72, r: 5.2 },
  { nome: '10 o più', da: 10, mix: 100, r: 6 },
];
const classe = (grado: number) => [...CLASSI].reverse().find((c) => grado >= c.da) ?? CLASSI[0];
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Dove scrivere il nome di ogni città, rispetto al punto di oggi. */
const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  Avola: { testo: 'Avola', dx: 9, dy: 2, ancora: 'start' },
  Caltagirone: { testo: 'Caltagirone', dx: 0, dy: 19, ancora: 'middle' },
  Catania: { testo: 'Catania', dx: -9, dy: 4, ancora: 'end' },
  Grammichele: { testo: 'Grammichele', dx: 0, dy: -17, ancora: 'middle' },
  'Militello in Val di Catania': { testo: 'Militello', dx: 9, dy: 0, ancora: 'start' },
  Modica: { testo: 'Modica', dx: 9, dy: 8, ancora: 'start' },
  Noto: { testo: 'Noto', dx: 0, dy: 19, ancora: 'middle' },
  'Palazzolo Acreide': { testo: 'Palazzolo', dx: 9, dy: 4, ancora: 'start' },
  Ragusa: { testo: 'Ragusa', dx: 9, dy: 0, ancora: 'start' },
  Scicli: { testo: 'Scicli', dx: 9, dy: 10, ancora: 'start' },
};

const luogo = (c: (typeof citta)[number]) => (c.luogoOggi ?? c.luogo1693) as Punto;

export function ValDiNotoSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('gennaio11');
  const [inquadratura, setInquadratura] = useState<Inquadratura>('ampio');
  const larghezza = Math.min(width, 560);

  const q = vista === 'citta' ? RIQUADRO_CITTA : RIQUADRI[inquadratura];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');

  const scossa = vista === 'gennaio9' ? dati.gennaio9 : dati.gennaio11;
  const punti = vista === 'gennaio9' ? PUNTI_9 : PUNTI_11;
  const visibili = punti.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima i gradi bassi, poi quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => a[2] - b[2]);

  const delGiorno = scossa.giorno === 11 ? 'dell’11' : 'del 9';
  const titolo = {
    gennaio11: '11 gennaio 1693, luogo per luogo',
    gennaio9: '9 gennaio 1693: la prima scossa',
    citta: 'Dove furono ricostruite le città',
  }[vista];

  return (
    <Figure
      title={titolo}
      caption={
        vista === 'citta' ? (
          <>
            <strong>I punti blu</strong> sono le otto città che l’UNESCO riconosce per il tardo barocco del Val di Noto.{' '}
            <strong>Un cerchio vuoto</strong> con una linea tratteggiata segna il posto di prima di una città rifondata
            altrove: Noto, Avola e Occhiolà, rinata come Grammichele. Le altre città furono ricostruite dov’erano o accanto.
            La mappa non mostra tutti i centri colpiti né tutti quelli spostati. Le posizioni sono quelle delle località del
            database DBMI15.
          </>
        ) : (
          <>
            <strong>Ogni cerchio</strong> è un luogo a cui gli studi hanno dato un grado d’intensità per la scossa {delGiorno}{' '}
            gennaio 1693 ({scossa.osservazioni} luoghi nel database DBMI15; {visibili.length} stanno in questa
            inquadratura). <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg, di
            12 gradi: più scuro e più grande, effetti più forti. Il grado dice cosa è successo in un luogo, non quanto è
            grande il terremoto.{' '}
            {vista === 'gennaio11' ? (
              <>
                <strong>Attenzione:</strong> molti edifici erano già stati danneggiati due giorni prima, quindi questi gradi
                raccontano anche l’effetto sommato delle due scosse.
              </>
            ) : (
              <>I luoghi noti per questa scossa sono molti meno: un luogo senza cerchio non vuol dire un luogo senza danni.</>
            )}{' '}
            Colori e inquadrature sono nostri; i dati sono quelli dell’INGV.
          </>
        )
      }
      source="DBMI15 v4.0 (Locati e altri, 2022), INGV, licenza CC BY 4.0; elenco delle città: UNESCO; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>I luoghi per grado d’intensità, nelle due scosse del 1693</caption>
            <thead>
              <tr>
                <th scope="col">Grado d’intensità</th>
                <th scope="col">9 gennaio</th>
                <th scope="col">11 gennaio</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(dati.gennaio11.perGrado).map(([k, v]) => (
                <tr key={k}>
                  <td>Grado {k}</td>
                  <td>{(dati.gennaio9.perGrado as Record<string, number>)[k]}</td>
                  <td>{v}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{dati.gennaio9.osservazioni}</td>
                <td>{dati.gennaio11.osservazioni}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Il grado più alto dell’11 gennaio, {dati.gennaio11.massimo}, è dato a: {dati.gennaio11.piuColpiti.join(', ')}. Il 9
            gennaio il massimo è {dati.gennaio9.massimo}: {dati.gennaio9.piuColpiti.join(', ')}.
          </p>
          <table>
            <caption>Le città ricostruite e il loro grado nelle due scosse</caption>
            <thead>
              <tr>
                <th scope="col">Città</th>
                <th scope="col">9 gennaio</th>
                <th scope="col">11 gennaio</th>
                <th scope="col">Ricostruzione</th>
              </tr>
            </thead>
            <tbody>
              {citta.map((c) => (
                <tr key={c.nome}>
                  <th scope="row">{c.nome}</th>
                  <td>{c.grado9 ?? 'non noto'}</td>
                  <td>{c.grado11}</td>
                  <td>
                    {c.luogoOggi ? 'in un altro posto' : 'dov’era o accanto'}
                    {c.unesco ? ' (UNESCO)' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Elenco delle città:{' '}
            <ExternalLink href={dati.unesco}>UNESCO, Late Baroque Towns of the Val di Noto</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare"
        options={[
          { value: 'gennaio11', label: '11 gennaio' },
          { value: 'gennaio9', label: '9 gennaio' },
          { value: 'citta', label: 'Le città' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista !== 'citta' && (
        <Segmented<Inquadratura>
          legend="Inquadratura della mappa"
          options={[
            { value: 'ampio', label: 'Tutta l’area' },
            { value: 'vicino', label: 'Sicilia sud-orientale' },
          ]}
          value={inquadratura}
          onChange={setInquadratura}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={
              vista === 'citta'
                ? 'Mappa delle città ricostruite dopo il 1693: Catania, Caltagirone, Militello, Palazzolo, Ragusa, Modica, Scicli e Noto, riconosciute dall’UNESCO, e tre città rifondate in un altro posto: Noto, Avola e Grammichele.'
                : `Mappa della scossa ${delGiorno} gennaio 1693: ${visibili.length} luoghi con il loro grado d’intensità, fino a ${scossa.massimo}. I gradi più alti sono nella Sicilia sud-orientale.`
            }
          >
            {faglieData.coste.map((c, k) => (
              <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
            ))}
            {vista !== 'citta' &&
              ordinati.map(([la, lo, g], k) => {
                const c = classe(g);
                return <circle key={k} cx={mx(lo).toFixed(1)} cy={my(la).toFixed(1)} r={c.r} fill={colore(c.mix)} stroke="var(--surface)" strokeWidth={0.8} />;
              })}
            {vista === 'citta' &&
              citta.map((c) => {
                const [la, lo] = luogo(c);
                const n = NOMI[c.nome];
                return (
                  <g key={c.nome}>
                    {c.luogoOggi && (
                      <>
                        <line
                          x1={mx(c.luogo1693[1])}
                          y1={my(c.luogo1693[0])}
                          x2={mx(lo)}
                          y2={my(la)}
                          stroke="var(--text)"
                          strokeWidth={1.6}
                          strokeDasharray="3 3"
                        />
                        <circle cx={mx(c.luogo1693[1])} cy={my(c.luogo1693[0])} r={4.6} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />
                      </>
                    )}
                    <circle cx={mx(lo)} cy={my(la)} r={5.6} fill={c.unesco ? 'var(--chart-1)' : 'var(--chart-2)'} stroke="var(--surface)" strokeWidth={1.4} />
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
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'citta' ? (
          <>
            <LegendItem kind="dot" color="var(--chart-1)">
              Città UNESCO
            </LegendItem>
            <LegendItem kind="dot" color="var(--chart-2)">
              Altra città spostata
            </LegendItem>
            <LegendItem kind="line" color="var(--text)">
              Dal posto di prima (cerchio vuoto) a quello di oggi
            </LegendItem>
          </>
        ) : (
          CLASSI.map((c) => (
            <LegendItem key={c.nome} kind="dot" color={colore(c.mix)}>
              Grado {c.nome}
            </LegendItem>
          ))
        )}
      </p>
    </Figure>
  );
}
