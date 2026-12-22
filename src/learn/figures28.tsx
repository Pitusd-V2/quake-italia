/**
 * Figura dell'articolo «1968, il Belice».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 (INGV, CC BY 4.0) per le sei scosse tra il 14 e il
 * 25 gennaio 1968 e posizioni dei paesi prima e dopo, preparati da scripts/build-belice1968-data.mjs; epicentro dal
 * catalogo CPTI15.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/belice1968.json';

type Vista = 'scosse' | 'paesi';
type Grado = { sigla: string; valore: number } | null;

const PAESI = dati.paesi as unknown as { nome: string; gradi: Grado[] }[];
const BREVI: Record<string, string> = { 'Santa Margherita di Belice': 'S. Margherita' };
const PER_GRADO = dati.perGrado as Record<string, number>;
const principale = dati.scosse[dati.principale];

/** Più alto il grado, più intenso il colore; il numero resta leggibile sopra. */
const fondo = (v: number) => `color-mix(in srgb, var(--chart-2) ${v >= 10 ? 72 : Math.max(8, Math.round((v - 5) * 15 + 4))}%, var(--surface))`;
const italiano = (n: number) => String(n).replace('.', ',');

/** La griglia: un paese per riga, una scossa per colonna. */
function Griglia({ larghezza }: { larghezza: number }) {
  const NOME = 108;
  const TESTA = 38;
  const RIGA = 27;
  const col = (larghezza - NOME) / dati.scosse.length;
  const alto = TESTA + PAESI.length * RIGA + 2;
  const cx = (i: number) => NOME + col * (i + 0.5);
  return (
    <svg
      width={larghezza}
      height={alto}
      role="img"
      aria-label={`Gradi d’intensità di ${PAESI.length} paesi nelle sei scosse del gennaio 1968. La più forte fu il 15 gennaio alle ${principale.ora}, fino al grado 10.`}
    >
      <text x={NOME - 6} textAnchor="end" fontSize={11} fill="var(--text-muted)">
        <tspan x={NOME - 6} y={13}>
          gennaio 1968
        </tspan>
        <tspan x={NOME - 6} y={28}>
          ora italiana
        </tspan>
      </text>
      {dati.scosse.map((s, i) => (
        <text key={i} textAnchor="middle" fontSize={11} fill="var(--text)" fontWeight={i === dati.principale ? 800 : 400}>
          <tspan x={cx(i)} y={13}>
            {s.giorno}
          </tspan>
          <tspan x={cx(i)} y={28}>
            {s.ora}
          </tspan>
        </text>
      ))}
      {PAESI.map((p, r) => {
        const y = TESTA + r * RIGA;
        return (
          <g key={p.nome}>
            <text x={NOME - 6} y={y + RIGA / 2 + 4} textAnchor="end" fontSize={12} fill="var(--text)">
              {BREVI[p.nome] ?? p.nome}
            </text>
            {p.gradi.map((g, i) => (
              <g key={i}>
                <rect
                  x={NOME + col * i + 1.5}
                  y={y + 1.5}
                  width={col - 3}
                  height={RIGA - 3}
                  rx={4}
                  fill={g ? fondo(g.valore) : 'none'}
                  stroke={g ? 'none' : 'var(--border)'}
                />
                <text x={cx(i)} y={y + RIGA / 2 + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={g ? 'var(--text)' : 'var(--text-muted)'}>
                  {g ? g.sigla : '·'}
                </text>
              </g>
            ))}
          </g>
        );
      })}
      <rect x={NOME + col * dati.principale} y={TESTA - 1} width={col} height={PAESI.length * RIGA + 2} rx={5} fill="none" stroke="var(--text)" strokeWidth={1.5} />
    </svg>
  );
}

/** Dove erano e dove sono i tre paesi ricostruiti altrove. */
function Mappa({ larghezza }: { larghezza: number }) {
  const q = { minLon: 12.78, maxLon: 13.075, minLat: 37.665, maxLat: 37.83 };
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const alto = (q.maxLat - q.minLat) * s + 2 * PAD;
  const x = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const y = (lat: number) => PAD + (q.maxLat - lat) * s;
  const scala = (5 / 111.2) * s;

  const scritta = (testo: string, px: number, py: number, ancora: 'start' | 'middle' | 'end', forte = true) => (
    <text
      x={px}
      y={py}
      textAnchor={ancora}
      fontSize={forte ? 12 : 11}
      fontWeight={forte ? 700 : 400}
      fill={forte ? 'var(--text)' : 'var(--text-muted)'}
      stroke="var(--surface)"
      strokeWidth={3}
      paintOrder="stroke"
    >
      {testo}
    </text>
  );
  /** Dove scrivere i nomi: paesi spostati (vicino alla posizione indicata) e paesi di riferimento. */
  const NUOVI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end'; su: 'vecchio' | 'nuovo' }> = {
    Gibellina: { testo: 'Gibellina Nuova', dx: 0, dy: -10, ancora: 'middle', su: 'nuovo' },
    Poggioreale: { testo: 'Poggioreale', dx: 0, dy: -10, ancora: 'middle', su: 'vecchio' },
    Salaparuta: { testo: 'Salaparuta', dx: 0, dy: 18, ancora: 'middle', su: 'nuovo' },
  };
  const RIF: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
    Salemi: { testo: 'Salemi', dx: 0, dy: 15, ancora: 'middle' },
    'Santa Ninfa': { testo: 'Santa Ninfa', dx: 0, dy: 15, ancora: 'middle' },
    Partanna: { testo: 'Partanna', dx: 0, dy: 15, ancora: 'middle' },
    Montevago: { testo: 'Montevago', dx: -7, dy: 4, ancora: 'end' },
    'Santa Margherita di Belice': { testo: 'S. Margherita', dx: 0, dy: 16, ancora: 'middle' },
  };

  return (
    <svg
      width={larghezza}
      height={alto}
      role="img"
      aria-label={`Mappa: ${dati.spostati.map((p) => `${p.nome} fu ricostruita a ${italiano(p.km)} chilometri in linea d’aria`).join(', ')}.`}
    >
      {dati.riferimento.map((r) => {
        const n = RIF[r.nome];
        return (
          <g key={r.nome}>
            <circle cx={x(r.luogo[1])} cy={y(r.luogo[0])} r={3} fill="var(--text-muted)" />
            {scritta(n.testo, x(r.luogo[1]) + n.dx, y(r.luogo[0]) + n.dy, n.ancora, false)}
          </g>
        );
      })}
      {dati.spostati.map((p) => {
        const [x1, y1, x2, y2] = [x(p.vecchio[1]), y(p.vecchio[0]), x(p.nuovo[1]), y(p.nuovo[0])];
        const a = Math.atan2(y2 - y1, x2 - x1);
        const punta = [x2 - 7 * Math.cos(a), y2 - 7 * Math.sin(a)];
        const ala = (verso: number) => `${punta[0] - 8 * Math.cos(a + verso * 0.45)},${punta[1] - 8 * Math.sin(a + verso * 0.45)}`;
        return (
          <g key={p.nome}>
            <line x1={x1} y1={y1} x2={punta[0]} y2={punta[1]} stroke="var(--text)" strokeWidth={1.4} />
            <polygon points={`${punta[0]},${punta[1]} ${ala(1)} ${ala(-1)}`} fill="var(--text)" />
            <circle cx={x1} cy={y1} r={5} fill="var(--surface)" stroke="var(--chart-2)" strokeWidth={2.5} />
            <circle cx={x2} cy={y2} r={5.5} fill="var(--chart-1)" />
          </g>
        );
      })}
      <g stroke="var(--text)" strokeWidth={2}>
        <path d={`M${x(dati.epicentro[1]) - 5},${y(dati.epicentro[0]) - 5}l10,10m0,-10l-10,10`} fill="none" />
      </g>
      {scritta('epicentro', x(dati.epicentro[1]) - 8, y(dati.epicentro[0]) + 4, 'end', false)}
      {dati.spostati.map((p) => {
        const n = NUOVI[p.nome];
        const [lat, lon] = p[n.su];
        return <g key={p.nome}>{scritta(n.testo, x(lon) + n.dx, y(lat) + n.dy, n.ancora)}</g>;
      })}
      <path d={`M${PAD + 2},${alto - 14}v6h${scala}v-6`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      {scritta('5 km', PAD + 2 + scala / 2, alto - 13, 'middle', false)}
    </svg>
  );
}

