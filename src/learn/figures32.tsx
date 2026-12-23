/**
 * Figura dell'articolo «2009, L'Aquila».
 * Dati: scosse di magnitudo 2 o più del 2009 entro 30 km dall'Aquila, dal servizio eventi dell'INGV (CC BY 4.0), e
 * posizioni dei paesi dal DBMI15, preparati da scripts/build-aquila2009-data.mjs.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/aquila2009.json';

type Vista = 'dove' | 'quando';
type Quali = 'tutte' | 'prima';
/** [lat, lon, magnitudo, periodo] */
type Scossa = [number, number, number, number];
type Nome = { dx: number; dy: number; ancora: 'start' | 'middle' | 'end' };

const SCOSSE = dati.scosse as unknown as Scossa[];
const PAESI = dati.paesi as unknown as Record<string, [number, number]>;
const [EPI_LAT, EPI_LON] = dati.principale.luogo;
const SERVIZIO = 'https://webservices.ingv.it/fdsnws/event/1/';

const PERIODI = [
  { nome: 'Prima del 6 aprile', colore: 'var(--text)' },
  { nome: 'Nei 30 giorni dal 6 aprile', colore: 'var(--chart-2)' },
  { nome: 'Dopo, fino a dicembre', colore: 'var(--chart-1)' },
];

const NOMI: Record<string, Nome> = {
  'L’Aquila': { dx: -9, dy: 4, ancora: 'end' },
  Onna: { dx: 4, dy: 15, ancora: 'start' },
  Paganica: { dx: 5, dy: -7, ancora: 'start' },
  Campotosto: { dx: 0, dy: -9, ancora: 'middle' },
  Pizzoli: { dx: -7, dy: 4, ancora: 'end' },
};

