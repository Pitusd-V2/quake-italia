/**
 * Figure dell'articolo «Tsunami nel Mediterraneo».
 * Dati: ITED, Italian Tsunami Effects Database 1.0 dell'INGV, con i dati dei maremoti dal catalogo EMTC 2.0;
 * scaricati da scripts/build-tsunami-data.mjs.
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { Figure } from './figures';
import tsunamiData from '../data/learn/tsunami.json';
import faglieData from '../data/learn/faglie.json';
import { formatInt } from '../lib/format';

type Maremoto = {
  id: number;
  anno: number;
  mese: number | null;
  giorno: number | null;
  zona: string;
  causa: string;
  intensita: number;
  runup: number | null;
  punti: number;
};
type Punto = { id: number; luogo: string; lat: number; lon: number; intensita: number; runup: number | null };

export const MAREMOTI: Maremoto[] = tsunamiData.maremoti.map(([id, anno, mese, giorno, zona, causa, , , intensita, runup, punti]) => ({
  id: Number(id),
  anno: Number(anno),
  mese: mese == null ? null : Number(mese),
  giorno: giorno == null ? null : Number(giorno),
  zona: String(zona),
  causa: String(causa),
  intensita: Number(intensita),
  runup: runup == null ? null : Number(runup),
  punti: Number(punti),
}));

export const PUNTI: Punto[] = tsunamiData.punti.map(([id, luogo, lat, lon, intensita, runup]) => ({
  id: Number(id),
  luogo: String(luogo),
  lat: Number(lat),
  lon: Number(lon),
  intensita: Number(intensita),
  runup: runup == null ? null : Number(runup),
}));

/** Tre gruppi della scala Sieberg-Ambraseys (da 1 a 6), con i nomi delle schede del catalogo EMTC. */
export const GRUPPI = [
  { nome: 'molto leggero o leggero (1–2)', da: 1, a: 2, colore: 'var(--chart-3)' },
  { nome: 'abbastanza forte o forte (3–4)', da: 3, a: 4, colore: 'var(--chart-1)' },
  { nome: 'molto forte o disastroso (5–6)', da: 5, a: 6, colore: 'var(--chart-2)' },
] as const;
export const gruppo = (intensita: number) => GRUPPI.findIndex((g) => intensita >= g.da && intensita <= g.a);

const LAT0 = 35.3;
const LAT1 = 47.2;
const LON0 = faglieData.area.minlon;
const LON1 = faglieData.area.maxlon;
const K = Math.cos((42 * Math.PI) / 180);

const dec = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ','));
const MESI = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export function dataMaremoto(m: Pick<Maremoto, 'anno' | 'mese' | 'giorno'>): string {
  const anno = m.anno < 1000 ? `${m.anno} d.C.` : String(m.anno);
  if (!m.mese) return anno;
  return `${m.giorno ? `${m.giorno} ` : ''}${MESI[m.mese]} ${anno}`;
}
const CAUSE: Record<string, string> = { terremoto: 'terremoto', frana: 'frana', vulcano: 'vulcano', ignota: 'non nota' };

