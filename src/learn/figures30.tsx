/**
 * Figura dell'articolo «1980, l'Irpinia», in due viste.
 *
 * 1. «Sotto le macerie»: numeri di de Bruycker e altri (1983), Bulletin of the World Health Organization 61(6),
 *    1021-1025 (© OMS), trascritti a mano dalle tabelle 2 e 3 e ridisegnati da noi. Non sono un dato aperto del sito.
 * 2. «La mappa dei danni»: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 ed epicentro del catalogo CPTI15
 *    (INGV, CC BY 4.0), preparati da scripts/build-irpinia1980-data.mjs; coste di Natural Earth.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/irpinia1980.json';

type Vista = 'sepolti' | 'mappa';
type Inquadratura = 'vicino' | 'ampio';
type Punto = [number, number];
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };

/* ---------- Vista 1: lo studio del 1983 ---------- */

const STUDIO = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2536241/';

/** Tabella 2: estratti in ogni periodo dopo la scossa, e quanti erano vivi (548 intrappolati in tutto). */
const TEMPI = [
  { quando: 'Il primo giorno', estratti: 379, vivi: 333 },
  { quando: 'Il giorno dopo', estratti: 57, vivi: 20 },
  { quando: 'Dopo 2–3 giorni', estratti: 35, vivi: 3 },
  { quando: 'Dal quarto giorno', estratti: 77, vivi: 0 },
];
/** Tabella 3: dove abitava chi estrasse i feriti poi portati in un centro medico (159 in tutto). */
const CHI = [
  { chi: 'Nella stessa casa della vittima', quanti: 121 },
  { chi: 'In un’altra casa del paese', quanti: 22 },
  { chi: 'Fuori dal paese', quanti: 13 },
  { chi: 'Non si sa', quanti: 3 },
];
const PIU_ESTRATTI = Math.max(...TEMPI.map((t) => t.estratti));
const INTRAPPOLATI = TEMPI.reduce((s, t) => s + t.estratti, 0);
const FERITI = CHI.reduce((s, c) => s + c.quanti, 0);

/** Ogni barra stretta alla sua etichetta, con più aria tra una riga e l’altra. */
const ELENCO = { gap: 'var(--sp-3)' };
const RIGA = { rowGap: 'var(--sp-1)' };

const VIVI = 'var(--chart-1)';
const MORTI = 'color-mix(in srgb, var(--text-muted) 55%, var(--surface))';

