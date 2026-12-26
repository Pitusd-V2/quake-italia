/**
 * Figura dell'articolo sui precursori: quante volte «indovina» un annuncio fatto a caso.
 * Dati: scripts/build-indovinare-data.mjs (catalogo INGV, CC BY 4.0).
 */
import data from '../data/learn/indovinare.json';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import { formatInt } from '../lib/format';

const W = 320;
const [SINISTRA, LARGO] = [4, 260];
const NOMI: Record<number, string> = { 1: '«Entro un giorno»', 7: '«Entro una settimana»', 30: '«Entro un mese»' };
const perCento = (c: { finestre: number; conScossa: number }) => (100 * c.conScossa) / c.finestre;
const scrivi = (c: { finestre: number; conScossa: number }) => {
  const v = perCento(c);
  return `${v.toLocaleString('it-IT', { maximumFractionDigits: v < 10 ? 1 : 0 })}%`;
};

export function IndovinareACasoSection() {
  const gruppo = 66;
  const H = data.attese.length * gruppo + 22;
  return (
    <Figure
      title="Quante volte si «indovina» a caso"
      caption={
        <>
          <strong>Immagina di annunciare un terremoto senza sapere niente</strong>: «ce ne sarà uno da qualche parte in
          Italia». Le barre dicono quante volte, dal {data.da} al {data.fino}, l’annuncio si sarebbe avverato. La zona è un
          rettangolo che comprende anche mari e paesi vicini. Indicare un posto preciso abbassa molto queste percentuali.
        </>
      }
      source="Catalogo dei terremoti INGV, licenza CC BY 4.0"
      sourceHref="https://terremoti.ingv.it/"
      table={
        <>
          <table>
            <caption>Periodi con almeno una scossa</caption>
            <thead>
              <tr>
                <th scope="col">Durata</th>
                <th scope="col">Magnitudo 4 o più</th>
                <th scope="col">Magnitudo 5 o più</th>
              </tr>
            </thead>
            <tbody>
              {data.attese.map((a) => (
                <tr key={a.giorni}>
                  <th scope="row">{a.giorni === 1 ? '1 giorno' : `${a.giorni} giorni`}</th>
                  <td>
                    {formatInt(a.m4.conScossa)} su {formatInt(a.m4.finestre)}
                  </td>
                  <td>
                    {formatInt(a.m5.conScossa)} su {formatInt(a.m5.finestre)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il calcolo è nostro: abbiamo diviso il ventennio in periodi uguali, uno dopo l’altro, e contato quelli con
            almeno una scossa, repliche comprese. In tutto {formatInt(data.totale4)} scosse di magnitudo 4 o più. Dati
            scaricati il {data.scaricato}: <ExternalLink href={data.url}>la richiesta al catalogo INGV</ExternalLink>.
          </p>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="diagram"
        role="img"
        aria-label={`Barre: un annuncio a caso di magnitudo 4 o più si avvera nel ${scrivi(data.attese[0].m4)} dei giorni, nel ${scrivi(data.attese[1].m4)} delle settimane e nel ${scrivi(data.attese[2].m4)} dei mesi.`}
      >
        {data.attese.map((a, i) => (
          <g key={a.giorni} transform={`translate(0 ${i * gruppo})`}>
            <text x={SINISTRA} y="13" fontSize="12" fontWeight="700" fill="var(--text)">
              {NOMI[a.giorni]}
            </text>
            {[a.m4, a.m5].map((c, k) => (
              <g key={k}>
                <rect x={SINISTRA} y={20 + k * 19} width={LARGO} height="15" fill="none" stroke="var(--border)" />
                <rect x={SINISTRA} y={20 + k * 19} width={(perCento(c) / 100) * LARGO} height="15" fill={k ? 'var(--text)' : 'var(--chart-2)'} />
                <text x={SINISTRA + LARGO + 6} y={32 + k * 19} fontSize="11" fontWeight="700" fill="var(--text)">
                  {scrivi(c)}
                </text>
              </g>
            ))}
          </g>
        ))}
        <rect x={SINISTRA} y={H - 14} width="10" height="10" fill="var(--chart-2)" />
        <text x={SINISTRA + 14} y={H - 5} fontSize="10" fill="var(--text)">
          magnitudo 4 o più
        </text>
        <rect x="130" y={H - 14} width="10" height="10" fill="var(--text)" />
        <text x="144" y={H - 5} fontSize="10" fill="var(--text)">
          magnitudo 5 o più
        </text>
      </svg>
    </Figure>
  );
}
