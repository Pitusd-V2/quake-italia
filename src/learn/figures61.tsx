/**
 * Figura dell'articolo sul processo alla Commissione Grandi Rischi: le scosse prima del 6 aprile 2009.
 * Dati: scripts/build-sequenza2009-data.mjs (catalogo INGV, CC BY 4.0).
 */
import data from '../data/learn/sequenza2009.json';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import { formatInt } from '../lib/format';

const W = 320;
const H = 190;
const [SINISTRA, DESTRA, SOPRA, SOTTO] = [26, 8, 30, 22];
const N = data.giorni.length;
const PASSO = (W - SINISTRA - DESTRA) / N;
const MASSIMO = Math.max(...data.giorni.map((g) => g.scosse));
const x = (i: number) => SINISTRA + i * PASSO;
const y = (v: number) => H - SOTTO - (v / MASSIMO) * (H - SOTTO - SOPRA);
const indice = (giorno: string) => data.giorni.findIndex((g) => g.giorno === giorno);
const MESI: [string, string][] = [
  ['2008-12-01', 'dic'],
  ['2009-01-01', 'gen'],
  ['2009-02-01', 'feb'],
  ['2009-03-01', 'mar'],
  ['2009-04-01', 'apr'],
];
const num = (v: number) => v.toLocaleString('it-IT', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const italiano = (giorno: string) =>
  new Date(`${giorno}T12:00:00Z`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function PrimaDel6AprileSection() {
  const riunione = x(indice(data.riunione)) + PASSO / 2;
  return (
    <Figure
      title="Le scosse prima del 6 aprile 2009"
      caption={
        <>
          <strong>Ogni barra è un giorno</strong>: quante scosse registrò l’INGV entro {data.raggioKm} km dall’Aquila, fino
          a poco prima della scossa principale ({formatInt(data.totale)} in tutto). La linea segna la riunione del 31
          marzo. <strong>Oggi sappiamo come andò a finire</strong>, allora no: la maggior parte delle sequenze di piccole
          scosse finisce senza un terremoto forte, ma non tutte.
        </>
      }
      source="Catalogo dei terremoti INGV, licenza CC BY 4.0"
      sourceHref="https://terremoti.ingv.it/"
      table={
        <>
          <table>
            <caption>Le scosse di magnitudo 3 o più in quel periodo (ora UTC)</caption>
            <thead>
              <tr>
                <th scope="col">Giorno e ora</th>
                <th scope="col">Magnitudo</th>
              </tr>
            </thead>
            <tbody>
              {data.da3.map((s) => (
                <tr key={s.ora}>
                  <th scope="row">
                    {italiano(s.ora.slice(0, 10))}, {s.ora.slice(11, 16)}
                  </th>
                  <td>
                    {num(s.magnitudo)} ({s.tipo})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Contiamo tutte le scosse localizzate, anche piccolissime. Dati scaricati il {data.scaricato}:{' '}
            <ExternalLink href={data.url}>la stessa richiesta al catalogo INGV</ExternalLink>.
          </p>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="diagram"
        role="img"
        aria-label={`Grafico a barre delle scosse giornaliere vicino all’Aquila da dicembre 2008 al 6 aprile 2009: poche a dicembre, di più da gennaio, un picco a fine marzo, al massimo ${MASSIMO} in un giorno.`}
      >
        {[0, Math.round(MASSIMO / 2), MASSIMO].map((v) => (
          <g key={v}>
            <line x1={SINISTRA} y1={y(v)} x2={W - DESTRA} y2={y(v)} stroke="var(--border)" />
            <text x={SINISTRA - 5} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="var(--text-muted)">
              {v}
            </text>
          </g>
        ))}
        {data.giorni.map((g, i) => (
          <rect key={g.giorno} x={x(i) + 0.3} y={y(g.scosse)} width={PASSO - 0.6} height={H - SOTTO - y(g.scosse)} fill="var(--chart-2)" />
        ))}
        <line x1={riunione} y1="16" x2={riunione} y2={H - SOTTO} stroke="var(--text)" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x={riunione + 4} y="11" textAnchor="end" fontSize="10" fontWeight="700" fill="var(--text)">
          31 marzo: la riunione
        </text>
        {MESI.map(([giorno, nome]) => (
          <text key={giorno} x={x(indice(giorno))} y={H - 8} fontSize="10" fill="var(--text)">
            {nome}
          </text>
        ))}
        <text x="2" y="11" fontSize="10" fill="var(--text-muted)">
          scosse al giorno
        </text>
      </svg>
      <table className="data-table">
        <caption>Dopo: i tre gradi di giudizio</caption>
        <tbody>
          <tr>
            <th scope="row">2012, primo grado</th>
            <td>Sette imputati condannati</td>
          </tr>
          <tr>
            <th scope="row">2014, appello</th>
            <td>Sei assolti, uno condannato</td>
          </tr>
          <tr>
            <th scope="row">2015, Cassazione</th>
            <td>Sentenza d’appello confermata</td>
          </tr>
        </tbody>
      </table>
    </Figure>
  );
}
