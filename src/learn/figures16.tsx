/**
 * Figure dell'articolo «La profondità conta».
 * Nessun dato scaricato: le curve sono calcolate con la formula di Allen, Wald & Worden (2012), distanza ipocentrale,
 * quella pubblicata: è la base della stima del sito, che in più la corregge con le risposte HSIT (src/lib/intensity.ts).
 * È un modello, con un'incertezza di circa un grado, e non conta gli effetti di sito.
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { linear } from '../components/charts/scales';
import { Figure } from './figures';
import { allenWaldWorden } from '../lib/intensity';
import { romano } from './facts/intensita';

/** La scossa del grafico: una magnitudo che in Italia capita più volte l'anno. */
export const MAG_ESEMPIO = 4.5;
export const PROFONDITA = [
  { km: 2, colore: 'var(--chart-1)', nome: 'a 2 km (come ai Campi Flegrei)' },
  { km: 10, colore: 'var(--chart-2)', nome: 'a 10 km (tipica dell’Appennino)' },
  { km: 30, colore: 'var(--chart-3)', nome: 'a 30 km' },
] as const;
const DISTANZE_TABELLA = [0, 5, 10, 20, 30, 50, 100];
const X1 = 100;

const dec1 = (v: number) => v.toFixed(1).replace('.', ',');
const mag = dec1(MAG_ESEMPIO);

/** Fino a che distanza dall'epicentro (km, a passi di 1) l'intensità prevista resta almeno `soglia`. 0 se mai. */
export function raggioFino(depthKm: number, soglia: number, mg = MAG_ESEMPIO): number {
  let last = 0;
  for (let x = 0; x <= 400; x += 1) {
    if (allenWaldWorden(mg, depthKm, x) >= soglia) last = x;
    else break;
  }
  return allenWaldWorden(mg, depthKm, 0) >= soglia ? last : 0;
}

export function DepthIntensityChart() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const H = 250;
  const M = { top: 12, right: 12, bottom: 34, left: 40 };
  const sopra = PROFONDITA.map((p) => ({ ...p, i0: allenWaldWorden(MAG_ESEMPIO, p.km, 0), i50: allenWaldWorden(MAG_ESEMPIO, p.km, 50), r4: raggioFino(p.km, 3.5) }));
  const [a, b, c] = sopra;
  return (
    <Figure
      title={`Stessa scossa, profondità diverse: magnitudo ${mag}`}
      caption={
        <>
          Quanto forte si sente, in media, una scossa di magnitudo {mag} man mano che ci si allontana dall’epicentro, se nasce a 2,
          a 10 o a 30 km di profondità. Sopra l’epicentro la differenza è grande: circa il grado {romano(a.i0)} della scala
          Mercalli modificata a 2 km, il {romano(b.i0)} a 10 km, il {romano(c.i0)} a 30 km. Già a 50 km le tre curve quasi si toccano
          (intorno al grado {romano(b.i50)}): nel modello, lontano conta soprattutto la magnitudo. La scossa la sentono in molti in
          casa (grado IV) fino a circa {a.r4} km dall’epicentro se nasce a 2 km, {b.r4} km se nasce a 10, {c.r4} km se nasce a
          30. È un modello: le curve sono calcolate con la stessa formula che Quake Italia usa per stimare quanto si è sentita
          una scossa nel tuo comune. La formula è ricavata da scosse di magnitudo 5 e più: per una {mag} la usiamo fuori
          dall’intervallo per cui è stata costruita. Nei casi veri l’intensità può essere di circa un grado più alta o più bassa, e di più dove
          il terreno amplifica le onde.
        </>
      }
      source="Allen, Wald e Worden (2012), modello di attenuazione dell’intensità; calcolo di Quake Italia"
      sourceHref="https://doi.org/10.1007/s10950-012-9278-7"
      table={
        <div className="table-wrap">
          <table className="data-table">
            <caption className="visually-hidden">
              Intensità prevista per una scossa di magnitudo {mag} secondo la distanza dall’epicentro e la profondità
            </caption>
            <thead>
              <tr>
                <th scope="col">Distanza dall’epicentro</th>
                {PROFONDITA.map((p) => (
                  <th key={p.km} scope="col" className="num">
                    Profondità {p.km} km
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DISTANZE_TABELLA.map((x) => (
                <tr key={x}>
                  <th scope="row">{x === 0 ? 'Sopra l’epicentro' : `${x} km`}</th>
                  {PROFONDITA.map((p) => {
                    const i = allenWaldWorden(MAG_ESEMPIO, p.km, x);
                    return (
                      <td key={p.km} className="num">
                        {dec1(i)} ({romano(i)})
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    >
      <div ref={ref} className="learn-chart">
        {width > 0 &&
          (() => {
            const x = linear([0, X1], [M.left, width - M.right]);
            const y = linear([1, 8], [H - M.bottom, M.top]);
            const xt = width < 420 ? [0, 25, 50, 75, 100] : [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
            const curva = (km: number) => {
              const pts: string[] = [];
              for (let d = 0; d <= X1; d += 0.5) pts.push(`${pts.length ? 'L' : 'M'}${x(d).toFixed(1)},${y(allenWaldWorden(MAG_ESEMPIO, km, d)).toFixed(1)}`);
              return pts.join('');
            };
            return (
              <svg
                width={width}
                height={H}
                role="img"
                aria-label={`Tre curve dell’intensità prevista per una scossa di magnitudo ${mag} fino a 100 km dall’epicentro: a 2 km di profondità parte dal grado ${romano(a.i0)} e scende in fretta, a 10 km parte dal ${romano(b.i0)}, a 30 km dal ${romano(c.i0)} ed è quasi piatta; dopo 50 km le tre curve coincidono`}
              >
                <g className="grid">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((v) => (
                    <g key={v}>
                      <line x1={M.left} x2={width - M.right} y1={y(v)} y2={y(v)} />
                      <text className="axis-label" x={M.left - 6} y={y(v)} dy="0.32em" textAnchor="end">
                        {romano(v)}
                      </text>
                    </g>
                  ))}
                </g>
                {PROFONDITA.map((p) => (
                  <path key={p.km} d={curva(p.km)} fill="none" stroke={p.colore} strokeWidth={3} strokeLinejoin="round" />
                ))}
                <g className="axis">
                  <line x1={M.left} x2={width - M.right} y1={H - M.bottom} y2={H - M.bottom} />
                  {xt.map((d) => (
                    <text key={d} x={x(d)} y={H - M.bottom + 17} textAnchor="middle">
                      {d}
                    </text>
                  ))}
                  <text x={width - M.right} y={H - 2} textAnchor="end" className="axis-label">
                    km dall’epicentro
                  </text>
                </g>
              </svg>
            );
          })()}
      </div>
      <p className="chart-legend">
        {PROFONDITA.map((p) => (
          <LegendItem key={p.km} kind="line" color={p.colore}>
            {p.nome}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}
