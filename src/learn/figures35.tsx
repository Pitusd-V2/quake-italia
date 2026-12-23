/**
 * Figura dell'articolo «Il Vesuvio: cosa prevede il piano di emergenza».
 * Dati: elenco della zona rossa e gemellaggi del Dipartimento della Protezione Civile (CC BY 4.0), posizioni dei
 * comuni dal DBMI15 (INGV, CC BY 4.0), coste di Natural Earth; preparati da scripts/build-vesuvio-data.mjs.
 * Il percorso dell'evacuazione è uno schema nostro sul testo della pagina del Dipartimento.
 */
import { useId, useState } from 'react';
import { useWidth } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/vesuvio.json';

type Vista = 'comuni' | 'percorso';
type Comune = { nome: string; regione: string; parte: string | null; luogo: [number, number] };

const COMUNI = dati.comuni as unknown as Comune[];
const Q = { minLon: 14.23, maxLon: 14.62, minLat: 40.715, maxLat: 40.955 };

const nella = (regione: string) =>
  regione === 'Lazio' ? 'nel Lazio' : regione === 'Marche' ? 'nelle Marche' : `in ${regione}`;

/** Le tappe, nell'ordine in cui le descrive la pagina del piano. */
const TAPPE = [
  {
    dove: 'Nel tuo Comune',
    nome: 'Aree di attesa',
    testo: 'Sono indicate dal piano di protezione civile di ogni Comune. Qui si aspetta il trasporto organizzato.',
  },
  {
    dove: 'Subito fuori dalla zona rossa',
    nome: 'Aree di incontro',
    testo: 'Ci si arriva con i pullman messi a disposizione dalla Regione Campania.',
  },
  {
    dove: 'Nella Regione gemellata',
    nome: 'Punti di prima accoglienza',
    testo: 'Ci si arriva in pullman, treno o nave, secondo la destinazione.',
  },
];

