/**
 * Figura dell'articolo sulla paleosismologia: le rotture trovate nelle trincee sul Monte Vettore e sulla faglia di Norcia.
 * Numeri trascritti dagli studi: scripts/build-trincee-data.mjs. Il disegno è nostro.
 */
import data from '../data/learn/trincee.json';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';

const W = 320;
const INIZIO = 10_000; // anni fa al margine sinistro
const FINE = -200; // margine destro, per far stare il 2016
const x = (bp: number) => 8 + ((INIZIO - bp) / (INIZIO - FINE)) * (W - 16);
const num = (v: number) => v.toLocaleString('it-IT', { useGrouping: 'always' });

export function TrinceeSection() {
  return (
    <Figure
      title="Diecimila anni di rotture su due faglie"
      caption={
        <>
          <strong>Ogni segno è una rottura del terreno riconosciuta negli scavi</strong> (quelle del 2016 e del 1703 furono
          anche viste). Un segno largo è una finestra di secoli; quelli sottili di Norcia prima del 1703 hanno un’età solo
          approssimata. I tratteggiati sono i più dubbi. Secondo Galli e colleghi, tra una rottura e l’altra passano in media
          circa 1.800 anni: <strong>una media, non una scadenza</strong>.
        </>
      }
      source="Galli e altri (2019), Tectonics; Galli e altri (2023), Frontiers in Earth Science"
      sourceHref={data.faglie[0]!.studio}
      table={
        <>
          <table>
            <caption>Le rotture, dalla più antica</caption>
            <thead>
              <tr>
                <th scope="col">Faglia</th>
                <th scope="col">Quando</th>
              </tr>
            </thead>
            <tbody>
              {data.faglie.flatMap((f) =>
                f.eventi.map((e) => (
                  <tr key={`${f.id}-${e.etichetta}`}>
                    <th scope="row">{f.nome}</th>
                    <td>
                      {e.etichetta}
                      {e.incerto ? ' (incerta)' : ''}
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
          <p>
            Gli anni «fa» si contano dal 1950, come nelle date al radiocarbonio. Le finestre più antiche del Vettore sono
            lette da un grafico dello studio. Studi:{' '}
            {data.faglie.map((f, i) => (
              <span key={f.id}>
                {i ? '; ' : ''}
                <ExternalLink href={f.studio}>{f.nome}</ExternalLink> (media {num(f.ricorrenza.anni)} ± {num(f.ricorrenza.piuMeno)}{' '}
                anni)
              </span>
            ))}
            .
          </p>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} 150`}
        className="diagram"
        role="img"
        aria-label="Linea del tempo di 10.000 anni: sei rotture sulla faglia del Monte Vettore, l’ultima nel 2016, e cinque sulla faglia di Norcia, l’ultima nel 1703."
      >
        {data.faglie.map((f, riga) => {
          const y = 40 + riga * 55;
          return (
            <g key={f.id}>
              <text x="8" y={y - 20} fontSize="12" fontWeight="700" fill="var(--text)">
                {f.nome}
              </text>
              <line x1="8" x2={W - 8} y1={y} y2={y} stroke="var(--border)" strokeWidth="2" />
              {f.eventi.map((e) => {
                const largo = Math.max(5, x(e.a) - x(e.da));
                const centro = (x(e.da) + x(e.a)) / 2;
                return (
                  <rect
                    key={e.etichetta}
                    x={centro - largo / 2}
                    y={y - 12}
                    width={largo}
                    height="24"
                    rx="2"
                    fill="var(--chart-1)"
                    fillOpacity={e.incerto ? 0.3 : 0.9}
                    stroke="var(--chart-1)"
                    strokeWidth="1.2"
                    strokeDasharray={e.incerto ? '3 2' : undefined}
                  >
                    <title>{e.etichetta}</title>
                  </rect>
                );
              })}
              <text x={W - 8} y={y - 20} fontSize="11" textAnchor="end" fill="var(--text)">
                ultima: {f.eventi.at(-1)!.etichetta.replace('14 gennaio ', '')}
              </text>
            </g>
          );
        })}
        {[10000, 8000, 6000, 4000, 2000, 0].map((a) => (
          <g key={a}>
            <line x1={x(a)} x2={x(a)} y1="118" y2="124" stroke="var(--text)" strokeWidth="1" />
            <text x={x(a)} y="136" fontSize="10" textAnchor={a === 10000 ? 'start' : a === 0 ? 'end' : 'middle'} fill="var(--text)">
              {a === 0 ? 'oggi' : num(a)}
            </text>
          </g>
        ))}
        <text x={W / 2} y="148" fontSize="10" textAnchor="middle" fill="var(--text)">
          anni fa
        </text>
      </svg>
    </Figure>
  );
}
