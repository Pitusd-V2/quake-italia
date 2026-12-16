/**
 * Figura dell'articolo «Le faglie attive d’Italia».
 * Dati: sorgenti sismogenetiche del DISS 3.3.1 (INGV, CC BY 4.0) e terremoti di magnitudo momento 5,5 o più del
 * catalogo CPTI15 v4.0 (INGV, CC BY 4.0), preparati da scripts/build-faglie-attive-data.mjs; coste di Natural Earth
 * (le stesse della mappa delle faglie).
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/faglie-attive.json';
import faglieData from '../data/learn/faglie.json';
import { formatInt } from '../lib/format';

type Punto = [number, number];
type Livello = 'composite' | 'individuali' | 'dibattute';
type Tipo = 'inversa' | 'normale' | 'trascorrente';
type Sorgente = { id: string; nome: string; livello: Livello; tipo: Tipo | null; contorno: Punto[][] };
type Terremoto = { anno: number; area: string; mw: number; lat: number; lon: number; km: number };

/** Gli stessi colori della mappa di «Le faglie»: blu normali, arancione inverse, verde trascorrenti. */
const COLORE: Record<Tipo, string> = { normale: 'var(--chart-1)', inversa: 'var(--chart-2)', trascorrente: 'var(--chart-3)' };
const SORGENTI = dati.sorgenti as unknown as Sorgente[];
const TERREMOTI = dati.terremoti as unknown as Terremoto[];
const { riquadro, statistiche, criteri } = dati;
const SOGLIA_KM = criteri.sogliaKm[1];

const K = Math.cos((42 * Math.PI) / 180); // i gradi di longitudine sono più corti di quelli di latitudine
const dec = (v: number, cifre = 1) => v.toFixed(cifre).replace('.', ',');
const raggio = (mw: number) => 2 + (mw - 5.5) * 4;

