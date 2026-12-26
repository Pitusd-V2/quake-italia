/**
 * Figura dell'articolo sulla fibra ottica: lo stesso terremoto su un cavo e su un geofono, sull'Etna.
 * Dati: scripts/build-fibra-data.mjs (Jousset e altri 2022, GFZ Data Services, CC BY 4.0; terremoto INGV).
 */
import { useState } from 'react';
import data from '../data/learn/fibra.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'confronto' | 'cavo';

const W = 320;
const [SINISTRA, DESTRA] = [6, 8];
const t = (s: number) => SINISTRA + (s / data.secondi) * (W - SINISTRA - DESTRA);
const linea = (v: number[], centro: number, alto: number) =>
  v.map((a, i) => `${i ? 'L' : 'M'}${t(i / data.hz).toFixed(1)},${(centro - (a / 100) * alto).toFixed(1)}`).join('');
const num = (v: number) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });
const TACCHE = Array.from({ length: data.secondi / 4 + 1 }, (_, i) => i * 4);

/** Le righe verticali dei secondi e le loro scritte: uguali nelle due viste. */
function Tempi({ alto }: { alto: number }) {
  return (
    <>
      {TACCHE.map((s) => (
        <g key={s}>
          <line x1={t(s)} y1="4" x2={t(s)} y2={alto - 28} stroke="var(--border)" />
          <text x={t(s)} y={alto - 16} textAnchor={s === 0 ? 'start' : s === data.secondi ? 'end' : 'middle'} fontSize="10" fill="var(--text)">
            {s} s
          </text>
        </g>
      ))}
      <text x={W / 2} y={alto - 3} textAnchor="middle" fontSize="10" fill="var(--text-muted)">
        secondi dopo il terremoto
      </text>
    </>
  );
}

export function FibraEtnaSection() {
  const [vista, setVista] = useState<Vista>('confronto');
  const { terremoto, sismometro, vicino, lungoIlCavo } = data;
  const scossa = `magnitudo ${num(terremoto.magnitudo)} (${terremoto.tipo}), a circa ${data.distanzaKm} km`;
  const passo = 34;
  const altoCavo = lungoIlCavo.length * passo + 48;

  return (
    <Figure
      title="Lo stesso terremoto, sul cavo e sul geofono"
      caption={
        <>
          Etna, 12 settembre 2018: una scossa di {scossa}. Il cavo era steso apposta per l’esperimento.{' '}
          {vista === 'confronto' ? (
            <>
              <strong>Sopra</strong> un geofono, un piccolo sensore che misura le vibrazioni del suolo; <strong>sotto</strong> il punto del cavo accanto. Misurano cose diverse:
              confronta quando arrivano le oscillazioni, non quanto sono grandi.
            </>
          ) : (
            <>
              Ogni riga è un punto dello stesso cavo, in ordine: 12 dei {data.canali} disponibili. Nell’ultima parte il cavo
              torna indietro, e le ultime righe ripassano su luoghi già visti. Ogni traccia ha la stessa altezza.
            </>
          )}
        </>
      }
      source="Jousset e altri (2022), GFZ Data Services, CC BY 4.0; terremoto dal catalogo INGV"
      sourceHref={data.doi}
      table={
        <>
          <table>
            <caption>Che cosa si vede nella figura</caption>
            <tbody>
              <tr>
                <th scope="row">Terremoto</th>
                <td>
                  12 settembre 2018, {terremoto.ora.slice(11)} UTC, {terremoto.luogo}, {scossa}, profondo {num(terremoto.profondita)} km
                </td>
              </tr>
              <tr>
                <th scope="row">Cavo</th>
                <td>{data.canali} punti di misura registrati lungo la fibra</td>
              </tr>
              <tr>
                <th scope="row">Geofono</th>
                <td>stazione {sismometro.stazione}, movimento verticale</td>
              </tr>
            </tbody>
          </table>
          <p>
            Il calcolo è nostro: abbiamo tenuto le vibrazioni tra 2 e 15 al secondo e portato ogni traccia alla stessa
            altezza. Dati scaricati il {data.scaricato}: <ExternalLink href={data.doi}>la raccolta su GFZ</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Come guardare"
        options={[
          { value: 'confronto', label: 'Cavo e geofono' },
          { value: 'cavo', label: 'Lungo il cavo' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'confronto' ? (
        <svg
          viewBox={`0 0 ${W} 196`}
          className="diagram"
          role="img"
          aria-label={`Due tracce dello stesso terremoto: il geofono e il punto del cavo accanto restano quasi fermi nei primi secondi, poi oscillano insieme.`}
        >
          <Tempi alto={196} />
          <text x={SINISTRA} y="14" fontSize="12" fontWeight="700" fill="var(--text)">
            Geofono
          </text>
          <path d={linea(sismometro.v, 46, 28)} fill="none" stroke="var(--text)" strokeWidth="0.8" />
          <text x={SINISTRA} y="92" fontSize="12" fontWeight="700" fill="var(--text)">
            Cavo in fibra ottica
          </text>
          <path d={linea(vicino.v, 130, 34)} fill="none" stroke="var(--chart-2)" strokeWidth="0.8" />
        </svg>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${altoCavo}`}
          className="diagram"
          role="img"
          aria-label={`Dodici punti lungo il cavo: il terremoto compare in tutte le tracce, con forme un po’ diverse da un punto all’altro.`}
        >
          <Tempi alto={altoCavo} />
          {lungoIlCavo.map((c, i) => (
            <path key={c.canale} d={linea(c.v, 20 + i * passo, 16)} fill="none" stroke="var(--chart-2)" strokeWidth="0.7" />
          ))}
        </svg>
      )}
    </Figure>
  );
}