export function VesuvioSection() {
  const id = useId();
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('comuni');
  const [scelto, setScelto] = useState('Portici');
  const larghezza = Math.min(width, 520);

  const K = Math.cos((((Q.minLat + Q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((Q.maxLon - Q.minLon) * K);
  const mh = (Q.maxLat - Q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - Q.minLon) * K * s;
  const my = (lat: number) => PAD + (Q.maxLat - lat) * s;
  const barra = (5 / 111.2) * s;
  const comune = COMUNI.find((c) => c.nome === scelto)!;
  const [cla, clo] = dati.cratere;
  const [sla, slo] = comune.luogo;
  // Il nome sta sopra il punto, centrato, senza uscire dai bordi: di lato coprirebbe il cratere o gli altri punti.
  const mezzo = comune.nome.length * 3.7;
  const nomeX = Math.min(larghezza - mezzo - 2, Math.max(mezzo + 2, mx(slo)));

  return (
    <Figure
      title={vista === 'comuni' ? 'La zona rossa e chi la accoglierebbe' : 'Il percorso previsto per chi parte'}
      caption={
        vista === 'comuni' ? (
          <>
            <strong>Ogni punto</strong> è uno dei {COMUNI.length} comuni della zona rossa, disegnato nel suo centro
            abitato: <strong>non sono i confini della zona</strong>. I punti vuoti sono i comuni compresi solo in parte.
            Scegli un comune per vedere la Regione o Provincia autonoma gemellata. Il triangolo è il cratere.
          </>
        ) : (
          <>
            <strong>Schema nostro</strong> sul testo del piano, per chi sceglie la sistemazione offerta dallo Stato. Il piano è costruito per portare fuori dalla zona rossa
            circa {dati.abitanti.toLocaleString('it-IT')} persone in {dati.ore} ore. Si esce dalla zona rossa da uscite
            stradali stabilite, i «cancelli»; chi usa un mezzo proprio va poi direttamente al punto di prima accoglienza.
          </>
        )
      }
      source="Dipartimento della Protezione Civile (CC BY 4.0); posizioni dei comuni dal DBMI15, INGV (CC BY 4.0); coste Natural Earth"
      sourceHref={dati.pagina}
      table={
        <>
          <table>
            <caption>I comuni della zona rossa e le Regioni gemellate</caption>
            <thead>
              <tr>
                <th scope="col">Comune</th>
                <th scope="col">Regione o Provincia autonoma</th>
              </tr>
            </thead>
            <tbody>
              {COMUNI.map((c) => (
                <tr key={c.nome}>
                  <th scope="row">
                    {c.nome}
                    {c.parte ? ` (${c.parte})` : ''}
                  </th>
                  <td>{c.regione}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Dati ricopiati il {dati.scaricato} dalla{' '}
            <ExternalLink href={dati.pagina}>pagina del piano</ExternalLink>. Il piano può essere aggiornato:
            fanno fede il tuo Comune, la Regione Campania e la Protezione Civile.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'comuni', label: 'Chi accoglie chi' },
          { value: 'percorso', label: 'Il percorso' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'comuni' ? (
        <>
          <div className="field">
            <label htmlFor={`${id}-comune`} className="field__label">
              Scegli un comune
            </label>
            <select id={`${id}-comune`} className="input" value={scelto} onChange={(e) => setScelto(e.target.value)}>
              {COMUNI.map((c) => (
                <option key={c.nome} value={c.nome}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
          <p aria-live="polite">
            <strong>{comune.nome}</strong>
            {comune.parte ? ` (${comune.parte})` : ''}: chi è nella zona rossa e sceglie la sistemazione offerta dallo Stato sarebbe accolto{' '}
            <strong>{nella(comune.regione)}</strong>.
          </p>
          <div ref={ref} className="learn-chart learn-map">
            {width > 0 && (
              <svg
                width={larghezza}
                height={mh}
                role="img"
                aria-label={`Mappa intorno al Vesuvio con i ${COMUNI.length} comuni della zona rossa; evidenziato ${comune.nome}.`}
              >
                {(dati.coste as unknown as [number, number][][]).map((c, k) => (
                  <path
                    key={k}
                    d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('')}
                    className="learn-map__coast"
                  />
                ))}
                <path d={`M${mx(clo)},${my(cla) - 9}l9,15h-18z`} fill="var(--text)" />
                {COMUNI.map((c) => {
                  const [la, lo] = c.luogo;
                  return (
                    // Il tocco sulla mappa è una scorciatoia: la scelta accessibile è il menu qui sopra.
                    <g key={c.nome} onClick={() => setScelto(c.nome)} style={{ cursor: 'pointer' }}>
                      <circle cx={mx(lo)} cy={my(la)} r={9} fill="transparent" />
                      <circle
                        cx={mx(lo)}
                        cy={my(la)}
                        r={4}
                        fill={c.parte ? 'var(--surface)' : 'var(--chart-2)'}
                        stroke="var(--chart-2)"
                        strokeWidth={1.8}
                      />
                    </g>
                  );
                })}
                <circle cx={mx(slo)} cy={my(sla)} r={8} fill="none" stroke="var(--text)" strokeWidth={2.5} />
                <text
                  x={nomeX}
                  y={my(sla) - 13}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  fill="var(--text)"
                  stroke="var(--surface)"
                  strokeWidth={4}
                  paintOrder="stroke"
                >
                  {comune.nome}
                </text>
                <path d={`M${PAD + 2},${mh - 14}v6h${barra}v-6`} fill="none" stroke="var(--text)" strokeWidth={1.5} />
                <text x={PAD + 2 + barra / 2} y={mh - 13} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
                  5 km
                </text>
              </svg>
            )}
          </div>
        </>
      ) : (
        <ol>
          {TAPPE.map((t) => (
            <li key={t.nome}>
              <strong>{t.nome}</strong> · {t.dove}
              <br />
              {t.testo}
            </li>
          ))}
        </ol>
      )}
    </Figure>
  );
}