export function TsunamiCoastMap() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const mw = Math.min(width, 560);
  const PAD = 10;
  const s = (mw - 2 * PAD) / ((LON1 - LON0) * K);
  const mh = (LAT1 - LAT0) * s + 2 * PAD;
  const x = (lon: number) => PAD + (lon - LON0) * K * s;
  const y = (lat: number) => PAD + (LAT1 - lat) * s;
  const r = (i: number) => (1.6 + i * 0.75) * Math.max(0.8, mw / 560);
  // I punti più forti sopra, perché non spariscano sotto quelli leggeri.
  const ordinati = [...PUNTI].sort((a, b) => a.intensita - b.intensita);
  const perGruppo = GRUPPI.map((_, i) => PUNTI.filter((p) => gruppo(p.intensita) === i).length);
  const byId = new Map(MAREMOTI.map((m) => [m.id, m]));
  const forti = MAREMOTI.filter((m) => m.intensita >= 4).sort((a, b) => b.intensita - a.intensita || a.anno - b.anno);
  const m1908 = MAREMOTI.find((m) => m.anno === 1908)!;
  const lontani = MAREMOTI.filter((m) => m.zona === 'Algeria' || m.zona === 'Mar Ionio' || m.zona === 'Creta');
  return (
    <Figure
      title={`Dove il mare è arrivato: ${formatInt(PUNTI.length)} punti della costa italiana, ${MAREMOTI.length} maremoti`}
      caption={
        <>
          Ogni punto è un luogo della costa italiana dove le cronache, i rilievi o i mareografi hanno osservato un maremoto. Il
          colore dice quanto è stato forte in quel luogo, sulla scala Sieberg-Ambraseys: da 1, registrato solo dagli
          strumenti, a 6, disastroso. Sono i {MAREMOTI.length} maremoti che il catalogo dell’INGV considera certi o probabili; ne
          restano fuori {tsunamiData.esclusi.maremoti}, dubbi o improbabili. Da soli, i punti del 28 dicembre 1908 sono{' '}
          {m1908.punti}. I punti più forti si concentrano nello Stretto di Messina, nella Sicilia orientale e in Calabria,
          poi alle Eolie e sul Gargano; quelli leggeri sono arrivati quasi su tutte le coste. Alcuni sono nati lontano:{' '}
          {lontani.map((m) => `${({ Creta: 'a Creta', Algeria: 'in Algeria', 'Mar Ionio': 'nella Grecia ionica' } as Record<string, string>)[m.zona] ?? `nel ${m.zona}`} nel ${m.anno < 1000 ? `${m.anno} d.C.` : m.anno}`).join(', ').replace(/, ([^,]*)$/, ' e $1')}. Più un
          evento è antico, meno luoghi sono documentati.
        </>
      }
      source="INGV, ITED 1.0 (Maramai, Graziani e Brizuela 2019) e catalogo EMTC 2.0"
      sourceHref="https://doi.org/10.13127/tsunami/ited.1.0"
      table={
        <>
          <div className="table-wrap">
            <table className="data-table">
              <caption className="visually-hidden">I maremoti di intensità 4 o più sulle coste italiane</caption>
              <thead>
                <tr>
                  <th scope="col">Maremoto</th>
                  <th scope="col">Causa</th>
                  <th scope="col" className="num">
                    Intensità più alta
                  </th>
                  <th scope="col" className="num">
                    Run-up più alto (m)
                  </th>
                  <th scope="col" className="num">
                    Luoghi
                  </th>
                </tr>
              </thead>
              <tbody>
                {forti.map((m) => (
                  <tr key={m.id}>
                    <th scope="row">
                      {m.zona}, {dataMaremoto(m)}
                    </th>
                    <td>{CAUSE[m.causa]}</td>
                    <td className="num">{m.intensita}</td>
                    <td className="num">{m.runup == null ? '—' : dec(m.runup)}</td>
                    <td className="num">{m.punti}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Intensità sulla scala Sieberg-Ambraseys, la più alta tra i luoghi della costa italiana. Il run-up è la quota più
            alta raggiunta dall’acqua sulla terraferma; c’è solo quando qualcuno l’ha misurato o stimato. Per il terremoto del
            1693 in Sicilia orientale le cronache parlano di un mare salito di molti metri ad Augusta, ma senza una misura. In
            tutto ITED ha {tsunamiData.inTutto.maremoti} maremoti e {tsunamiData.inTutto.punti} punti; ne mostriamo{' '}
            {MAREMOTI.length} e {PUNTI.length}. Coste: Natural Earth (pubblico dominio).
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
            aria-label={`Mappa dell’Italia con ${PUNTI.length} punti della costa dove è stato osservato un maremoto: i più forti nello Stretto di Messina, nella Sicilia orientale, in Calabria, alle Eolie e sul Gargano; quelli leggeri lungo quasi tutte le coste`}
          >
            {faglieData.coste.map((c, k) => (
              <path key={k} d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('')} className="learn-map__coast" />
            ))}
            {ordinati.map((p, k) => {
              const m = byId.get(p.id)!;
              return (
                <circle key={k} cx={x(p.lon)} cy={y(p.lat)} r={r(p.intensita)} fill={GRUPPI[gruppo(p.intensita)].colore} fillOpacity={0.75} className="learn-map__dot">
                  <title>{`${p.luogo}, maremoto del ${dataMaremoto(m)} (${m.zona}): intensità ${p.intensita}${p.runup ? `, run-up ${dec(p.runup)} m` : ''}`}</title>
                </circle>
              );
            })}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {GRUPPI.map((g, i) => (
          <LegendItem key={g.nome} kind="dot" color={g.colore}>
            {g.nome}: {perGruppo[i]}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}
