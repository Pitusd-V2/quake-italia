/**
 * Figure dell'articolo «Gli sciami sismici».
 * Dati: catalogo dei terremoti dell'INGV (servizio web FDSN), scaricati da scripts/build-sciami-data.mjs.
 */
import { useWidth } from '../components/charts/ChartFrame';
import { linear } from '../components/charts/scales';
import { Figure } from './figures';
import sciamiData from '../data/learn/sciami.json';
import { formatInt } from '../lib/format';

type Caso = (typeof sciamiData.casi)[number];

const MESI_NOMI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
/** «25 ottobre 2012» da «2012-10-25». */
export function dataLunga(iso: string): string {
  const [a, m, g] = iso.split('-').map(Number);
  return `${g === 1 ? '1°' : g} ${MESI_NOMI[m - 1]} ${a}`;
}
const meseAnno = (iso: string) => {
  const [a, m] = iso.split('-').map(Number);
  return `${MESI_NOMI[m - 1]} ${a}`;
};
const dec1 = (v: number) => v.toFixed(1).replace('.', ',');
const GIORNI_MESE = 365.25 / 12;

const [pollino, marche] = sciamiData.casi;
const MESI = sciamiData.mesi;
const MIN = dec1(sciamiData.magnitudoMinima);

/** Scosse per trimestre (12 valori su 36 mesi). */
export function perTrimestre(c: Caso): number[] {
  return Array.from({ length: MESI / 3 }, (_, i) => c.perMese.slice(i * 3, i * 3 + 3).reduce((a, b) => a + b, 0));
}

function Pannello({ caso, width, colore }: { caso: Caso; width: number; colore: string }) {
  const H = 170;
  const M = { top: 22, right: 12, bottom: 30, left: 34 };
  const x = linear([0, MESI], [M.left, width - M.right]);
  const y = linear([2, 6], [H - M.bottom, M.top]);
  const xt = width < 420 ? [0, 12, 24, 36] : [0, 6, 12, 18, 24, 30, 36];
  const forte = caso.piuForte;
  const fx = x(forte.giorno / GIORNI_MESE);
  const fy = y(forte.mag);
  const etichetta = `${forte.tipoMag} ${dec1(forte.mag)}, ${dataLunga(forte.data)}`;
  const aDestra = fx < width * 0.6;
  return (
    <svg
      width={width}
      height={H}
      role="img"
      aria-label={`${caso.nome}, da ${meseAnno(caso.inizio)}: ${formatInt(caso.totale)} scosse di magnitudo ${MIN} o più in ${MESI} mesi, ${formatInt(caso.primaDellaPiuForte)} prima della più forte (${etichetta})`}
    >
      <text x={M.left} y={13} className="axis-label" style={{ fontWeight: 600 }}>
        {caso.nome}, da {meseAnno(caso.inizio)}
      </text>
      <g className="grid">
        {[2, 3, 4, 5, 6].map((v) => (
          <g key={v}>
            <line x1={M.left} x2={width - M.right} y1={y(v)} y2={y(v)} />
            <text className="axis-label" x={M.left - 6} y={y(v)} dy="0.32em" textAnchor="end">
              {v}
            </text>
          </g>
        ))}
      </g>
      {caso.eventi.map(([g, m], i) => (
        <circle key={i} cx={x(g / GIORNI_MESE)} cy={y(m)} r={1.4 + Math.max(0, m - 2) * 0.9} fill={colore} fillOpacity={0.45} />
      ))}
      <circle cx={fx} cy={fy} r={9} fill="none" stroke="var(--text)" strokeWidth={1.5} />
      <text x={aDestra ? fx + 13 : fx - 13} y={fy} dy="0.32em" textAnchor={aDestra ? 'start' : 'end'} className="axis-label" style={{ fill: 'var(--text)' }}>
        {etichetta}
      </text>
      <g className="axis">
        <line x1={M.left} x2={width - M.right} y1={H - M.bottom} y2={H - M.bottom} />
        {xt.map((d) => (
          <text key={d} x={x(d)} y={H - M.bottom + 16} textAnchor="middle">
            {d}
          </text>
        ))}
      </g>
    </svg>
  );
}

