/**
 * Figura dell'articolo su HAARP: per quanto tempo il trasmettitore dovrebbe restare acceso, a tutta potenza, per
 * emettere la stessa energia delle onde sismiche di un terremoto. Dati: scripts/build-haarp-data.mjs.
 */
import data from '../data/learn/haarp.json';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';

const num = (v: number, cifre = 0) => v.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: cifre });

/** Il tempo nell'unità più comoda da leggere. */
function tempo(secondi: number) {
  const ore = secondi / 3600;
  if (ore < 48) return `circa ${num(ore)} ore`;
  const giorni = ore / 24;
  if (giorni < 60) return `circa ${num(giorni)} giorni`;
  if (giorni < 730) return `circa ${num(giorni / 30.4)} mesi`;
  return `circa ${num(giorni / 365.25)} anni`;
}

/** Le barre sono in scala logaritmica: con quella normale le prime sarebbero invisibili. */
const MIN = Math.log10(data.righe[0]!.secondi) - 1;
const MAX = Math.log10(data.righe[data.righe.length - 1]!.secondi);
const larghezza = (secondi: number) => ((Math.log10(secondi) - MIN) / (MAX - MIN)) * 100;

export function HaarpEnergiaSection() {
  return (
    <Figure
      title="Quanto dovrebbe restare acceso HAARP"
      caption={
        <>
          Tempo necessario, <strong>a tutta potenza e senza mai fermarsi</strong> ({num(data.potenzaMegawatt, 1)} megawatt),
          per emettere tanta energia quanta ne portano le onde di un terremoto. Ogni tempo è circa 32 volte il
          precedente: la scala delle barre è logaritmica. È solo un paragone: le onde radio di HAARP vanno verso l’alto, non nelle
          rocce.
        </>
      }
      source="HAARP, University of Alaska Fairbanks (potenza); Kanamori (1977) per l’energia"
      sourceHref={data.haarpUrl}
      table={
        <>
          <table>
            <caption>Energia delle onde sismiche e tempo a {num(data.potenzaMegawatt, 1)} megawatt</caption>
            <thead>
              <tr>
                <th scope="col">Magnitudo momento</th>
                <th scope="col">Energia (miliardi di joule)</th>
                <th scope="col">Tempo</th>
              </tr>
            </thead>
            <tbody>
              {data.righe.map((r) => (
                <tr key={r.mw}>
                  <th scope="row">{r.mw}</th>
                  <td>{num(r.joule / 1e9)}</td>
                  <td>{tempo(r.secondi)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Calcolo nostro, con la formula di <ExternalLink href={data.energiaDoi}>Kanamori (1977)</ExternalLink>: log₁₀ E =
            1,5 Mw + 4,8 (E in joule). L’energia accumulata sulla faglia è ancora più grande di quella che parte con le
            onde.
          </p>
        </>
      }
    >
      <ul className="hbars hbars--wide-label" aria-label="Tempo di trasmissione necessario per magnitudo">
        {data.righe.map((r) => (
          <li key={r.mw}>
            <span>Terremoto Mw {r.mw}</span>
            <span className="hbars__value">{tempo(r.secondi)}</span>
            <span className="hbars__track" aria-hidden="true">
              <span style={{ width: `${larghezza(r.secondi)}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}
