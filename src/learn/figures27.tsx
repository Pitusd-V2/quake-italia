/**
 * Figura dell'articolo «1908, Messina e Reggio Calabria».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 (INGV, CC BY 4.0) e variazioni di quota misurate
 * dall'Istituto Geografico Militare (Loperfido 1909) nel file ESM1 di Meschis e altri (2019, CC BY 4.0), preparati da
 * scripts/build-messina1908-data.mjs; coste di Natural Earth in scala 1:10 milioni, ritagliate dallo stesso script. Nessun modello di
 * faglia: si vedono solo i gradi e le misure.
 */
import { useState } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/messina1908.json';

type Vista = 'effetti' | 'suolo';
type Inquadratura = 'vicino' | 'ampio';
type Punto = [number, number];
/** [latitudine, longitudine, classe] */
type Osservazione = [number, number, number];
/** [latitudine, longitudine, variazione in cm, 1 se lo studio l'ha tolto dal modello] */
type Misura = [number, number, number, number];
type Riquadro = { minLon: number; maxLon: number; minLat: number; maxLat: number };

const PUNTI = dati.intensita as unknown as Osservazione[];
const MISURE = dati.livellazione.valori as unknown as Misura[];
const NOMI_CLASSI = Object.keys(dati.perGrado);
const PER_GRADO = dati.perGrado as Record<string, number>;
const { livellazione } = dati;

const RIQUADRI: Record<Inquadratura, Riquadro> = {
  vicino: { minLon: 15.2, maxLon: 16.15, minLat: 37.85, maxLat: 38.5 },
  ampio: {
    minLon: Math.min(...PUNTI.map((p) => p[1])) - 0.2,
    maxLon: Math.max(...PUNTI.map((p) => p[1])) + 0.2,
    minLat: Math.min(...PUNTI.map((p) => p[0])) - 0.15,
    maxLat: Math.max(...PUNTI.map((p) => p[0])) + 0.15,
  },
};
const RIQUADRO_SUOLO: Riquadro = { minLon: 15.34, maxLon: 16.08, minLat: 37.88, maxLat: 38.47 };

/** Gradi: dalla classe più alta alla più bassa; colore e grandezza insieme. L'ultima (senza grado) è un cerchio vuoto. */
const STILI = [
  { mix: 100, r: 5 },
  { mix: 78, r: 4.2 },
  { mix: 55, r: 3.6 },
  { mix: 34, r: 3 },
  { mix: 18, r: 2.6 },
  { mix: 0, r: 2.6 },
];
const SENZA = STILI.length - 1;
const colore = (mix: number) => `color-mix(in srgb, var(--chart-2) ${mix}%, var(--surface))`;

/** Variazioni di quota: la prima classe che vale. Blu = abbassato, arancio = alzato, grigio = quasi fermo. */
const QUOTE = [
  { nome: 'abbassato di 50 cm o più', vale: (cm: number) => cm <= -50, colore: 'var(--chart-1)', r: 6.5 },
  { nome: 'abbassato di 20-49 cm', vale: (cm: number) => cm <= -20, colore: 'color-mix(in srgb, var(--chart-1) 62%, var(--surface))', r: 5 },
  { nome: 'abbassato di 5-19 cm', vale: (cm: number) => cm <= -5, colore: 'color-mix(in srgb, var(--chart-1) 34%, var(--surface))', r: 3.8 },
  { nome: 'cambiato di meno di 5 cm', vale: (cm: number) => cm < 5, colore: 'var(--text-muted)', r: 2.6 },
  { nome: 'alzato di 5 cm o più', vale: () => true, colore: 'var(--chart-2)', r: 5 },
];
const quota = (cm: number) => QUOTE.find((q) => q.vale(cm)) ?? QUOTE[QUOTE.length - 1];

/** Dove scrivere il nome di ogni località. */
const NOMI: Record<string, { testo: string; dx: number; dy: number; ancora: 'start' | 'middle' | 'end' }> = {
  Messina: { testo: 'Messina', dx: -9, dy: 4, ancora: 'end' },
  'Reggio di Calabria': { testo: 'Reggio', dx: 9, dy: 6, ancora: 'start' },
  'Villa San Giovanni': { testo: 'Villa S. Giovanni', dx: 8, dy: -4, ancora: 'start' },
  'Gioia Tauro': { testo: 'Gioia Tauro', dx: -9, dy: 2, ancora: 'end' },
  'Melito di Porto Salvo': { testo: 'Melito', dx: 0, dy: 18, ancora: 'middle' },
};

