/**
 * La mappa «un cerchio per luogo, colore e grandezza dicono il grado», con la sua legenda e le sue tabelle, per le
 * figure che confrontano più scosse sulla stessa inquadratura. I dati li prepara scripts/lib/dbmi-mappa.mjs.
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { formatInt } from '../lib/format';

/** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
export type Osservazione = [number, number, number];
export type EventoMappa = {
  chiave: string;
  osservazioni: number;
  senzaCoordinate: number;
  perGrado: Record<string, number>;
  punti: Osservazione[];
  paesi: { nome: string; grado: string }[];
};
export type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };
export type Etichetta = { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' };
export type Luogo = { nome: string; luogo: number[] };

/** Dalla più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 5.6 },
  { mix: 80, r: 4.8 },
  { mix: 62, r: 4 },
  { mix: 46, r: 3.5 },
  { mix: 30, r: 3 },
  { mix: 12, r: 2.6 },
  { mix: 0, r: 2.6 },
];
const SENZA = STILI.length - 1;
/** Dalla quinta classe in giù i colori sono chiari: serve un bordo per vederli. */
const CHIARE = 4;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;
const PAD = 6;

export const dentroRiquadro = (punti: Osservazione[], q: Riquadro) =>
  punti.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);

export function MappaGradi({
  evento,
  coste,
  riquadro: q,
  luoghi,
  etichette,
  epicentro,
  kmBarra,
  raggio = 1,
  ariaLabel,
}: {
  evento: EventoMappa;
  coste: number[][][];
  riquadro: Riquadro;
  luoghi: Luogo[];
  /** Dove scrivere il nome di ogni luogo; chi non c'è non viene nominato. */
  etichette: Record<string, Etichetta>;
  /** [latitudine, longitudine] */
  epicentro?: number[] | null;
  kmBarra: number;
  /** Ingrandisce o rimpicciolisce i cerchi. */
  raggio?: number;
  ariaLabel: string;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const larghezza = Math.min(width, 560);
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: number[][]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');
  const barra = (kmBarra / 111.2) * s;

  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...dentroRiquadro(evento.punti, q)].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));

  return (
    <div ref={ref} className="learn-chart learn-map">
      {width > 0 && (
        <svg width={larghezza} height={mh} role="img" aria-label={ariaLabel} overflow="hidden">
          {coste.map((c, k) => (
            <path key={k} d={linea(c)} className="learn-map__coast" />
          ))}
          {ordinati.map(([la, lo, c], k) => (
            <circle
              key={k}
              cx={mx(lo).toFixed(1)}
              cy={my(la).toFixed(1)}
              r={STILI[c].r * raggio}
              fill={c === SENZA ? 'var(--surface)' : colore(STILI[c].mix)}
              stroke={c === SENZA ? 'var(--text)' : c >= CHIARE ? 'var(--text-muted)' : 'var(--surface)'}
              strokeWidth={c === SENZA ? 1 : 0.7}
            />
          ))}
          {epicentro && (
            <path
              d={`M${mx(epicentro[1]) - 7},${my(epicentro[0]) - 7}l14,14m0,-14l-14,14`}
              stroke="var(--text)"
              strokeWidth={2.6}
              fill="none"
            />
          )}
          {luoghi.map((p) => {
            const n = etichette[p.nome];
            if (!n) return null;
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
  );
}

export function LegendaGradi({ classi, epicentro }: { classi: string[]; epicentro: boolean }) {
  return (
    <p className="chart-legend">
      {classi.map((k, i) =>
        // I gradi chiari e il cerchio vuoto hanno un bordo, come sulla mappa: senza non si vedrebbero.
        i >= CHIARE ? (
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
      {epicentro && (
        <span className="chart-legend__item">
          <strong aria-hidden="true">✕</strong> Epicentro
        </span>
      )}
    </p>
  );
}

/** Quanti luoghi per grado, e il grado di alcuni paesi, una colonna per scossa. */
export function TabelleGradi({
  classi,
  eventi,
  intestazioni,
  luoghi,
}: {
  classi: string[];
  eventi: EventoMappa[];
  intestazioni: string[];
  luoghi: Luogo[];
}) {
  const testa = (primo: string) => (
    <thead>
      <tr>
        <th scope="col">{primo}</th>
        {intestazioni.map((t) => (
          <th key={t} scope="col">
            {t}
          </th>
        ))}
      </tr>
    </thead>
  );
  return (
    <>
      <table>
        <caption>Quanti luoghi per grado d’intensità</caption>
        {testa('Grado')}
        <tbody>
          {classi.map((k) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              {eventi.map((e) => (
                <td key={e.chiave}>{e.perGrado[k]}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Totale</th>
            {eventi.map((e) => (
              <td key={e.chiave}>{formatInt(e.osservazioni)}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <table>
        <caption>Il grado in alcuni luoghi (un trattino: il database non lo registra per quella scossa)</caption>
        {testa('Luogo')}
        <tbody>
          {luoghi.map((l) => (
            <tr key={l.nome}>
              <th scope="row">{l.nome.replace("'", '’')}</th>
              {eventi.map((e) => (
                <td key={e.chiave}>{e.paesi.find((p) => p.nome === l.nome)?.grado ?? '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
