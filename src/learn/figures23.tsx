/**
 * Figura dell'articolo «La mappa di pericolosità».
 * Dati: mappa di pericolosità sismica MPS04 (INGV, 2004) e MPS19 (INGV, 2019, Zenodo), CC BY 4.0, portate su celle di
 * 0,1° da scripts/build-pericolosita-data.mjs; coste di Natural Earth (le stesse della mappa delle faglie).
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/pericolosita.json';
import faglieData from '../data/learn/faglie.json';

type Vista = 'mps04' | 'mps19' | 'diff';
type Punto = [number, number];
/** [colonna, riga, MPS04 (−1 se manca), MPS19] in millesimi di g. */
type Cella = [number, number, number, number];

const CELLE = dati.celle as unknown as Cella[];
const { riquadro, statistiche, luoghi, cellaGradi, sogliaG } = dati;
const K = Math.cos((42 * Math.PI) / 180); // i gradi di longitudine sono più corti di quelli di latitudine

/** Sei gradini di accelerazione (g): la scala è la stessa per le due mappe, così si possono confrontare. */
const GRADINI = [
  { da: 0, a: 0.05, nome: 'meno di 0,05 g', mix: 8 },
  { da: 0.05, a: 0.1, nome: '0,05–0,10 g', mix: 24 },
  { da: 0.1, a: 0.15, nome: '0,10–0,15 g', mix: 42 },
  { da: 0.15, a: 0.2, nome: '0,15–0,20 g', mix: 62 },
  { da: 0.2, a: 0.25, nome: '0,20–0,25 g', mix: 82 },
  { da: 0.25, a: 9, nome: '0,25 g o più', mix: 100 },
];
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;
const gradino = (milli: number) => GRADINI.findIndex((s) => milli / 1000 >= s.da && milli / 1000 < s.a);

const dec = (v: number, cifre = 2) => v.toFixed(cifre).replace('.', ',');
const pct = (v: number) => String(v).replace('.', ',');
const soglia = Math.round(sogliaG * 1000);

function classeDiff(c: Cella): 'piu' | 'meno' | 'uguale' | 'manca' {
  if (c[2] < 0) return 'manca';
  const d = c[3] - c[2];
  return d > soglia ? 'piu' : d < -soglia ? 'meno' : 'uguale';
}
/** Celle senza dati nel 2004: un lilla chiaro, diverso dal grigio di «quasi uguale». */
const SENZA_DATI = 'color-mix(in srgb, var(--chart-3) 28%, var(--surface))';
const COLORE_DIFF = {
  piu: 'var(--chart-2)',
  meno: 'var(--chart-1)',
  uguale: 'color-mix(in srgb, var(--chart-axis) 22%, var(--surface))',
};