export function FaglieAttiveSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const mw = Math.min(width, 560);
  const PAD = 8;
  const s = (mw - 2 * PAD) / ((riquadro.maxLon - riquadro.minLon) * K);
  const mh = (riquadro.maxLat - riquadro.minLat) * s + 2 * PAD;
  const x = (lon: number) => PAD + (lon - riquadro.minLon) * K * s;
  const y = (lat: number) => PAD + (riquadro.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('');
  // Prima le sorgenti più grandi, poi le più piccole: restano tutte visibili.
  const ordinate = [...SORGENTI].sort((a, b) => (a.livello === 'composite' ? 0 : 1) - (b.livello === 'composite' ? 0 : 1));
  const punti = [...TERREMOTI].sort((a, b) => a.mw - b.mw);

  return (
    <Figure
      title="Le sorgenti del DISS e i terremoti forti del passato"
      caption={
        <>
          <strong>Le forme colorate</strong> sono le sorgenti sismogenetiche del DISS, la banca dati dell’INGV: ognuna è la
          proiezione in superficie di una faglia, o di un tratto di faglia, in grado di generare terremoti di magnitudo
          superiore a 5,5. Il colore dice il tipo di movimento (arancione, un blocco sale sull’altro; blu, due blocchi si
          allontanano; verde, scorrono di lato). Le aree tratteggiate sono sorgenti <strong>dibattute</strong>: proposte
          negli studi, ma non ancora inserite dal DISS tra le sorgenti composite o individuali. <strong>I cerchi</strong> sono i {dati.statistiche.terremoti} terremoti di
          magnitudo momento 5,5 o più del catalogo storico CPTI15, dal {criteri.anni[0]} al {criteri.anni[1]}; quelli
          vuoti sono a più di {SOGLIA_KM} km da ogni sorgente. Le forme sono un <strong>modello</strong> ricostruito dagli
          studiosi, non faglie viste in superficie, e gli epicentri dei terremoti antichi hanno un margine di errore che va da
          pochi chilometri, per molti terremoti a terra, a decine di chilometri in mare. Prima del 1780 circa il catalogo
          non è completo per le scosse tra 5,5 e 6. Molte sorgenti sono state disegnate proprio a partire da questi terremoti: che
          coincidano non è una prova. Nel DISS ci sono anche zone fuori dall’Italia, che il catalogo italiano non
          copre.
        </>
      }
      source="DISS 3.3.1 (DISS Working Group, 2025) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dissDoi}
      table={
        <>
          <table>
            <caption>Quanto sono vicini i terremoti forti alle sorgenti del DISS</caption>
            <thead>
              <tr>
                <th scope="col">Distanza dall’epicentro alla sorgente più vicina</th>
                <th scope="col">Terremoti di Mw 5,5 o più</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Dentro il contorno di una sorgente</td>
                <td>{formatInt(statistiche.dentro)}</td>
              </tr>
              <tr>
                <td>Entro {criteri.sogliaKm[0]} km</td>
                <td>{formatInt(statistiche.entro10)}</td>
              </tr>
              <tr>
                <td>Entro {SOGLIA_KM} km</td>
                <td>{formatInt(statistiche.entro25)}</td>
              </tr>
              <tr>
                <td>A più di {SOGLIA_KM} km</td>
                <td>{formatInt(statistiche.oltre25)}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Le sorgenti nel riquadro: {statistiche.sorgenti.composite} composite, {statistiche.sorgenti.individuali}{' '}
            individuali e {statistiche.sorgenti.dibattute} dibattute. I terremoti a più di {SOGLIA_KM} km da ogni sorgente:{' '}
            {statistiche.lontane.map((l) => `${l.anno}, ${l.area}, Mw ${dec(l.mw, 2)}`).join('; ')}. Le distanze sono
            calcolate da noi, in chilometri su una proiezione piana locale, dall’epicentro al contorno della sorgente più
            vicina. Dati scaricati il {dati.scaricato}:{' '}
            <ExternalLink href={dati.richieste.composite}>sorgenti composite</ExternalLink>, catalogo{' '}
            <ExternalLink href={dati.cptiDoi}>CPTI15</ExternalLink>.
          </p>
        </>
      }
    >
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={mw}
            height={mh}
            role="img"
            aria-label={`Mappa dell’Italia con le sorgenti sismogenetiche del DISS e i ${statistiche.terremoti} terremoti di magnitudo 5,5 o più dal 1600: ${statistiche.dentro} cadono dentro una sorgente, ${statistiche.entro25} entro ${SOGLIA_KM} km; gli altri ${statistiche.oltre25} sono più lontani (scosse profonde sotto il Tirreno, in mare e nelle Alpi occidentali). Analisi nostra, non una prova.`}
          >
            {faglieData.coste.map((c, k) => (
              <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
            ))}
            {ordinate.map((src) => (
              <g key={src.id}>
                {src.contorno.map((c, k) =>
                  src.livello === 'dibattute' ? (
                    <path key={k} d={`${linea(c)}Z`} fill="none" stroke="var(--text-muted)" strokeWidth={1} strokeDasharray="3 2">
                      <title>{`${src.nome} (dibattuta)`}</title>
                    </path>
                  ) : (
                    <path
                      key={k}
                      d={`${linea(c)}Z`}
                      fill={COLORE[src.tipo ?? 'trascorrente']}
                      fillOpacity={src.livello === 'individuali' ? 0.5 : 0.28}
                      stroke={COLORE[src.tipo ?? 'trascorrente']}
                      strokeWidth={0.7}
                    >
                      <title>{src.nome}</title>
                    </path>
                  ),
                )}
              </g>
            ))}
            {punti.map((p, k) => {
              const lontano = p.km > SOGLIA_KM;
              return (
                <circle
                  key={k}
                  cx={x(p.lon)}
                  cy={y(p.lat)}
                  r={raggio(p.mw)}
                  fill={lontano ? 'none' : 'var(--text)'}
                  fillOpacity={lontano ? 0 : 0.35}
                  stroke="var(--text)"
                  strokeWidth={lontano ? 1.4 : 0.6}
                >
                  <title>{`${p.anno}, ${p.area}: magnitudo ${dec(p.mw, 1)}, a ${dec(p.km, 0)} km dalla sorgente più vicina`}</title>
                </circle>
              );
            })}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        <LegendItem kind="bar" color="var(--chart-2)">
          Faglia inversa
        </LegendItem>
        <LegendItem kind="bar" color="var(--chart-1)">
          Faglia normale
        </LegendItem>
        <LegendItem kind="bar" color="var(--chart-3)">
          Faglia trascorrente
        </LegendItem>
        <LegendItem kind="line" color="var(--text-muted)">
          Sorgente dibattuta
        </LegendItem>
        <LegendItem kind="dot" color="var(--text)">
          Terremoto Mw 5,5 o più
        </LegendItem>
      </p>
    </Figure>
  );
}