export function SwarmVsSequenceChart() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const tp = perTrimestre(pollino);
  const tm = perTrimestre(marche);
  return (
    <Figure
      title="Sciame o sequenza? Due storie in 36 mesi"
      caption={
        <>
          Ogni pallino è una scossa di magnitudo {MIN} o più registrata dall’INGV; più è in alto e grande, più la scossa è forte.
          In orizzontale i mesi dall’inizio della finestra. Sopra, il Pollino, tra Calabria e Basilicata: {formatInt(pollino.totale)}{' '}
          scosse in tre anni, che vanno e vengono; {formatInt(pollino.primaDellaPiuForte)} arrivano prima della più forte
          ({pollino.piuForte.tipoMag} {dec1(pollino.piuForte.mag)}, {dataLunga(pollino.piuForte.data)}), più di due anni dopo l’inizio.
          È uno sciame. Sotto, la costa marchigiana: niente per cinque settimane, poi la scossa principale ({marche.piuForte.tipoMag}{' '}
          {dec1(marche.piuForte.mag)}, {dataLunga(marche.piuForte.data)}) e {formatInt(marche.totale - 1)} repliche che calano in
          fretta. È una sequenza. Conta la forma, non il numero di scosse: le due zone sono diverse e la rete di stazioni è
          cambiata tra il 2010 e il 2022. Le magnitudo sono quelle del catalogo, di tipo diverso (locale per le piccole, momento
          per le più forti). Le aree sono rettangoli scelti da noi attorno ai due casi.
        </>
      }
      source="INGV, catalogo dei terremoti (servizio web FDSN); elaborazione di Quake Italia"
      sourceHref="https://webservices.ingv.it/fdsnws/event/1/"
      table={
        <div className="table-wrap">
          <table className="data-table">
            <caption className="visually-hidden">
              Scosse di magnitudo {MIN} o più per trimestre: Pollino da {meseAnno(pollino.inizio)}, costa marchigiana da{' '}
              {meseAnno(marche.inizio)}
            </caption>
            <thead>
              <tr>
                <th scope="col">Mesi dall’inizio</th>
                <th scope="col" className="num">
                  Pollino (da {meseAnno(pollino.inizio)})
                </th>
                <th scope="col" className="num">
                  Costa marchigiana (da {meseAnno(marche.inizio)})
                </th>
              </tr>
            </thead>
            <tbody>
              {tp.map((n, i) => (
                <tr key={i}>
                  <th scope="row">
                    {i * 3 + 1}–{i * 3 + 3}
                  </th>
                  <td className="num">{formatInt(n)}</td>
                  <td className="num">{formatInt(tm[i])}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td className="num">{formatInt(pollino.totale)}</td>
                <td className="num">{formatInt(marche.totale)}</td>
              </tr>
              <tr>
                <th scope="row">La più forte</th>
                <td className="num">
                  {pollino.piuForte.tipoMag} {dec1(pollino.piuForte.mag)}, {dataLunga(pollino.piuForte.data)}
                </td>
                <td className="num">
                  {marche.piuForte.tipoMag} {dec1(marche.piuForte.mag)}, {dataLunga(marche.piuForte.data)}
                </td>
              </tr>
              <tr>
                <th scope="row">Scosse prima della più forte</th>
                <td className="num">{formatInt(pollino.primaDellaPiuForte)}</td>
                <td className="num">{formatInt(marche.primaDellaPiuForte)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      }
    >
      <div ref={ref} className="learn-chart">
        {width > 0 && (
          <>
            <Pannello caso={pollino} width={width} colore="var(--chart-1)" />
            <Pannello caso={marche} width={width} colore="var(--chart-2)" />
            <p className="axis-label" style={{ textAlign: 'right', margin: 0 }}>
              mesi dall’inizio; in verticale la magnitudo
            </p>
          </>
        )}
      </div>
    </Figure>
  );
}