const Q = { minLon: 13.15, maxLon: 13.65, minLat: 42.17, maxLat: 42.61 };
const raggio = (m: number) => (m >= 5 ? 6.5 : m >= 4 ? 4.5 : m >= 3 ? 2.8 : 1.5);
const stella = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return `${i ? 'L' : 'M'}${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join('') + 'z';

const numero = (n: number) => n.toLocaleString('it-IT', { useGrouping: true });
const quando = (utc: string) =>
  new Date(`${utc}Z`).toLocaleString('it-IT', { timeZone: 'Europe/Rome', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

function Mappa({ larghezza, quali }: { larghezza: number; quali: Quali }) {
  const K = Math.cos((((Q.minLat + Q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((Q.maxLon - Q.minLon) * K);
  const alto = (Q.maxLat - Q.minLat) * s + 2 * PAD;
  const mx = (lo: number) => PAD + (lo - Q.minLon) * K * s;
  const my = (la: number) => PAD + (Q.maxLat - la) * s;
  const barra = (10 / 111.2) * s;
  const dentro = SCOSSE.filter(([la, lo, , p]) => lo >= Q.minLon && lo <= Q.maxLon && la >= Q.minLat && la <= Q.maxLat && (quali === 'tutte' || p === 0));
  // Prima il mese della scossa principale, poi il dopo: le scosse di prima restano sopra.
  const ordine = [2, 0, 1];
  const ordinate = [...dentro].sort((a, b) => ordine[a[3]] - ordine[b[3]]);

  return (
    <svg
      width={larghezza}
      height={alto}
      role="img"
      aria-label={
        quali === 'prima'
          ? `Mappa dei dintorni dell’Aquila: le ${dati.perPeriodo[0]} scosse di magnitudo 2 o più tra gennaio e il 6 aprile 2009.`
          : `Mappa dei dintorni dell’Aquila: le scosse di magnitudo 2 o più del 2009, distribuite da nord-ovest a sud-est della città, fino alla zona di Campotosto a nord.`
      }
    >
      {ordinate.map(([la, lo, m, p], i) => (
        <circle key={i} cx={mx(lo)} cy={my(la)} r={raggio(m)} fill={PERIODI[p].colore} fillOpacity={m >= 4 ? 0.9 : 0.55} />
      ))}
      {quali === 'tutte' && <path d={stella(mx(EPI_LON), my(EPI_LAT), 11)} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.8} />}
      {Object.entries(NOMI).map(([nome, n]) => {
        const [la, lo] = PAESI[nome];
        return (
          <g key={nome}>
            <rect x={mx(lo) - 3} y={my(la) - 3} width={6} height={6} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4} />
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
              {nome}
            </text>
          </g>
        );
      })}
      <path d={`M${PAD + 2},${alto - 14}v6h${barra}v-6`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      <text x={PAD + 2 + barra / 2} y={alto - 13} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
        10 km
      </text>
    </svg>
  );
}

const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const INIZIO_MESE = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

/** Scosse per settimana lungo il 2009. */
function Barre({ larghezza }: { larghezza: number }) {
  const W = larghezza;
  const sinistra = 36;
  const sopra = 22;
  const base = 190;
  const massimo = 1500;
  const passo = (W - sinistra - 4) / dati.settimane.length;
  const y = (n: number) => base - (n / massimo) * (base - sopra);
  const settimanaPrincipale = 13;

  return (
    <svg
      width={W}
      height={base + 22}
      role="img"
      aria-label={`Scosse di magnitudo 2 o più per settimana nel 2009: poche fino a fine marzo, un picco di ${numero(dati.settimane[settimanaPrincipale])} nella settimana del 6 aprile, poi un calo.`}
    >
      {[0, 500, 1000, 1500].map((n) => (
        <g key={n}>
          <path d={`M${sinistra},${y(n)}H${W}`} stroke="var(--border)" strokeWidth={1} />
          <text x={sinistra - 4} y={y(n) + 4} textAnchor="end" fontSize={11} fill="var(--text-muted)">
            {numero(n)}
          </text>
        </g>
      ))}
      {dati.settimane.map((n, i) =>
        n ? (
          <rect
            key={i}
            x={sinistra + i * passo}
            y={Math.min(y(n), base - 1)}
            width={Math.max(passo - 1, 1)}
            height={Math.max(base - y(n), 1)}
            fill="var(--chart-1)"
          />
        ) : null,
      )}
      <text x={sinistra + (settimanaPrincipale + 1) * passo + 3} y={y(dati.settimane[settimanaPrincipale]) + 10} fontSize={12} fontWeight={700} fill="var(--text)">
        6 aprile
      </text>
      {INIZIO_MESE.map((g, i) => (
        <text key={i} x={sinistra + (g / 7) * passo} y={base + 15} fontSize={11} fill="var(--text-muted)">
          {MESI[i][0].toUpperCase()}
        </text>
      ))}
    </svg>
  );
}

export function Aquila2009Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('dove');
  const [quali, setQuali] = useState<Quali>('tutte');
  const larghezza = Math.min(width, 520);

  return (
    <Figure
      title={vista === 'dove' ? 'Il 2009 intorno all’Aquila, sulla mappa' : 'Il 2009 intorno all’Aquila, nel tempo'}
      caption={
        vista === 'dove' ? (
          <>
            <strong>Ogni punto</strong> è una scossa di magnitudo 2 o più del 2009 entro {dati.raggioKm} km dall’Aquila: in
            tutto {numero(dati.totale)}. Più il punto è grande, più la magnitudo è alta.
            {quali === 'tutte' && (
              <>
                {' '}
                La stella è l’epicentro della scossa del 6 aprile. Il servizio dell’INGV le dà magnitudo momento{' '}
                {String(dati.principale.mag).replace('.', ',')}; il catalogo storico CPTI15 dà 6,3.
              </>
            )}
          </>
        ) : (
          <>
            <strong>Ogni colonna</strong> è una settimana: l’altezza dice quante scosse di magnitudo 2 o più ci furono
            entro {dati.raggioKm} km dall’Aquila. Nelle prime ore dopo una scossa forte molte scosse piccole sfuggono agli
            strumenti: il numero vero è più alto.
          </>
        )
      }
      source="INGV, servizio eventi (FDSN), licenza CC BY 4.0; posizioni dei paesi dal DBMI15"
      sourceHref={SERVIZIO}
      table={
        <>
          <table>
            <caption>Scosse di magnitudo 2 o più per mese, 2009</caption>
            <thead>
              <tr>
                <th scope="col">Mese</th>
                <th scope="col">Scosse</th>
              </tr>
            </thead>
            <tbody>
              {MESI.map((m, i) => (
                <tr key={m}>
                  <th scope="row">{m}</th>
                  <td>{numero(dati.mesi[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <caption>Le scosse di magnitudo 4,5 o più</caption>
            <thead>
              <tr>
                <th scope="col">Quando</th>
                <th scope="col">Magnitudo</th>
              </tr>
            </thead>
            <tbody>
              {dati.forti.map((f) => (
                <tr key={f.quando}>
                  <th scope="row">{quando(f.quando)}</th>
                  <td>
                    {f.tipo} {f.mag.toFixed(1).replace('.', ',')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Ora italiana. Conteggi nostri sui dati scaricati il {dati.scaricato} dal{' '}
            <ExternalLink href={SERVIZIO}>servizio eventi dell’INGV</ExternalLink>. Le magnitudo sono di tipi diversi: ML
            (locale) e Mw (momento).
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa vedere"
        options={[
          { value: 'dove', label: 'Dove' },
          { value: 'quando', label: 'Quando' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'dove' && (
        <Segmented<Quali>
          legend="Quali scosse"
          options={[
            { value: 'tutte', label: 'Tutto il 2009' },
            { value: 'prima', label: 'Prima del 6 aprile' },
          ]}
          value={quali}
          onChange={setQuali}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (vista === 'dove' ? <Mappa larghezza={larghezza} quali={quali} /> : <Barre larghezza={larghezza} />)}
      </div>
      {vista === 'dove' && (
        <p className="chart-legend">
          {PERIODI.slice(0, quali === 'prima' ? 1 : 3).map((p) => (
            <LegendItem key={p.nome} kind="dot" color={p.colore}>
              {p.nome}
            </LegendItem>
          ))}
          {quali === 'tutte' && (
            <span className="chart-legend__item">
              <strong aria-hidden="true">☆</strong> Scossa del 6 aprile
            </span>
          )}
        </p>
      )}
    </Figure>
  );
}
