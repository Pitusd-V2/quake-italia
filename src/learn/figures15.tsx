/**
 * Figure dell'articolo «Onde e sismografi».
 * Dati: servizio FDSN delle stazioni dell'INGV, rete IV (src/data/learn/stazioni.json, da scripts/build-stazioni-data.mjs);
 * coste di Natural Earth (le stesse della mappa delle faglie).
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { Figure } from './figures';
import stazioniData from '../data/learn/stazioni.json';
import faglieData from '../data/learn/faglie.json';
import { formatInt } from '../lib/format';

type Tipo = 'larga' | 'breve' | 'acc';
type Stazione = [string, number, number, Tipo];

const TIPI: { id: Tipo; nome: string; colore: string }[] = [
  { id: 'larga', nome: 'Sismometro a larga banda', colore: 'var(--chart-1)' },
  { id: 'breve', nome: 'Sismometro a breve periodo', colore: 'var(--chart-2)' },
  { id: 'acc', nome: 'Solo accelerometro', colore: 'var(--chart-3)' },
];
const COLORE = Object.fromEntries(TIPI.map((t) => [t.id, t.colore])) as Record<Tipo, string>;
const NOME = Object.fromEntries(TIPI.map((t) => [t.id, t.nome.toLowerCase()])) as Record<Tipo, string>;
const date = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const LAT0 = 35.3;
const LAT1 = 47.2;
const LON0 = faglieData.area.minlon;
const LON1 = faglieData.area.maxlon;
const K = Math.cos((42 * Math.PI) / 180); // i gradi di longitudine sono più corti di quelli di latitudine

export function StationMap() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const mw = Math.min(width, 560);
  const s = mw / ((LON1 - LON0) * K);
  const mh = (LAT1 - LAT0) * s;
  const x = (lon: number) => (lon - LON0) * K * s;
  const y = (lat: number) => (LAT1 - lat) * s;
  const stazioni = stazioniData.stazioni as Stazione[];
  // Prima le larga banda, sopra le altre (sono meno e si vedono meglio).
  const ordinate = [...stazioni].sort((a, b) => (a[3] === 'larga' ? 0 : 1) - (b[3] === 'larga' ? 0 : 1));
  const { tipi } = stazioniData;
  return (
    <Figure
      title={`Le stazioni della rete IV dell’INGV: ${formatInt(stazioniData.stazioniSismiche)}`}
      caption={
        <>
          Ogni punto è una stazione attiva della Rete Sismica Nazionale dell’INGV (codice IV) al{' '}
          {date.format(new Date(`${stazioniData.scaricato}T00:00:00Z`))}. Il colore dice lo strumento principale: in blu i
          sismometri a larga banda ({formatInt(tipi.larga)}), che registrano dalle scosse piccole vicine ai grandi terremoti
          lontani; in arancione quelli a breve periodo ({formatInt(tipi.breve)}); in viola le stazioni con solo un
          accelerometro ({formatInt(tipi.acc)}), lo strumento fatto per le scosse forti. {formatInt(stazioniData.conAccelerometro)}{' '}
          stazioni con un sismometro hanno anche un accelerometro. Il tipo l’abbiamo ricavato noi dal codice dei canali di
          registrazione. Alla sorveglianza contribuiscono anche altre reti, regionali e di altri enti, che qui non ci sono.
        </>
      }
      source="INGV, servizio web FDSN delle stazioni (rete IV); elaborazione di Quake Italia"
      sourceHref={stazioniData.richieste[0]}
      table={
        <>
          <p>
            Stazioni attive con strumenti sismici: {formatInt(stazioniData.stazioniSismiche)}. Con sismometro a larga banda:{' '}
            {formatInt(tipi.larga)}; con sismometro a breve periodo: {formatInt(tipi.breve)}; con solo accelerometro:{' '}
            {formatInt(tipi.acc)}. Escluse dalla mappa {formatInt(stazioniData.senzaCanaliSismici)} stazioni della rete senza
            strumenti sismici.
          </p>
          <p>Coste: Natural Earth (pubblico dominio).</p>
        </>
      }
    >
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg width={mw} height={mh} role="img" aria-label="Mappa dell'Italia con le stazioni della Rete Sismica Nazionale: fitte lungo l'Appennino e in Sicilia, rade in Sardegna">
            {faglieData.coste.map((c, k) => (
              <path key={k} d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('')} className="learn-map__coast" />
            ))}
            {ordinate.map(([codice, la, lo, t]) => (
              <circle key={codice} cx={x(lo)} cy={y(la)} r={2.6} fill={COLORE[t]} className="learn-map__dot">
                <title>{`${codice}: ${NOME[t]}`}</title>
              </circle>
            ))}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {TIPI.map((t) => (
          <LegendItem key={t.id} kind="dot" color={t.colore}>
            {t.nome}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}