function Sepolti() {
  return (
    <>
      <ul className="hbars hbars--wide-label" style={ELENCO} aria-label="Persone estratte dalle macerie per periodo, e quante erano vive">
        {TEMPI.map((t) => (
          <li key={t.quando} style={RIGA}>
            <span className="hbars__label">{t.quando}</span>
            <span className="hbars__track hbars__track--stack" aria-hidden="true">
              <span style={{ width: `${(t.vivi / PIU_ESTRATTI) * 100}%`, background: VIVI }} />
              <span style={{ width: `${((t.estratti - t.vivi) / PIU_ESTRATTI) * 100}%`, background: MORTI }} />
            </span>
            <span className="hbars__value">
              {t.vivi} vive su {t.estratti}
            </span>
          </li>
        ))}
      </ul>
      <p className="chart-legend">
        <LegendItem kind="bar" color={VIVI}>
          Estratte vive
        </LegendItem>
        <LegendItem kind="bar" color={MORTI}>
          Trovate morte
        </LegendItem>
      </p>
      <p>
        <strong>Dove abitava chi li tirò fuori</strong> ({FERITI} feriti poi portati in un centro medico)
      </p>
      <ul className="hbars hbars--wide-label" style={ELENCO} aria-label="Dove abitava chi estrasse i feriti">
        {CHI.map((c) => (
          <li key={c.chi} style={RIGA}>
            <span className="hbars__label">{c.chi}</span>
            <span className="hbars__track" aria-hidden="true">
              <span style={{ width: `${(c.quanti / FERITI) * 100}%` }} />
            </span>
            <span className="hbars__value">
              {c.quanti} ({Math.round((c.quanti / FERITI) * 100)}%)
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Vista 2: la mappa ---------- */

const PUNTI = dati.punti as unknown as Osservazione[];
const PER_GRADO = dati.perGrado as Record<string, number>;
const CLASSI = dati.classi;

const RIQUADRI: Record<Inquadratura, Riquadro> = {
  vicino: { minLon: 14.1, maxLon: 16.1, minLat: 40.3, maxLat: 41.3 },
  ampio: {
    minLon: Math.min(...PUNTI.map((p) => p[1])) - 0.3,
    maxLon: Math.max(...PUNTI.map((p) => p[1])) + 0.3,
    minLat: Math.min(...PUNTI.map((p) => p[0])) - 0.2,
    maxLat: Math.max(...PUNTI.map((p) => p[0])) + 0.2,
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
  Napoli: { testo: 'Napoli', dx: 0, dy: -9, ancora: 'middle' },
  Avellino: { testo: 'Avellino', dx: -4, dy: -9, ancora: 'end' },
  Salerno: { testo: 'Salerno', dx: 0, dy: 17, ancora: 'middle' },
  Potenza: { testo: 'Potenza', dx: 0, dy: -9, ancora: 'middle' },
  "Sant'Angelo dei Lombardi": { testo: 'S. Angelo', dx: 0, dy: -9, ancora: 'middle' },
  Laviano: { testo: 'Laviano', dx: -8, dy: 10, ancora: 'end' },
  Balvano: { testo: 'Balvano', dx: 6, dy: 13, ancora: 'start' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 2 });

const dentro = (q: Riquadro) =>
  PUNTI.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);

function Mappa() {
  const { ref, width } = useWidth<HTMLDivElement>();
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
  const kmBarra = inquadratura === 'vicino' ? 30 : 200;
  const barra = (kmBarra / 111.2) * s;

  const visibili = dentro(q);
  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));
  const [eLat, eLon] = dati.epicentro.luogo;

  return (
    <>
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
            aria-label={`Mappa: ${visibili.length} luoghi con il loro grado d’intensità per il terremoto del 23 novembre 1980, fino a ${dati.massimo}.`}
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
                  r={inquadratura === 'ampio' ? st.r * 0.6 : st.r}
                  fill={c === SENZA ? 'var(--surface)' : colore(st.mix)}
                  stroke={c === SENZA ? 'var(--text)' : c >= 3 ? 'var(--text-muted)' : 'var(--surface)'}
                  strokeWidth={c === SENZA ? 0.8 : 0.6}
                />
              );
            })}
            <path
              d={`M${mx(eLon) - 6},${my(eLat) - 6}l12,12m0,-12l-12,12`}
              stroke="var(--text)"
              strokeWidth={2.4}
              fill="none"
            />
            {inquadratura === 'vicino' &&
              dati.paesi.map((p) => {
                const n = NOMI[p.nome];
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
              {i === SENZA ? 'Non sentito o senza un grado (cerchio vuoto)' : `Grado ${k}`}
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
    </>
  );
}

/* ---------- La figura ---------- */

export function Irpinia1980Section() {
  const [vista, setVista] = useState<Vista>('sepolti');

  return (
    <Figure
      title={vista === 'sepolti' ? 'Le persone intrappolate: quando furono estratte' : 'Dove bisognava arrivare'}
      caption={
        vista === 'sepolti' ? (
          <>
            <strong>Uno studio su 7 paesi vicini all’epicentro</strong> ha raccolto, casa per casa, le storie di 3.619
            persone: {INTRAPPOLATI} erano rimaste intrappolate. <strong>Ogni barra</strong> è il gruppo estratto in quel
            periodo. Non si sa quante morirono all’istante: la figura{' '}
            <strong>non dice quante vite avrebbe salvato un soccorso più rapido</strong>. Vale per quei paesi, non per
            tutti i terremoti.
          </>
        ) : (
          <>
            <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti della scossa del 23
            novembre 1980 ({dati.osservazioni} in tutto). <strong>Colore e grandezza</strong> dicono il grado sulla scala
            Mercalli-Cancani-Sieberg: più scuro e più grande, effetti più forti. La croce a X è l’epicentro del catalogo
            CPTI15, calcolato dai gradi d’intensità. <strong>Questa mappa viene da studi fatti dopo</strong>: quella sera nessuno l’aveva davanti.
          </>
        )
      }
      source={
        vista === 'sepolti'
          ? 'de Bruycker e altri (1983), Bulletin of the World Health Organization, 61(6), tabelle 2 e 3; disegno nostro'
          : 'DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth'
      }
      sourceHref={vista === 'sepolti' ? STUDIO : dati.dbmiDoi}
      table={
        vista === 'sepolti' ? (
          <>
            <table>
              <caption>Persone intrappolate, per momento dell’estrazione</caption>
              <thead>
                <tr>
                  <th scope="col">Quando</th>
                  <th scope="col">Estratte</th>
                  <th scope="col">Vive</th>
                </tr>
              </thead>
              <tbody>
                {TEMPI.map((t) => (
                  <tr key={t.quando}>
                    <th scope="row">{t.quando}</th>
                    <td>{t.estratti}</td>
                    <td>{t.vivi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <table>
              <caption>Dove abitava chi estrasse i feriti</caption>
              <thead>
                <tr>
                  <th scope="col">Dove</th>
                  <th scope="col">Feriti</th>
                </tr>
              </thead>
              <tbody>
                {CHI.map((c) => (
                  <tr key={c.chi}>
                    <th scope="row">{c.chi}</th>
                    <td>{c.quanti}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Numeri trascritti dalle tabelle 2 e 3 di <ExternalLink href={STUDIO}>de Bruycker e altri (1983)</ExternalLink>.
            </p>
          </>
        ) : (
          <>
            <table>
              <caption>I luoghi per grado d’intensità</caption>
              <thead>
                <tr>
                  <th scope="col">Grado</th>
                  <th scope="col">Luoghi</th>
                </tr>
              </thead>
              <tbody>
                {CLASSI.map((k) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{PER_GRADO[k]}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Totale</th>
                  <td>{dati.osservazioni}</td>
                </tr>
              </tbody>
            </table>
            <table>
              <caption>I luoghi con grado 8 o più, per provincia</caption>
              <thead>
                <tr>
                  <th scope="col">Provincia</th>
                  <th scope="col">Luoghi</th>
                </tr>
              </thead>
              <tbody>
                {dati.da8.province.map((p) => (
                  <tr key={p.nome}>
                    <th scope="row">{p.nome}</th>
                    <td>{p.luoghi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              I due luoghi più lontani tra quelli con grado 8 o più distano {dati.da8.estensioneKm} km in linea d’aria
              (conto nostro). Il grado più alto, {dati.massimo}, è dato a: {dati.piuColpiti.join(', ')}. Magnitudo momento
              nel catalogo CPTI15: {italiano(dati.epicentro.mw)}.
            </p>
            <p>
              Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
              {DBMI_CITATION}
            </p>
          </>
        )
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare"
        options={[
          { value: 'sepolti', label: 'Sotto le macerie' },
          { value: 'mappa', label: 'La mappa dei danni' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'sepolti' ? <Sepolti /> : <Mappa />}
    </Figure>
  );
}