export function Belice1968Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('scosse');
  const larghezza = Math.min(width, 560);

  return (
    <Figure
      title={vista === 'scosse' ? 'Gennaio 1968: non una scossa sola' : 'Tre paesi ricostruiti altrove'}
      caption={
        vista === 'scosse' ? (
          <>
            <strong>Ogni riga</strong> è un paese, <strong>ogni colonna</strong> una scossa, con l’ora italiana. Il numero è
            il grado d’intensità: cosa successe lì, non quanto era grande il terremoto. <strong>Il puntino</strong> vuol dire
            che il database non riporta un valore, non che non successe niente. Con scosse così vicine il grado delle ultime
            può comprendere danni già subiti. Le due scosse del 15 sono stimate con la scala Mercalli-Cancani-Sieberg, le altre
            con la scala MSK-64: si confrontano solo alla buona. Ci sono i paesi arrivati al grado {dati.soglia} o più almeno
            una volta; per la scossa delle {principale.ora} il database ha {principale.luoghi} luoghi.
          </>
        ) : (
          <>
            <strong>Il cerchio vuoto</strong> è il paese prima del terremoto, <strong>il cerchio pieno</strong> quello di oggi.
            In linea d’aria: {dati.spostati.map((p) => `${p.nome} ${italiano(p.km)} km`).join(', ')}; per strada la distanza
            può essere molto maggiore. La croce è l’epicentro della scossa più forte secondo il catalogo CPTI15, con la sua
            incertezza. Anche Montevago fu ricostruita, ma il database le dà una posizione sola: non disegniamo lo spostamento.
          </>
        )
      }
      source={
        vista === 'scosse'
          ? 'DBMI15 v4.0 (Locati e altri, 2022), INGV, licenza CC BY 4.0'
          : 'Posizioni dal DBMI15 v4.0, INGV, licenza CC BY 4.0; epicentro dal CPTI15; distanze calcolate da noi'
      }
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>Le sei scosse (ora italiana)</caption>
            <thead>
              <tr>
                <th scope="col">Gennaio 1968</th>
                <th scope="col">Luoghi</th>
                <th scope="col">Studio e scala</th>
              </tr>
            </thead>
            <tbody>
              {dati.scosse.map((s) => (
                <tr key={`${s.giorno}-${s.ora}`}>
                  <th scope="row">
                    {s.giorno}, ore {s.ora}
                  </th>
                  <td>{s.luoghi}</td>
                  <td>
                    {s.studio}, {s.scala}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            <strong>Paese per paese</strong>, le sei scosse in ordine («—» = nessun valore nel database):{' '}
            {PAESI.map((p) => `${p.nome}: ${p.gradi.map((g) => g?.sigla ?? '—').join(', ')}`).join('; ')}.
          </p>
          <p>
            <strong>La scossa delle {principale.ora}</strong>, luoghi per grado:{' '}
            {Object.entries(PER_GRADO)
              .sort(([a], [b]) => (parseFloat(b) || 0) - (parseFloat(a) || 0))
              .map(([g, n]) => `${g === 'senza un grado' ? g : `grado ${g}`}: ${n}`)
              .join(', ')}
            .
          </p>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione: {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare"
        options={[
          { value: 'scosse', label: 'Le scosse' },
          { value: 'paesi', label: 'I paesi spostati' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (vista === 'scosse' ? <Griglia larghezza={larghezza} /> : <Mappa larghezza={larghezza} />)}
      </div>
      {vista === 'paesi' && (
        <p className="chart-legend">
          <LegendItem kind="dot" color="var(--chart-1)">
            Dove è oggi (cerchio pieno)
          </LegendItem>
          <LegendItem kind="dot" color="var(--chart-2)">
            Dove era nel 1968 (cerchio vuoto)
          </LegendItem>
          <LegendItem kind="dot" color="var(--text-muted)">
            Altri paesi
          </LegendItem>
        </p>
      )}
    </Figure>
  );
}
