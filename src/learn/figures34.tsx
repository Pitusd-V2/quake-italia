/**
 * Figura dell'articolo «2016–2017, il Centro Italia».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 (24 agosto, 26 e 30 ottobre 2016, 18 gennaio
 * 2017) e catalogo dei terremoti INGV (20 agosto 2016 – 28 febbraio 2017), CC BY 4.0, preparati da
 * scripts/build-centroitalia2016-data.mjs.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/centroitalia2016.json';

type Vista = 'effetti' | 'scosse';
type Data = 'agosto' | 'ottobre26' | 'ottobre30' | 'gennaio';
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
/** [latitudine, longitudine, periodo, magnitudo] */
type Scossa = [number, number, number, number];

const DATE: { chiave: Data; breve: string; lunga: string }[] = [
  { chiave: 'agosto', breve: '24 ago', lunga: '24 agosto 2016' },
  { chiave: 'ottobre26', breve: '26 ott', lunga: '26 ottobre 2016' },
  { chiave: 'ottobre30', breve: '30 ott', lunga: '30 ottobre 2016' },
  { chiave: 'gennaio', breve: '18 gen', lunga: '18 gennaio 2017' },
];
const CLASSI = dati.classi;
const SCOSSE = dati.scosse as unknown as Scossa[];

/** La stessa inquadratura in tutte le viste, per confrontarle alla pari. */
const Q = { minLon: 12.62, maxLon: 13.68, minLat: 42.31, maxLat: 43.25 };

/** Dalla più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 6.4 },
  { mix: 80, r: 5.4 },
  { mix: 62, r: 4.5 },
  { mix: 44, r: 3.7 },
  { mix: 27, r: 3.1 },
  { mix: 11, r: 2.7 },
  { mix: 0, r: 2.6 },
];
const SENZA = STILI.length - 1;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Le scosse in tre tempi: colore e forma del bordo insieme. */
const PERIODI = [
  { nome: '24 agosto – 25 ottobre', colore: 'var(--chart-1)' },
  { nome: '26 ottobre – 17 gennaio', colore: 'var(--chart-2)' },
  { nome: '18 gennaio – 28 febbraio', colore: 'var(--chart-3)' },
];

/** Dove scrivere il nome di ogni luogo. */
const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  Camerino: { testo: 'Camerino', dx: 0, dy: -9, ancora: 'middle' },
  Visso: { testo: 'Visso', dx: -8, dy: -4, ancora: 'end' },
  Norcia: { testo: 'Norcia', dx: -8, dy: 4, ancora: 'end' },
  'Arquata del Tronto': { testo: 'Arquata', dx: 9, dy: -3, ancora: 'start' },
  Amatrice: { testo: 'Amatrice', dx: 9, dy: 4, ancora: 'start' },
  Campotosto: { testo: 'Campotosto', dx: 9, dy: 8, ancora: 'start' },
  "L'Aquila": { testo: 'L’Aquila', dx: 8, dy: 4, ancora: 'start' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const quando = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Rome',
});

