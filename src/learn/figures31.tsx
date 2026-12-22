/**
 * Figura dell'articolo «2002, Molise».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per il 31 ottobre 2002 ed epicentro dal
 * servizio eventi dell'INGV (CC BY 4.0), preparati da scripts/build-molise2002-data.mjs; coste di Natural Earth.
 * Lo schema del paese è disegnato da noi sui risultati di Puglia e altri (2007) e di Goretti (2006): non è in scala
 * e non riporta misure nostre.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/molise2002.json';

type Vista = 'mappa' | 'paese';
type Inquadratura = 'vicino' | 'ampio';
type Punto = [number, number];
type Luogo = { nome: string; luogo: Punto; grado: string; classe: number; daPaese: number; daEpicentro: number };
type Nome = { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' };

const LUOGHI = dati.luoghi as unknown as Luogo[];
const EPI = dati.epicentro as unknown as Punto;

/** Dalla più alta alla più bassa; colore e grandezza insieme. */
const STILI = [
  { mix: 100, r: 9 },
  { mix: 68, r: 7 },
  { mix: 44, r: 6 },
  { mix: 24, r: 5 },
  { mix: 10, r: 4 },
];
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Nella vista vicina ogni nome porta il grado; nella vista larga solo il nome, per orientarsi. */
const NOMI: Record<Inquadratura, Record<string, Nome>> = {
  vicino: {
    'San Giuliano di Puglia': { testo: 'San Giuliano', dx: 12, dy: 4, ancora: 'start' },
    Bonefro: { testo: 'Bonefro', dx: -4, dy: -12, ancora: 'middle' },
    'Santa Croce di Magliano': { testo: 'S. Croce', dx: 0, dy: -12, ancora: 'middle' },
    Colletorto: { testo: 'Colletorto', dx: 11, dy: 4, ancora: 'start' },
    Montelongo: { testo: 'Montelongo', dx: 0, dy: -11, ancora: 'middle' },
  },
  ampio: {
    'San Giuliano di Puglia': { testo: 'San Giuliano', dx: 9, dy: 4, ancora: 'start' },
    Campobasso: { testo: 'Campobasso', dx: 0, dy: 16, ancora: 'middle' },
    Larino: { testo: 'Larino', dx: 0, dy: -9, ancora: 'middle' },
    Termoli: { testo: 'Termoli', dx: -8, dy: 4, ancora: 'end' },
  },
};

const lat = LUOGHI.map((p) => p.luogo[0]);
const lon = LUOGHI.map((p) => p.luogo[1]);
const RIQUADRI: Record<Inquadratura, { minLon: number; maxLon: number; minLat: number; maxLat: number }> = {
  vicino: { minLon: 14.87, maxLon: 15.06, minLat: 41.635, maxLat: 41.755 },
  ampio: { minLon: Math.min(...lon) - 0.05, maxLon: Math.max(...lon) + 0.05, minLat: Math.min(...lat) - 0.04, maxLat: Math.max(...lat) + 0.04 },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });

function Mappa({ larghezza, inquadratura }: { larghezza: number; inquadratura: Inquadratura }) {
  const q = RIQUADRI[inquadratura];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const alto = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lo: number) => PAD + (lo - q.minLon) * K * s;
  const my = (la: number) => PAD + (q.maxLat - la) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');
  const kmBarra = inquadratura === 'vicino' ? 2 : 10;
  const barra = (kmBarra / 111.2) * s;
  const visibili = LUOGHI.filter(({ luogo: [la, lo] }) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima i gradi bassi, poi quelli alti: i più forti restano sopra.
  const ordinati = [...visibili].sort((a, b) => b.classe - a.classe);
  const scala = inquadratura === 'vicino' ? 1 : 0.65;

  return (
    <svg
      width={larghezza}
      height={alto}
      role="img"
      aria-label={`Mappa del basso Molise: ${visibili.length} luoghi con il loro grado d’intensità per la scossa del 31 ottobre 2002. San Giuliano di Puglia ha il grado 8-9, gli altri al massimo ${dati.massimoAltri}.`}
    >
      {(dati.coste as unknown as Punto[][]).map((c, k) => (
        <path key={k} d={linea(c)} className="learn-map__coast" />
      ))}
      {ordinati.map((p) => (
        <circle
          key={p.nome}
          cx={mx(p.luogo[1])}
          cy={my(p.luogo[0])}
          r={STILI[p.classe].r * scala}
          fill={colore(STILI[p.classe].mix)}
          stroke={p.classe >= 3 ? 'var(--text-muted)' : 'var(--surface)'}
          strokeWidth={0.8}
        />
      ))}
      <path d={`M${mx(EPI[1]) - 6},${my(EPI[0]) - 6}l12,12m0,-12l-12,12`} stroke="var(--text)" strokeWidth={2.4} fill="none" />
      {visibili.map((p) => {
        const n = NOMI[inquadratura][p.nome];
        if (!n) return null;
        return (
          <text
            key={p.nome}
            x={mx(p.luogo[1]) + n.dx}
            y={my(p.luogo[0]) + n.dy}
            textAnchor={n.ancora}
            fontSize={12}
            fontWeight={700}
            fill="var(--text)"
            stroke="var(--surface)"
            strokeWidth={3}
            paintOrder="stroke"
          >
            {inquadratura === 'vicino' ? `${n.testo} ${p.grado}` : n.testo}
          </text>
        );
      })}
      <path d={`M${PAD + 2},${alto - 14}v6h${barra}v-6`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      <text x={PAD + 2 + barra / 2} y={alto - 13} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
        {kmBarra} km
      </text>
    </svg>
  );
}

/** Un taglio del paese, semplificato: a sinistra la parte antica sulla roccia, a destra quella recente sulle argille. */
function Schema({ larghezza }: { larghezza: number }) {
  const W = larghezza;
  const meta = W * 0.5;
  const suolo = 74;
  const fondo = 190;
  const casa = (x: number) => (
    <g key={x}>
      <rect x={x} y={suolo - 16} width={18} height={16} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.3} />
      <path d={`M${x - 2},${suolo - 16}l11,-10l11,10z`} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.3} />
    </g>
  );
  /** Un’onda che sale dal basso: più larga dove il terreno amplifica. */
  const onda = (x: number, ampiezza: (t: number) => number) =>
    Array.from({ length: 61 }, (_, i) => {
      const t = i / 60;
      const y = fondo + 34 - t * (fondo + 34 - suolo - 6);
      return `${i ? 'L' : 'M'}${(x + Math.sin(t * Math.PI * 7) * ampiezza(t)).toFixed(1)},${y.toFixed(1)}`;
    }).join('');
  const testo = (x: number, y: number, t: string, forte = false) => (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={12}
      fontWeight={forte ? 700 : 400}
      fill="var(--text)"
      stroke="var(--surface)"
      strokeWidth={3}
      paintOrder="stroke"
    >
      {t}
    </text>
  );
  return (
    <svg
      width={W}
      height={fondo + 40}
      role="img"
      aria-label="Schema di San Giuliano: la parte antica sta su una roccia a strati, il flysch; la parte recente sopra uno spesso strato di argille marnose, dove le onde si amplificano."
    >
      <rect x={0} y={suolo} width={meta} height={fondo - suolo} fill="color-mix(in srgb, var(--text-muted) 28%, var(--surface))" />
      <rect x={meta} y={suolo} width={W - meta} height={fondo - suolo} fill="color-mix(in srgb, var(--chart-2) 26%, var(--surface))" />
      <rect x={0} y={fondo} width={W} height={2} fill="var(--text-muted)" />
      <path d={`M0,${suolo}H${W}M${meta},${suolo}V${fondo}`} stroke="var(--text)" strokeWidth={1.2} fill="none" />
      <path d={onda(meta * 0.18, () => 5)} stroke="var(--chart-1)" strokeWidth={2.2} fill="none" />
      <path d={onda(meta * 1.18, (t) => (t < 0.24 ? 5 : 16))} stroke="var(--chart-1)" strokeWidth={2.2} fill="none" />
      {[0.18, 0.42, 0.66].map((f) => casa(meta * f))}
      {[0.14, 0.4, 0.66].map((f) => casa(meta + meta * f))}
      {testo(meta * 0.5, 22, 'Parte antica', true)}
      {testo(meta * 1.5, 22, 'Parte recente', true)}
      {testo(meta * 0.62, 130, 'flysch')}
      {testo(meta * 0.62, 146, '(roccia a strati)')}
      {testo(meta * 1.62, 130, 'argille marnose')}
      {testo(meta * 1.62, 146, '(circa 300 m)')}
      {testo(meta * 0.62, fondo + 36, 'onde dal basso')}
    </svg>
  );
}

