/**
 * Figure dell'articolo «Frane e terremoti».
 * Dati: tabella 1 di Martino, Prestininzi e Romeo (2014), catalogo CEDIT, con epicentri e magnitudo del CPTI15 dell'INGV;
 * scaricati da scripts/build-frane-data.mjs.
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { Figure } from './figures';
import franeData from '../data/learn/frane.json';
import faglieData from '../data/learn/faglie.json';
import { formatInt } from '../lib/format';

type Evento = { data: string; area: string; lat: number; lon: number; mw: number; siti: number; frane: number };

export const EVENTI_FRANE: Evento[] = franeData.eventi.map(([data, area, lat, lon, mw, siti, frane]) => ({
  data: String(data),
  area: String(area),
  lat: Number(lat),
  lon: Number(lon),
  mw: Number(mw),
  siti: Number(siti),
  frane: Number(frane),
}));

/** Tre periodi: quanto bene sono documentate le frane cambia molto nel tempo. */
export const PERIODI = [
  { nome: 'prima del 1783', da: 0, a: 1783, colore: 'var(--chart-3)' },
  { nome: 'dal 1783 al 1899', da: 1783, a: 1900, colore: 'var(--chart-2)' },
  { nome: 'dal 1900 al 2012', da: 1900, a: 3000, colore: 'var(--chart-1)' },
] as const;
const anno = (e: Evento) => Number(e.data.slice(0, 4));
export const periodo = (e: Evento) => PERIODI.findIndex((p) => anno(e) >= p.da && anno(e) < p.a);

const LAT0 = 36.3;
const LAT1 = 47.2;
const LON0 = faglieData.area.minlon;
const LON1 = faglieData.area.maxlon;
const K = Math.cos((42 * Math.PI) / 180);

const dec = (v: number, n = 1) => v.toFixed(n).replace('.', ',');
const MESI = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
/** «23 novembre 1980»; senza giorno o mese, solo quello che c'è. */
export function dataFrana(iso: string): string {
  const [a, m, g] = iso.split('-').map(Number);
  if (!m) return String(a);
  return `${g ? `${g} ` : ''}${MESI[m]} ${a}`;
}

export function LandslideQuakesMap() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const mw = Math.min(width, 560);
  const PAD = 10;
  const s = (mw - 2 * PAD) / ((LON1 - LON0) * K);
  const mh = (LAT1 - LAT0) * s + 2 * PAD;
  const x = (lon: number) => PAD + (lon - LON0) * K * s;
  const y = (lat: number) => PAD + (LAT1 - lat) * s;
  const r = (n: number) => (2 + Math.sqrt(n) * 1.05) * Math.max(0.75, mw / 560);
  const punti = [...EVENTI_FRANE].sort((a, b) => b.frane - a.frane);
  const top = punti.slice(0, 10);
  const perPeriodo = PERIODI.map((_, i) => EVENTI_FRANE.filter((e) => periodo(e) === i));
  const sotto55 = EVENTI_FRANE.filter((e) => e.mw < 5.5).length;
  const [irpinia, umbria] = punti;
  return (
    <Figure
      title={`Dove i terremoti hanno fatto franare: ${franeData.conFrane} terremoti dal 1117 al 2012`}
      caption={
        <>
          Ogni cerchio è un terremoto italiano dopo il quale le cronache e i rilievi hanno registrato almeno una frana; più
          il cerchio è grande, più sono le frane segnalate. Sono {franeData.conFrane} dei {franeData.terremoti} terremoti del
          catalogo CEDIT, che raccoglie gli effetti al suolo delle scosse forti. Il cerchio più grande è l’Irpinia, il{' '}
          {dataFrana(irpinia.data)}, con {formatInt(irpinia.frane)} frane; poi l’Appennino umbro-marchigiano nel{' '}
          {anno(umbria)}, con {formatInt(umbria.frane)}. Le frane seguono l’Appennino, la Calabria, la Sicilia orientale e
          il Friuli, cioè le zone dove ci sono terremoti forti e montagne. {sotto55} terremoti hanno magnitudo sotto 5,5:
          anche una scossa moderata può far franare un pendio già fragile. I colori dicono quanto è vecchio il dato: prima
          del 1783 le frane sono documentate poco ({perPeriodo[0].length} terremoti), dopo i rilievi in Calabria di quell’anno
          molto meglio. Il catalogo stampato arriva al 2012: mancano quindi le frane della sequenza del 2016 nell’Italia
          centrale.
        </>
      }
      source="Martino, Prestininzi e Romeo (2014), catalogo CEDIT; epicentri e magnitudo: INGV, catalogo CPTI15 v4.0"
      sourceHref="https://doi.org/10.5194/nhess-14-799-2014"
      table={
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption className="visually-hidden">I dieci terremoti con più frane segnalate nel catalogo CEDIT</caption>
              <thead>
                <tr>
                  <th scope="col">Terremoto</th>
                  <th scope="col" className="num">
                    Magnitudo
                  </th>
                  <th scope="col" className="num">
                    Località colpite
                  </th>
                  <th scope="col" className="num">
                    Frane
                  </th>
                </tr>
              </thead>
              <tbody>
                {top.map((e) => (
                  <tr key={e.data}>
                    <th scope="row">
                      {e.area}, {dataFrana(e.data)}
                    </th>
                    <td className="num">{dec(e.mw)}</td>
                    <td className="num">{formatInt(e.siti)}</td>
                    <td className="num">{formatInt(e.frane)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            In tutto il catalogo: {formatInt(franeData.totali.frane)} frane, {formatInt(franeData.totali.fratture)} fratture
            del terreno, {formatInt(franeData.totali.liquefazioni)} liquefazioni. «Località colpite» conta i luoghi con
            almeno un effetto al suolo di qualunque tipo. Magnitudo momento del catalogo CPTI15; per{' '}
            {franeData.daTabella.length} terremoti antichi, che nel CPTI15 non hanno la stessa data, posizione e magnitudo
            sono quelle della tabella CEDIT. Coste: Natural Earth (pubblico dominio).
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
            aria-label={`Mappa dell’Italia con i ${franeData.conFrane} terremoti che hanno fatto franare dal 1117 al 2012: si addensano lungo l’Appennino, in Calabria, nella Sicilia orientale e in Friuli; i più grandi sono l’Irpinia 1980 e l’Umbria-Marche 1997`}
          >
            {faglieData.coste.map((c, k) => (
              <path key={k} d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('')} className="learn-map__coast" />
            ))}
            {punti.map((e) => (
              <circle key={e.data} cx={x(e.lon)} cy={y(e.lat)} r={r(e.frane)} fill={PERIODI[periodo(e)].colore} fillOpacity={0.7} className="learn-map__dot">
                <title>{`${e.area}, ${dataFrana(e.data)}: magnitudo ${dec(e.mw)}, ${e.frane} frane`}</title>
              </circle>
            ))}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {PERIODI.map((p, i) => (
          <LegendItem key={p.nome} kind="dot" color={p.colore}>
            {p.nome} ({perPeriodo[i].length})
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}
