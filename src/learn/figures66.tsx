/**
 * Figura dell'articolo sulla classe di rischio sismico: le due tabelle delle Linee guida (DM 58/2017, allegato A,
 * tabelle 1 e 2), ricopiate come sono. Non sono dati e non è un calcolatore: la classe di un edificio la attribuisce un
 * professionista. Soglie lette il 2 gennaio 2027 sul PDF del Ministero collegato sotto.
 */
import { Figure } from './figures';

const ALLEGATO_A = 'https://www.mit.gov.it/nfsmitgov/files/media/normativa/2020-01/Allegato%20A.pdf';

/** Tabella 1: Perdita annuale media attesa (PAM), in percentuale del costo di ricostruzione. */
const PAM: [classe: string, soglia: string][] = [
  ['A+', '0,50% o meno'],
  ['A', 'oltre 0,50%, fino a 1,0%'],
  ['B', 'oltre 1,0%, fino a 1,5%'],
  ['C', 'oltre 1,5%, fino a 2,5%'],
  ['D', 'oltre 2,5%, fino a 3,5%'],
  ['E', 'oltre 3,5%, fino a 4,5%'],
  ['F', 'oltre 4,5%, fino a 7,5%'],
  ['G', '7,5% o più'],
];

/** Tabella 2: indice di sicurezza per la vita (IS-V). Qui le classi sono sette: la G non c'è. */
const ISV: [classe: string, soglia: string][] = [
  ['A+', 'oltre 100%'],
  ['A', 'da 80% a meno di 100%'],
  ['B', 'da 60% a meno di 80%'],
  ['C', 'da 45% a meno di 60%'],
  ['D', 'da 30% a meno di 45%'],
  ['E', 'da 15% a meno di 30%'],
  ['F', '15% o meno'],
];

function Tabella({ titolo, misura, righe }: { titolo: string; misura: string; righe: [string, string][] }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption>{titolo}</caption>
        <thead>
          <tr>
            <th scope="col">Classe</th>
            <th scope="col">{misura}</th>
          </tr>
        </thead>
        <tbody>
          {righe.map(([classe, soglia]) => (
            <tr key={classe}>
              <th scope="row">{classe}</th>
              <td>{soglia}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ClassiRischioSection() {
  return (
    <Figure
      title="Le soglie delle classi di rischio, come le fissa il decreto"
      caption={
        <>
          Ogni tabella dà una classe, e <strong>la classe di rischio dell’edificio è la peggiore delle due</strong>. Le
          classi vanno da A+ (rischio più basso) a G. Queste tabelle sono del metodo «convenzionale». I due numeri li
          calcola un professionista: <strong>da qui non si ricava la classe della propria casa</strong>.
        </>
      }
      source="Ministero delle Infrastrutture e dei Trasporti, DM 58/2017, allegato A «Linee guida», tabelle 1 e 2"
      sourceHref={ALLEGATO_A}
    >
      <div className="stack-sm">
        <Tabella titolo="1. Perdite economiche: la media di ogni anno (PAM)" misura="PAM, sul costo di ricostruzione" righe={PAM} />
        <Tabella titolo="2. Sicurezza per la vita (indice IS-V)" misura="IS-V" righe={ISV} />
      </div>
    </Figure>
  );
}
