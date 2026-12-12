/**
 * Figure dell'articolo «L'Appennino che si allarga».
 * Dati: velocità delle stazioni GPS di Serpelloni e altri (2022, dati supplementari su FigShare, CC BY 4.0) e terremoti
 * del catalogo INGV, lungo un profilo dal Tirreno all'Adriatico; preparati da scripts/build-appennino-data.mjs.
 */
import { useWidth } from '../components/charts/ChartFrame';
import { linear } from '../components/charts/scales';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import appennino from '../data/learn/appennino.json';
import { formatInt } from '../lib/format';

type Stazione = { nome: string; km: number; daLinea: number; v: number; sv: number };
export const STAZIONI: Stazione[] = appennino.gps.map(([nome, km, daLinea, v, sv]) => ({
  nome: String(nome),
  km: Number(km),
  daLinea: Number(daLinea),
  v: Number(v),
  sv: Number(sv),
}));
export const TERREMOTI = appennino.terremoti as [number, number, number][];
const LUOGO = Object.fromEntries(appennino.luoghi.map((l) => [l.nome, l.km]));

/** Le scosse più profonde di questo valore restano fuori dal grafico (sono contate sotto, in «Vedi i numeri»). */
export const PROF_MAX = 30;
const fuoriScala = TERREMOTI.filter((t) => t[1] > PROF_MAX).length;

const dec = (v: number, cifre = 1) => v.toFixed(cifre).replace('.', ',').replace('-', '−');
const { latoTirrenico: tirr, latoAdriatico: adri } = appennino.statistiche;