export function CentroItalia2016Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('effetti');
  const [data, setData] = useState<Data>('agosto');
  const larghezza = Math.min(width, 520);

  const K = Math.cos((((Q.minLat + Q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((Q.maxLon - Q.minLon) * K);
  const mh = (Q.maxLat - Q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - Q.minLon) * K * s;
  const my = (lat: number) => PAD + (Q.maxLat - lat) * s;
  const barra = (20 / 111.2) * s;
  const dentro = (la: number, lo: number) => lo >= Q.minLon && lo <= Q.maxLon && la >= Q.minLat && la <= Q.maxLat;

  const giorno = DATE.find((d) => d.chiave === data)!;
  const effetto = dati.effetti[data];
  const punti = effetto.punti as unknown as Osservazione[];
  const visibili = punti.filter(([la, lo]) => dentro(la, lo));
  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));
  const piccole = SCOSSE.filter((e) => e[3] < 5);

  return (
    <Figure
      title={vista === 'effetti' ? `${giorno.lunga}: gli effetti, luogo per luogo` : 'Dove avvennero le scosse, in tre tempi'}
      caption={
        vista === 'effetti' ? (
          <>
            <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti di quella data (
            {effetto.osservazioni} in tutto; {visibili.length} stanno in questa inquadratura).{' '}
            <strong>Più scuro e più grande</strong> vuol dire un grado più alto sulla scala europea EMS-98. I cerchi vuoti
            sono luoghi senza un grado: sentita, o con danni non classificati. <strong>Dopo la prima scossa</strong> le case
            erano già lesionate: nelle date successive, per la maggior parte dei luoghi il grado comprende anche danni di
            prima.
          </>
        ) : (
          <>
            <strong>Ogni punto</strong> è una scossa di magnitudo {italiano(dati.sogliaMag)} o più del catalogo INGV, dal
            20 agosto 2016 al 28 febbraio 2017, entro 40 km da un punto tra Norcia e Amatrice ({SCOSSE.length} in tutto).{' '}
            <strong>Il colore</strong> dice in quale dei tre tempi è avvenuta. <strong>I cerchi grandi</strong> sono le{' '}
            {dati.forti.length} scosse di magnitudo 5 o più.
          </>
        )
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e catalogo dei terremoti INGV, licenza CC BY 4.0"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <table>
            <caption>I luoghi per grado d’intensità (EMS-98)</caption>
            <thead>
              <tr>
                <th scope="col">Grado</th>
                {DATE.map((d) => (
                  <th key={d.chiave} scope="col">
                    {d.breve}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CLASSI.map((k) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  {DATE.map((d) => (
                    <td key={d.chiave}>{(dati.effetti[d.chiave].perGrado as Record<string, number>)[k]}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                {DATE.map((d) => (
                  <td key={d.chiave}>{dati.effetti[d.chiave].osservazioni}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <table>
            <caption>Le scosse di magnitudo 5 o più (ora italiana)</caption>
            <thead>
              <tr>
                <th scope="col">Quando</th>
                <th scope="col">Magnitudo</th>
              </tr>
            </thead>
            <tbody>
              {dati.forti.map((e) => (
                <tr key={e.quando}>
                  <th scope="row">{quando.format(new Date(e.quando))}</th>
                  <td>{italiano(e.mag)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Dati preparati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink> e{' '}
            <ExternalLink href={dati.catalogo}>richiesta al catalogo INGV</ExternalLink>. Citazione: {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'effetti', label: 'Gli effetti' },
          { value: 'scosse', label: 'Le scosse' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'effetti' && (
        <Segmented<Data>
          legend="Quale data"
          options={DATE.map((d) => ({ value: d.chiave, label: d.breve }))}
          value={data}
          onChange={setData}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={
              vista === 'effetti'
                ? `Mappa del Centro Italia: ${visibili.length} luoghi con il loro grado d’intensità il ${giorno.lunga}, fino a ${effetto.massimo}.`
                : `Mappa del Centro Italia: ${SCOSSE.length} scosse in tre tempi, da agosto 2016 a febbraio 2017.`
            }
          >
            {vista === 'effetti' &&
              ordinati.map(([la, lo, c], k) => {
                const st = STILI[c];
                return (
                  <circle
                    key={k}
                    cx={mx(lo).toFixed(1)}
                    cy={my(la).toFixed(1)}
                    r={st.r * 0.85}
                    fill={c === SENZA ? 'var(--surface)' : colore(st.mix)}
                    stroke={c === SENZA ? 'var(--text)' : c >= 4 ? 'var(--text-muted)' : 'var(--surface)'}
                    strokeWidth={c === SENZA ? 0.8 : 0.7}
                  />
                );
              })}
            {vista === 'scosse' && (
              <>
                {piccole.map(([la, lo, p], k) => (
                  <circle key={k} cx={mx(lo).toFixed(1)} cy={my(la).toFixed(1)} r={1.7} fill={PERIODI[p].colore} opacity={0.55} />
                ))}
                {/* Bordo scuro sotto il colore: senza, i cerchi grandi si perdono tra i punti dello stesso colore. */}
                {dati.forti.map((e) => (
                  <g key={e.quando} fill="none">
                    <circle cx={mx(e.luogo[1])} cy={my(e.luogo[0])} r={(e.mag - 4) * 4.5} stroke="var(--text)" strokeWidth={5} />
                    <circle
                      cx={mx(e.luogo[1])}
                      cy={my(e.luogo[0])}
                      r={(e.mag - 4) * 4.5}
                      stroke={PERIODI[e.periodo].colore}
                      strokeWidth={2.4}
                    />
                  </g>
                ))}
              </>
            )}
            {dati.paesi.map((p) => {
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
              20 km
            </text>
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'effetti'
          ? CLASSI.map((k, i) =>
              // I gradi chiari e il cerchio vuoto hanno un bordo, come sulla mappa: senza non si vedrebbero.
              i >= 4 ? (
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
            )
          : PERIODI.map((p, i) => (
              <LegendItem key={p.nome} kind="dot" color={p.colore}>
                {p.nome} ({dati.perPeriodo[i]})
              </LegendItem>
            ))}
      </p>
    </Figure>
  );
}