export function Molise2002Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('mappa');
  const [inquadratura, setInquadratura] = useState<Inquadratura>('vicino');
  const larghezza = Math.min(width, 560);

  return (
    <Figure
      title={vista === 'mappa' ? '31 ottobre 2002, paese per paese' : 'Lo stesso paese, due terreni'}
      caption={
        vista === 'mappa' ? (
          <>
            <strong>Ogni cerchio</strong> è uno dei {dati.luoghi.length} luoghi di cui il database DBMI15 registra gli
            effetti della scossa del 31 ottobre. <strong>Il colore e la grandezza</strong> dicono il grado sulla scala
            Mercalli-Cancani-Sieberg. Il grado è uno per paese: non dice che ogni casa subì gli stessi danni. La croce a X
            è l’epicentro calcolato dagli strumenti, con qualche chilometro d’incertezza.
          </>
        ) : (
          <>
            <strong>Uno schema, non in scala.</strong> Dopo il terremoto, stazioni temporanee registrarono le repliche
            nella parte antica, sul flysch, e in quella recente, sui terreni fini. Secondo uno studio di Goretti (2006),
            nella parte antica l’intensità fu di circa due gradi MCS più bassa che nella zona di espansione. La forma
            delle onde, delle case e degli strati è disegnata da noi.
          </>
        )
      }
      source={
        vista === 'mappa'
          ? 'DBMI15 v4.0 (Locati e altri, 2022) ed epicentro dal servizio eventi, INGV, licenza CC BY 4.0; coste Natural Earth'
          : 'Schema nostro da Puglia e altri (2007) e Goretti (2006)'
      }
      sourceHref={vista === 'mappa' ? dati.dbmiDoi : 'https://bgo.ogs.it/node/428'}
      table={
        <>
          <table>
            <caption>I paesi più vicini a San Giuliano, il 31 ottobre 2002</caption>
            <thead>
              <tr>
                <th scope="col">Luogo</th>
                <th scope="col">Grado</th>
                <th scope="col">Km da San Giuliano</th>
                <th scope="col">Km dall’epicentro</th>
              </tr>
            </thead>
            <tbody>
              {LUOGHI.slice(0, 9).map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{p.nome}</th>
                  <td>{p.grado}</td>
                  <td>{italiano(p.daPaese)}</td>
                  <td>{italiano(p.daEpicentro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <caption>I luoghi per grado d’intensità</caption>
            <thead>
              <tr>
                <th scope="col">Grado</th>
                <th scope="col">Luoghi</th>
              </tr>
            </thead>
            <tbody>
              {dati.classi.map((k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{(dati.perGrado as Record<string, number>)[k]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Le distanze sono in linea d’aria, calcolate da noi. Dati scaricati il {dati.scaricato}:{' '}
            <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione: {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa vedere"
        options={[
          { value: 'mappa', label: 'I paesi intorno' },
          { value: 'paese', label: 'Dentro il paese' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'mappa' && (
        <Segmented<Inquadratura>
          legend="Inquadratura della mappa"
          options={[
            { value: 'vicino', label: 'Da vicino' },
            { value: 'ampio', label: 'Tutti i luoghi' },
          ]}
          value={inquadratura}
          onChange={setInquadratura}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 &&
          (vista === 'mappa' ? <Mappa larghezza={larghezza} inquadratura={inquadratura} /> : <Schema larghezza={larghezza} />)}
      </div>
      {vista === 'mappa' && (
        <p className="chart-legend">
          {dati.classi.map((k, i) =>
            i >= 3 ? (
              <span key={k} className="chart-legend__item">
                <span
                  className="chart-legend__key chart-legend__key--dot"
                  style={{ background: colore(STILI[i].mix), border: '1px solid var(--text-muted)' }}
                  aria-hidden="true"
                />
                Grado {k}
              </span>
            ) : (
              <LegendItem key={k} kind="dot" color={colore(STILI[i].mix)}>
                Grado {k}
              </LegendItem>
            ),
          )}
          <span className="chart-legend__item">
            <strong aria-hidden="true">✕</strong> Epicentro
          </span>
        </p>
      )}
    </Figure>
  );
}