export function AppenninoProfile() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const stretto = width < 480;
  const len = appennino.profilo.lunghezzaKm;
  const M = { top: 34, right: 12, bottom: 34, left: 40 };
  const ALTO = 190; // pannello delle velocità
  const SPAZIO = 46;
  const BASSO = 150; // pannello dei terremoti
  const H = M.top + ALTO + SPAZIO + BASSO + M.bottom;
  const segni = stretto
    ? [
        { km: LUOGO['Roma'], nome: 'Roma' },
        { km: (LUOGO['L’Aquila'] + LUOGO['Norcia']) / 2, nome: 'L’Aquila e Norcia' },
      ]
    : [
        { km: LUOGO['Roma'], nome: 'Roma' },
        { km: LUOGO['Rieti'], nome: 'Rieti' },
        { km: (LUOGO['L’Aquila'] + LUOGO['Norcia']) / 2, nome: 'L’Aquila e Norcia' },
        { km: LUOGO['Giulianova'], nome: 'costa adriatica' },
      ];
  return (
    <Figure
      title="Dove l’Appennino si allarga"
      caption={
        <>
          Una striscia larga {appennino.profilo.mezzaLarghezzaKm * 2} km che va dalla costa laziale all’Adriatico, di traverso
          alla catena, passando tra L’Aquila e Norcia. <strong>In alto</strong>, ogni punto è una stazione GPS: quanti
          millimetri l’anno si muove verso nord-est rispetto all’Europa stabile (la barretta è l’incertezza). Dal lato del
          Tirreno le stazioni sono quasi ferme (mediana {dec(tirr.medianaMmAnno)} mm l’anno); oltre la catena vanno verso
          l’Adriatico di circa {dec(adri.medianaMmAnno)} mm l’anno. Il cambio avviene in qualche decina di chilometri.{' '}
          <strong>In basso</strong>, i terremoti di magnitudo {appennino.criteri.magnitudoMinima} o più dal 2005 al 2025,
          con la loro profondità: stanno proprio dove la velocità cambia, quasi tutti nei primi{' '}
          {Math.round(appennino.statistiche.profondita90Km)} km. I nomi dei luoghi sono riportati sulla linea del profilo.
        </>
      }
      source="velocità GPS di Serpelloni e altri (2022), INGV, licenza CC BY 4.0; terremoti dal catalogo INGV"
      sourceHref={appennino.gpsDoi}
      table={
        <>
          <table>
            <caption>Velocità verso nord-est rispetto all’Europa stabile, mediana delle stazioni ogni 20 km</caption>
            <thead>
              <tr>
                <th scope="col">Tratto (km dalla costa tirrenica)</th>
                <th scope="col">Stazioni</th>
                <th scope="col">Mediana (mm l’anno)</th>
              </tr>
            </thead>
            <tbody>
              {appennino.tratti.map(([da, a, n, v]) => (
                <tr key={da}>
                  <td>
                    {da}–{a}
                  </td>
                  <td>{n}</td>
                  <td>{dec(v, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Stazioni GPS nella striscia, con almeno {appennino.criteri.anniMinimiGps} anni di misure:{' '}
            {appennino.statistiche.stazioni} (escluse {appennino.statistiche.stazioniEscluseCorte} con meno anni). Le
            velocità del file degli autori sono nel sistema globale ITRF: le abbiamo portate «con l’Europa ferma» con il polo
            di rotazione della placca euroasiatica di ITRF2014 (Altamimi e altri 2017), come fanno gli autori per le loro
            mappe. Dalle serie di misure gli autori hanno già tolto i salti dovuti ai terremoti e il movimento lento che
            segue quelli di magnitudo superiore a 5,5, come L’Aquila 2009 e la sequenza del 2016. Terremoti nella striscia: {formatInt(appennino.statistiche.terremoti)}; profondità mediana{' '}
            {dec(appennino.statistiche.profonditaMedianaKm)} km
            {fuoriScala > 0 && <>; {fuoriScala} più profondi di {PROF_MAX} km non sono nel grafico</>}. Il profilo è lungo{' '}
            {len} km. Dati scaricati il {appennino.scaricato}:{' '}
            <ExternalLink href={appennino.richieste[1]}>richiesta al catalogo INGV</ExternalLink>.
          </p>
        </>
      }
    >
      <div ref={ref} className="learn-chart" style={{ height: H }}>
        {width > 0 &&
          (() => {
            const x = linear([0, len], [M.left, width - M.right]);
            const y0 = M.top;
            const yv = linear([-2.5, 4], [y0 + ALTO, y0]);
            const z0 = y0 + ALTO + SPAZIO;
            const yz = linear([0, PROF_MAX], [z0, z0 + BASSO]);
            return (
              <svg
                width={width}
                height={H}
                role="img"
                aria-label={`Profilo dal Tirreno all’Adriatico: le stazioni GPS passano da circa ${dec(tirr.medianaMmAnno)} a circa ${dec(adri.medianaMmAnno)} millimetri l’anno verso nord-est; i terremoti stanno dove la velocità cambia.`}
              >
                {/* Luoghi: linee sottili che attraversano i due pannelli */}
                {segni.map((s) => (
                  <g key={s.nome}>
                    <line x1={x(s.km)} x2={x(s.km)} y1={y0 - 4} y2={z0 + BASSO} stroke="var(--chart-axis)" strokeDasharray="2 4" />
                    <text className="axis-label strong-label" x={x(s.km)} y={y0 - 10} textAnchor={s.km > len * 0.85 ? 'end' : s.km < len * 0.15 ? 'start' : 'middle'}>
                      {s.nome}
                    </text>
                  </g>
                ))}

                {/* Pannello alto: velocità GPS */}
                <g className="grid">
                  {[-2, -1, 0, 1, 2, 3, 4].map((v) => (
                    <g key={v}>
                      <line x1={M.left} x2={width - M.right} y1={yv(v)} y2={yv(v)} />
                      <text className="axis-label" x={M.left - 6} y={yv(v)} dy="0.32em" textAnchor="end">
                        {dec(v, 0)}
                      </text>
                    </g>
                  ))}
                </g>
                <line x1={M.left} x2={width - M.right} y1={yv(0)} y2={yv(0)} stroke="var(--chart-axis)" />
                <text className="axis-title" x={M.left + 4} y={yv(4) + 16}>
                  {stretto ? 'mm l’anno verso nord-est' : 'Velocità GPS: mm l’anno verso nord-est'}
                </text>
                {[
                  [tirr.daKm, Math.min(tirr.aKm, len), tirr.medianaMmAnno],
                  [adri.daKm, Math.min(adri.aKm, len), adri.medianaMmAnno],
                ].map(([da, a, v]) => (
                  <line key={da} x1={x(da)} x2={x(a)} y1={yv(v)} y2={yv(v)} stroke="var(--chart-2)" strokeWidth={2} strokeDasharray="6 4" />
                ))}
                {STAZIONI.map((s) => (
                  <g key={s.nome}>
                    <line x1={x(s.km)} x2={x(s.km)} y1={yv(s.v - s.sv)} y2={yv(s.v + s.sv)} stroke="var(--chart-1)" strokeWidth={1.5} />
                    <circle cx={x(s.km)} cy={yv(s.v)} r={stretto ? 2.6 : 3.2} fill="var(--chart-1)" />
                  </g>
                ))}
                {!stretto && (
                  <>
                    <text className="direct-label" x={x(40)} y={yv(-1.5)}>
                      quasi ferme
                    </text>
                    <text className="direct-label" x={x(len) - 2} y={yv(1.6)} textAnchor="end">
                      circa {dec(adri.medianaMmAnno)} mm l’anno
                    </text>
                  </>
                )}

                {/* Pannello basso: terremoti */}
                <g className="grid">
                  {[0, 10, 20, 30].map((d) => (
                    <g key={d}>
                      <line x1={M.left} x2={width - M.right} y1={yz(d)} y2={yz(d)} />
                      <text className="axis-label" x={M.left - 6} y={yz(d)} dy="0.32em" textAnchor="end">
                        {d}
                      </text>
                    </g>
                  ))}
                </g>
                <text className="axis-title" x={M.left} y={z0 - 8}>
                  Terremoti: profondità (km)
                </text>
                {TERREMOTI.filter((t) => t[1] <= PROF_MAX).map(([km, z, m], i) => (
                  <circle key={i} cx={x(km)} cy={yz(z)} r={1.4 + Math.max(0, m - 3) * 1.6} fill="var(--chart-2)" fillOpacity={0.45} />
                ))}
                <line x1={M.left} x2={width - M.right} y1={yz(0)} y2={yz(0)} className="surface-line" />

                {/* Asse orizzontale */}
                {[0, 50, 100, 150, 200].filter((k) => k <= len).map((k) => (
                  <text key={k} className="axis-label" x={x(k)} y={z0 + BASSO + 16} textAnchor="middle">
                    {k}
                  </text>
                ))}
                <text className="axis-label strong-label" x={M.left} y={H - 2}>
                  ← Tirreno
                </text>
                <text className="axis-label" x={(M.left + width - M.right) / 2} y={H - 2} textAnchor="middle">
                  km
                </text>
                <text className="axis-label strong-label" x={width - M.right} y={H - 2} textAnchor="end">
                  Adriatico →
                </text>
              </svg>
            );
          })()}
      </div>
    </Figure>
  );
}