/** «da 64 a 71» cm di abbassamento, dai due estremi negativi. */
const abbassato = (nome: string) => {
  const p = livellazione.presso.find((x) => x.nome === nome);
  return p ? `da ${-p.maxCm} a ${-p.minCm}` : '';
};
const conSegno = (cm: number) => (cm > 0 ? `+${cm}` : cm < 0 ? `−${-cm}` : '0');

export function Messina1908Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('effetti');
  const [inquadratura, setInquadratura] = useState<Inquadratura>('vicino');
  const larghezza = Math.min(width, 560);

  const q = vista === 'suolo' ? RIQUADRO_SUOLO : RIQUADRI[inquadratura];
  const K = Math.cos((((q.minLat + q.maxLat) / 2) * Math.PI) / 180);
  const PAD = 6;
  const s = (larghezza - 2 * PAD) / ((q.maxLon - q.minLon) * K);
  const mh = (q.maxLat - q.minLat) * s + 2 * PAD;
  const mx = (lon: number) => PAD + (lon - q.minLon) * K * s;
  const my = (lat: number) => PAD + (q.maxLat - lat) * s;
  const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');

  const visibili = PUNTI.filter(([la, lo]) => lo >= q.minLon && lo <= q.maxLon && la >= q.minLat && la <= q.maxLat);
  // Prima chi non ha un grado, poi dai gradi bassi a quelli alti: restano tutti visibili.
  const ordinati = [...visibili].sort((a, b) => (b[2] === SENZA ? 99 : b[2]) - (a[2] === SENZA ? 99 : a[2]));
  // Le variazioni più forti per ultime, sopra le altre.
  const misure = [...MISURE].sort((a, b) => Math.abs(a[2]) - Math.abs(b[2]));

  const nome = (l: (typeof dati.localita)[number]) => {
    const n = NOMI[l.nome];
    return (
      <text
        key={`t-${l.nome}`}
        x={mx(l.luogo[1]) + n.dx}
        y={my(l.luogo[0]) + n.dy}
        textAnchor={n.ancora}
        fontSize={12}
        fontWeight={700}
        fill="var(--text)"
        stroke="var(--surface)"
        strokeWidth={3}
        paintOrder="stroke"
      >
        {n.testo}
      </text>
    );
  };

  return (
    <Figure
      title={vista === 'effetti' ? '28 dicembre 1908, luogo per luogo' : 'Di quanto cambiò la quota del terreno'}
      caption={
        vista === 'effetti' ? (
          <>
            <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti del 28 dicembre 1908 (
            {dati.osservazioni} in tutto; {visibili.length} stanno in questa inquadratura).{' '}
            <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
            grande, effetti più forti. Il grado dice cosa è successo in un luogo, non quanto è grande il terremoto. I gradi
            comprendono anche quello che fece il maremoto, dove non si può separare. Colori, classi e inquadrature sono
            nostri; i dati sono quelli dell’INGV.
          </>
        ) : (
          <>
            <strong>Ogni cerchio</strong> è un punto che l’Istituto Geografico Militare aveva misurato prima del terremoto e
            misurò di nuovo dopo. <strong>Blu:</strong> il punto è più basso; <strong>arancio:</strong> più alto. Nel porto di
            Messina quattro punti risultano scesi {abbassato('Messina')} cm, ma lì può aver ceduto anche il terreno sciolto;
            a Reggio Calabria {abbassato('Reggio di Calabria')} cm.{' '}
            <strong>I cerchi vuoti</strong> ({livellazione.tolti} su {livellazione.punti}) sono quelli che lo studio di
            Meschis e altri lascia fuori dal suo modello, perché forse spostati anche da frane, cedimenti del terreno o dal
            maremoto. La misura non dice da sola quale faglia si mosse.
          </>
        )
      }
      source={
        vista === 'effetti'
          ? 'DBMI15 v4.0 (Locati e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth'
          : 'Loperfido (1909), dal file ESM1 di Meschis e altri (2019), Scientific Reports, licenza CC BY 4.0; coste Natural Earth'
      }
      sourceHref={vista === 'effetti' ? dati.dbmiDoi : dati.studio}
      table={
        <>
          <table>
            <caption>I luoghi del 28 dicembre 1908 per grado d’intensità</caption>
            <thead>
              <tr>
                <th scope="col">Grado d’intensità</th>
                <th scope="col">Luoghi</th>
              </tr>
            </thead>
            <tbody>
              {NOMI_CLASSI.map((k) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{PER_GRADO[k]}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{dati.osservazioni}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Il grado più alto, {dati.massimo}, è dato a {dati.nMassimo} località.{' '}
            {dati.localita.map((l) => `${l.nome}: ${l.grado}`).join('; ')}.
          </p>
          <table>
            <caption>Variazione di quota misurata entro 3 km da cinque località (in centimetri)</caption>
            <thead>
              <tr>
                <th scope="col">Vicino a</th>
                <th scope="col">Punti</th>
                <th scope="col">Da</th>
                <th scope="col">A</th>
              </tr>
            </thead>
            <tbody>
              {livellazione.presso.map((p) => (
                <tr key={p.nome}>
                  <th scope="row">{p.nome}</th>
                  <td>{p.punti}</td>
                  <td>{conSegno(p.minCm)}</td>
                  <td>{conSegno(p.maxCm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            In tutto {livellazione.punti} punti, da {conSegno(livellazione.minCm)} a {conSegno(livellazione.maxCm)} cm. La
            conversione delle coordinate e il raggruppamento sono nostri. Dati scaricati il {dati.scaricato}:{' '}
            <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink> e{' '}
            <ExternalLink href={dati.studio}>Meschis e altri (2019)</ExternalLink>. Citazione: {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Che cosa mostrare"
        options={[
          { value: 'effetti', label: 'Gli effetti' },
          { value: 'suolo', label: 'Il terreno' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'effetti' && (
        <Segmented<Inquadratura>
          legend="Inquadratura della mappa"
          options={[
            { value: 'vicino', label: 'Lo Stretto' },
            { value: 'ampio', label: 'Tutti i luoghi' },
          ]}
          value={inquadratura}
          onChange={setInquadratura}
        />
      )}
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg
            width={larghezza}
            height={mh}
            role="img"
            aria-label={
              vista === 'effetti'
                ? `Mappa del terremoto del 28 dicembre 1908: ${visibili.length} luoghi con il loro grado d’intensità, fino a ${dati.massimo} intorno allo Stretto di Messina.`
                : `Mappa delle quote cambiate nel 1908: intorno allo Stretto il terreno risulta più basso, fino a ${-livellazione.minCm} centimetri; a sud, verso Melito, più alto di ${livellazione.maxCm}.`
            }
          >
            {dati.coste.map((c, k) => (
              <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
            ))}
            {vista === 'effetti' &&
              ordinati.map(([la, lo, c], k) => {
                const st = STILI[c];
                return (
                  <circle
                    key={k}
                    cx={mx(lo).toFixed(1)}
                    cy={my(la).toFixed(1)}
                    r={st.r}
                    fill={c === SENZA ? 'var(--surface)' : colore(st.mix)}
                    stroke={c === SENZA ? 'var(--text)' : 'var(--surface)'}
                    strokeWidth={c === SENZA ? 1 : 0.7}
                  />
                );
              })}
            {vista === 'suolo' &&
              misure.map(([la, lo, cm, tolto], k) => {
                const v = quota(cm);
                return (
                  <circle
                    key={k}
                    cx={mx(lo).toFixed(1)}
                    cy={my(la).toFixed(1)}
                    r={tolto ? v.r - 0.8 : v.r}
                    fill={tolto ? 'var(--surface)' : v.colore}
                    stroke={tolto ? v.colore : 'var(--surface)'}
                    strokeWidth={tolto ? 1.8 : 0.8}
                  />
                );
              })}
            {(vista === 'suolo' || inquadratura === 'vicino') && dati.localita.map(nome)}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {vista === 'effetti' ? (
          NOMI_CLASSI.map((k, i) => (
            <LegendItem key={k} kind="dot" color={i === SENZA ? 'var(--text-muted)' : colore(STILI[i].mix)}>
              {i === SENZA ? 'Senza un grado (cerchio vuoto)' : `Grado ${k}`}
            </LegendItem>
          ))
        ) : (
          <>
            {QUOTE.map((v) => (
              <LegendItem key={v.nome} kind="dot" color={v.colore}>
                Terreno {v.nome}
              </LegendItem>
            ))}
            <LegendItem kind="dot" color="var(--text-muted)">
              Cerchio vuoto: fuori dal modello dello studio
            </LegendItem>
          </>
        )}
      </p>
    </Figure>
  );
}