export function PericolositaSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('mps04');
  const mw = Math.min(width, 560);
  const PAD = 4;
  const s = (mw - 2 * PAD) / ((riquadro.maxLon - riquadro.minLon) * K);
  const mh = (riquadro.maxLat - riquadro.minLat) * s + 2 * PAD;
  const x = (lon: number) => PAD + (lon - riquadro.minLon) * K * s;
  const y = (lat: number) => PAD + (riquadro.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('');
  const w = cellaGradi * K * s;
  const h = cellaGradi * s;

  const riempimento = (c: Cella): string => {
    if (vista === 'diff') {
      const k = classeDiff(c);
      return k === 'manca' ? SENZA_DATI : COLORE_DIFF[k];
    }
    const v = vista === 'mps04' ? c[2] : c[3];
    return v < 0 ? SENZA_DATI : colore(GRADINI[gradino(v)].mix);
  };

  const etichetta =
    vista === 'mps04'
      ? 'la mappa del 2004 (MPS04)'
      : vista === 'mps19'
        ? 'la mappa del 2019 (MPS19)'
        : 'dove la mappa del 2019 è più alta o più bassa di quella del 2004';

  return (
    <Figure
      title="La mappa del 2004 e quella del 2019, a confronto"
      caption={
        <>
          <strong>Ogni quadratino</strong> è un’area di circa 8 per 11 km. <strong>Il colore</strong> dice quanto forte può
          scuotere il terreno, su roccia, con una probabilità su dieci di essere superato in 50 anni: più intenso, più forte
          (la grandezza è l’accelerazione di picco, in frazioni di g). <strong>Le due mappe</strong> rispondono alla stessa
          domanda, ma la seconda è stata ricalcolata da capo con dati, faglie e formule più recenti. «Cosa è cambiato» mette
          ogni area in una di tre classi: nel 2019 il valore è più alto, più basso o quasi uguale (entro {dec(sogliaG)} g).{' '}
          <strong>Non è un confronto alla pari.</strong> I metodi sono diversi. Per il 2004 il file dà il valore centrale (il
          50° percentile, spiegato nell’articolo); per il 2019 dà la media. Il 2004 misura la più forte delle due direzioni
          orizzontali del moto, il 2019 una media delle due, che non la supera mai: per questo «più basso nel 2019» non vuol
          dire meno pericoloso. La Sardegna e alcune celle di confine sulle Alpi non hanno dati per il 2004. Il confronto è
          solo un’indicazione. Colori e confini sono nostri (analisi di Quake Italia): non fanno parte delle mappe ufficiali.
        </>
      }
      source="MPS04 (Gruppo di Lavoro MPS, 2004) e MPS19 (Meletti e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.mps19.doi}
      table={
        <>
          <table>
            <caption>Quanto cambia tra la mappa del 2004 e quella del 2019</caption>
            <thead>
              <tr>
                <th scope="col">Nel 2019 rispetto al 2004</th>
                <th scope="col">Quota delle aree confrontabili</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Più alta di oltre {dec(sogliaG)} g</td>
                <td>{pct(statistiche.piuAlta2019.quotaPercento)}%</td>
              </tr>
              <tr>
                <td>Più bassa di oltre {dec(sogliaG)} g</td>
                <td>{pct(statistiche.piuBassa2019.quotaPercento)}%</td>
              </tr>
              <tr>
                <td>Quasi uguale</td>
                <td>{pct(statistiche.quasiUguale.quotaPercento)}%</td>
              </tr>
            </tbody>
          </table>
          <table>
            <caption>I valori di alcuni luoghi, nel punto della griglia più vicino (g, su roccia)</caption>
            <thead>
              <tr>
                <th scope="col">Luogo</th>
                <th scope="col">Mappa del 2004: valore centrale (da 16° a 84° percentile)</th>
                <th scope="col">Mappa del 2019: media (da 16° a 84° percentile)</th>
              </tr>
            </thead>
            <tbody>
              {luoghi.map((l) => (
                <tr key={l.nome}>
                  <td>{l.nome}</td>
                  <td>{l.mps04 ? `${dec(l.mps04.centrale)} (${dec(l.mps04.p16)}–${dec(l.mps04.p84)})` : 'senza dati'}</td>
                  <td>{`${dec(l.mps19.media)} (${dec(l.mps19.p16)}–${dec(l.mps19.p84)})`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Le aree confrontabili sono {statistiche.celleConfrontabili} celle di {pct(cellaGradi)}° su terra o a meno di{' '}
            {dati.margineCostaKm} km dalla costa. Le due mappe hanno griglie diverse: per ogni cella abbiamo preso il valore
            medio dei suoi punti. Il valore più alto di un singolo punto è {dec(statistiche.massimoNodoMps04, 3)} g per il 2004 e{' '}
            {dec(statistiche.massimoNodoMps19, 3)} g (media) per il 2019. Le due mappe sono molto simili nel disegno
            (coefficiente di correlazione {dec(statistiche.correlazione, 2)}: 1 vorrebbe dire che salgono e scendono sempre
            insieme). Dati scaricati il {dati.scaricato}:{' '}
            <ExternalLink href={dati.mps19.doi}>MPS19 su Zenodo</ExternalLink>,{' '}
            <ExternalLink href={dati.mps04.doi}>MPS04 sul sito dell’INGV</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare sulla mappa"
        options={[
          { value: 'mps04', label: 'Mappa del 2004' },
          { value: 'mps19', label: 'Mappa del 2019' },
          { value: 'diff', label: 'Cosa è cambiato' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={mw}
            height={mh}
            role="img"
            aria-label={`Mappa dell’Italia: ${etichetta}. ${
              vista === 'diff'
                ? `Nel ${pct(statistiche.quasiUguale.quotaPercento)}% delle aree confrontabili le due mappe sono quasi uguali; nel ${pct(statistiche.piuBassa2019.quotaPercento)}% la mappa del 2019 è più bassa e nel ${pct(statistiche.piuAlta2019.quotaPercento)}% più alta.`
                : vista === 'mps04'
                  ? 'I valori più alti sono in Calabria e nella Sicilia sud-orientale; la Sardegna è senza dati.'
                  : 'I valori più alti sono sull’Etna e nell’Appennino umbro-marchigiano; la Sardegna ha i più bassi.'
            }`}
          >
            {CELLE.map((c) => (
              <rect
                key={`${c[0]},${c[1]}`}
                x={x(c[0] * cellaGradi).toFixed(1)}
                y={y((c[1] + 1) * cellaGradi).toFixed(1)}
                width={(w + 0.6).toFixed(1)}
                height={(h + 0.6).toFixed(1)}
                fill={riempimento(c)}
              />
            ))}
            {faglieData.coste.map((c, k) => (
              <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
            ))}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'diff' ? (
          <>
            <LegendItem kind="bar" color={COLORE_DIFF.piu}>
              Più alta nel 2019
            </LegendItem>
            <LegendItem kind="bar" color={COLORE_DIFF.meno}>
              Più bassa nel 2019
            </LegendItem>
            <LegendItem kind="bar" color={COLORE_DIFF.uguale}>
              Quasi uguale
            </LegendItem>
          </>
        ) : (
          GRADINI.map((g) => (
            <LegendItem key={g.nome} kind="bar" color={colore(g.mix)}>
              {g.nome}
            </LegendItem>
          ))
        )}
        {vista !== 'mps19' && (
          <LegendItem kind="bar" color={SENZA_DATI}>
            Senza dati nel 2004 (Sardegna e alcune celle alpine)
          </LegendItem>
        )}
      </p>
    </Figure>
  );
}
