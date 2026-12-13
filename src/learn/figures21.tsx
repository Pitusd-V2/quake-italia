/**
 * Figure dell'articolo «Le faglie nascoste sotto la Pianura Padana».
 * Dati: sorgenti sismogenetiche composite del DISS 3.3.1 (INGV, CC BY 4.0) e scosse del 2012 del catalogo INGV,
 * preparati da scripts/build-padana-data.mjs; coste di Natural Earth (le stesse della mappa delle faglie).
 */
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { linear } from '../components/charts/scales';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import padana from '../data/learn/padana.json';
import faglieData from '../data/learn/faglie.json';
import { formatInt } from '../lib/format';

type Tipo = 'inversa' | 'normale' | 'trascorrente';
type Punto = [number, number];
type Sorgente = { id: string; nome: string; tipo: Tipo; contorno: Punto[][]; bordoAlto: Punto[][] };

/** Gli stessi colori della mappa di «Le faglie»: blu normali, arancione inverse. */
const COLORE: Record<Tipo, string> = { normale: 'var(--chart-1)', inversa: 'var(--chart-2)', trascorrente: 'var(--chart-3)' };
const SORGENTI = padana.sorgenti as unknown as Sorgente[];
const SEZIONE = padana.sezione;
const TERREMOTI = padana.terremoti as [number, number, number][];
const { taglio, riquadro, principali, statistiche } = padana;

const PROF_MAX = 16;
const fuoriScala = TERREMOTI.filter((t) => t[1] > PROF_MAX).length;

const dec = (v: number, cifre = 1) => v.toFixed(cifre).replace('.', ',');
const giorno = (tempo: string) => `${Number(tempo.slice(8, 10))} maggio`;

/** Una stella a cinque punte centrata in (cx, cy). */
function stella(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.45 : r;
    return `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`;
  }).join('') + 'Z';
}

export function PadanaSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const stretto = width < 480;
  return (
    <Figure
      title="Sotto una pianura piatta"
      caption={
        <>
          <strong>La mappa</strong> mostra le sorgenti dei terremoti forti che il DISS, la banca dati dell’INGV, disegna in
          questa parte d’Italia: ogni forma è un piano di faglia visto dall’alto, in arancione quelli dove un blocco sale
          sull’altro (faglie inverse). La linea A–B è il taglio. <strong>Il taglio</strong> è come una fetta di terreno
          guardata di lato, da sud (a sinistra) a nord (a destra), per {taglio.lunghezzaKm} km: in alto la superficie, sotto
          le faglie del DISS e le scosse del 2012 entro {taglio.mezzaLarghezzaKm} km dalla linea. Le stelle sono le due più
          forti. Nessuna di queste faglie arriva in superficie. Le linee sono un <strong>modello</strong> ricostruito dagli
          studiosi, non una fotografia, e le profondità delle scosse hanno un margine di errore: per questo punti e linee
          non combaciano sempre. Le profondità sono disegnate ingrandite, quindi le faglie sembrano più ripide di quanto
          sono.
        </>
      }
      source="DISS 3.3.1 (DISS Working Group, 2025), INGV, licenza CC BY 4.0; terremoti dal catalogo INGV; coste Natural Earth"
      sourceHref={padana.dissDoi}
      table={
        <>
          <table>
            <caption>Le sorgenti del DISS attraversate dal taglio, da sud a nord</caption>
            <thead>
              <tr>
                <th scope="col">Sorgente del DISS</th>
                <th scope="col">Km di profondità</th>
                <th scope="col">M max stimata</th>
              </tr>
            </thead>
            <tbody>
              {SEZIONE.map((s, i) => (
                <tr key={s.id}>
                  <td>
                    {i + 1}. {s.nome.replace(/-/g, ' - ')} ({s.id}), pendenza {s.pendenzaGradi[0]}°–{s.pendenzaGradi[1]}°
                  </td>
                  <td>
                    {String(s.alto[1]).replace('.', ',')}–{String(s.basso[1]).replace('.', ',')}
                  </td>
                  <td>{dec(s.magnitudoMax)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Scosse di magnitudo {dec(padana.criteri.magnitudoMinima)} o più, da maggio a dicembre 2012, entro{' '}
            {taglio.mezzaLarghezzaKm} km dal taglio (longitudine {dec(taglio.lon)}° E): {formatInt(statistiche.terremoti)};
            profondità mediana {dec(statistiche.profonditaMedianaKm)} km, nove su dieci entro{' '}
            {dec(statistiche.profondita90Km, 0)} km
            {fuoriScala > 0 && <>; {fuoriScala} più profonde di {PROF_MAX} km non sono nel disegno</>}. Le due più forti:{' '}
            {principali.map((p) => `${giorno(p.tempo)}, ${p.tipoMag} ${dec(p.mag)}, a ${dec(p.profonditaKm)} km di profondità`).join('; ')}
            . Dove il taglio attraversa una faglia di sbieco, la pendenza disegnata è un poco più dolce di quella vera. Dati
            scaricati il {padana.scaricato}: <ExternalLink href={padana.richieste[1]}>richiesta al catalogo INGV</ExternalLink>.
          </p>
        </>
      }
    >
      <div ref={ref} className="learn-chart">
        {width > 0 &&
          (() => {
            /* ---------- La mappa ---------- */
            const K = Math.cos((((riquadro.minLat + riquadro.maxLat) / 2) * Math.PI) / 180);
            const mw = Math.min(width, 520);
            const sc = mw / ((riquadro.maxLon - riquadro.minLon) * K);
            const mh = (riquadro.maxLat - riquadro.minLat) * sc;
            const mx = (lon: number) => (lon - riquadro.minLon) * K * sc;
            const my = (lat: number) => (riquadro.maxLat - lat) * sc;
            const linea = (c: Punto[]) => c.map(([lo, la], j) => `${j ? 'L' : 'M'}${mx(lo).toFixed(1)},${my(la).toFixed(1)}`).join('');
            // A ovest del taglio l’etichetta va a sinistra del punto, per non attraversare la linea A–B.
            const aSinistra = (lon: number) => lon < taglio.lon;
            const citta = padana.luoghi.filter((l) => l.nome !== 'Finale Emilia' && (!stretto || l.nome !== 'Parma'));

            /* ---------- Il taglio ---------- */
            const M = { top: 46, right: 12, bottom: 36, left: 34 };
            const ALTO = stretto ? 210 : 240;
            const H = M.top + ALTO + M.bottom;
            const x = linear([0, taglio.lunghezzaKm], [M.left, width - M.right]);
            const y = linear([0, PROF_MAX], [M.top, M.top + ALTO]);
            const ingrandite = ALTO / PROF_MAX / ((width - M.right - M.left) / taglio.lunghezzaKm);
            return (
              <>
                <div className="learn-chart learn-map">
                  <svg width={mw} height={mh} role="img" aria-label="Mappa tra Parma, Mantova, Bologna e Ferrara: le faglie sepolte formano archi sotto la pianura; il taglio va da sud a nord passando vicino a Finale Emilia e Mirandola.">
                    {faglieData.coste.map((c, k) => (
                      <path key={k} d={linea(c as Punto[])} className="learn-map__coast" />
                    ))}
                    {SORGENTI.map((s) => (
                      <g key={s.id}>
                        {s.contorno.map((c, k) => (
                          <path key={k} d={`${linea(c)}Z`} fill={COLORE[s.tipo]} fillOpacity={0.18} stroke={COLORE[s.tipo]} strokeWidth={0.8} />
                        ))}
                        {s.bordoAlto.map((c, k) => (
                          <path key={k} d={linea(c)} fill="none" stroke={COLORE[s.tipo]} strokeWidth={2.2}>
                            <title>{s.nome}</title>
                          </path>
                        ))}
                      </g>
                    ))}
                    <line x1={mx(taglio.lon)} x2={mx(taglio.lon)} y1={my(taglio.latSud)} y2={my(taglio.latNord)} stroke="var(--text)" strokeWidth={1.8} strokeDasharray="5 3" />
                    <text className="axis-label strong-label" x={mx(taglio.lon)} y={my(taglio.latSud) + 13} textAnchor="middle">
                      A
                    </text>
                    <text className="axis-label strong-label" x={mx(taglio.lon)} y={my(taglio.latNord) - 5} textAnchor="middle">
                      B
                    </text>
                    {principali.map((p) => (
                      <path key={p.tempo} d={stella(mx(p.lon), my(p.lat), 6)} fill="var(--text)" stroke="var(--surface)" strokeWidth={0.8}>
                        <title>{`${giorno(p.tempo)} 2012, ${p.tipoMag} ${dec(p.mag)}`}</title>
                      </path>
                    ))}
                    {citta.map((l) => (
                      <g key={l.nome}>
                        <circle cx={mx(l.lon)} cy={my(l.lat)} r={2.5} fill="var(--text)" />
                        <text className="axis-label" x={mx(l.lon) + (aSinistra(l.lon) ? -5 : 5)} y={my(l.lat) - 3} textAnchor={aSinistra(l.lon) ? 'end' : 'start'}>
                          {l.nome}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                <svg
                  width={width}
                  height={H}
                  role="img"
                  aria-label={`Taglio da sud a nord: sotto la superficie, ${SEZIONE.length} faglie inverse inclinate verso sud, tra 1 e 10 km di profondità; le scosse del 2012 si concentrano sotto Mirandola e Finale Emilia, quasi tutte entro ${dec(statistiche.profondita90Km, 0)} km.`}
                >
                  <g className="grid">
                    {[0, 5, 10, 15].map((d) => (
                      <g key={d}>
                        <line x1={M.left} x2={width - M.right} y1={y(d)} y2={y(d)} />
                        <text className="axis-label" x={M.left - 6} y={y(d)} dy="0.32em" textAnchor="end">
                          {d}
                        </text>
                      </g>
                    ))}
                  </g>
                  <text className="axis-title" x={0} y={14}>
                    Profondità (km), ingrandita {dec(ingrandite, 0)} volte
                  </text>
                  <text className="axis-label" x={x(2)} y={M.top - 8}>
                    Appennino
                  </text>
                  <text className="axis-label strong-label" x={x(57)} y={M.top - 8} textAnchor="middle">
                    {stretto ? 'Mirandola' : 'Mirandola e Finale Emilia'}
                  </text>
                  <text className="axis-label" x={width - M.right} y={M.top - 8} textAnchor="end">
                    {stretto ? 'nord' : 'oltre il Po'}
                  </text>

                  {TERREMOTI.filter((t) => t[1] <= PROF_MAX).map(([km, z, m], i) => (
                    <circle key={i} cx={x(km)} cy={y(z)} r={1.2 + Math.max(0, m - 2.5)} fill="var(--chart-1)" fillOpacity={0.3} />
                  ))}

                  {SEZIONE.map((s, i) => (
                    <g key={s.id}>
                      <line x1={x(s.alto[0])} y1={y(s.alto[1])} x2={x(s.basso[0])} y2={y(s.basso[1])} stroke={COLORE[s.tipo as Tipo]} strokeWidth={3} strokeLinecap="round">
                        <title>{s.nome}</title>
                      </line>
                      {/* Il numero sta sul bordo alto: in basso ci sono le scosse e le stelle. */}
                      <circle cx={x(s.alto[0])} cy={y(s.alto[1]) - 10} r={8} className="learn-map__num" />
                      <text className="learn-map__numtext" x={x(s.alto[0])} y={y(s.alto[1]) - 10} dy="0.35em" textAnchor="middle">
                        {i + 1}
                      </text>
                    </g>
                  ))}

                  {principali.map((p, i) => (
                    <g key={p.tempo}>
                      <path d={stella(x(p.km), y(p.profonditaKm), 8)} fill="var(--text)" stroke="var(--surface)" strokeWidth={1} />
                      <text className="direct-label" x={x(p.km) + (i === 0 ? 10 : -10)} y={y(p.profonditaKm) + (i === 0 ? 4 : 18)} textAnchor={i === 0 ? 'start' : 'end'}>
                        {giorno(p.tempo)}
                      </text>
                    </g>
                  ))}

                  <line x1={M.left} x2={width - M.right} y1={y(0)} y2={y(0)} className="surface-line" />
                  {[0, 20, 40, 60, 80, 100].filter((k) => k <= taglio.lunghezzaKm).map((k) => (
                    <text key={k} className="axis-label" x={x(k)} y={M.top + ALTO + 16} textAnchor="middle">
                      {k}
                    </text>
                  ))}
                  <text className="axis-label strong-label" x={M.left} y={H - 3}>
                    A · sud
                  </text>
                  <text className="axis-label" x={(M.left + width - M.right) / 2} y={H - 3} textAnchor="middle">
                    km
                  </text>
                  <text className="axis-label strong-label" x={width - M.right} y={H - 3} textAnchor="end">
                    nord · B
                  </text>
                </svg>
              </>
            );
          })()}
      </div>
      <p className="chart-legend">
        <LegendItem kind="line" color="var(--chart-2)">
          Faglia inversa (DISS)
        </LegendItem>
        <LegendItem kind="line" color="var(--chart-1)">
          Faglia normale (in mappa)
        </LegendItem>
        <LegendItem kind="line" color="var(--chart-3)">
          Faglia trascorrente (in mappa)
        </LegendItem>
        <LegendItem kind="dot" color="var(--chart-1)">
          Scosse del 2012 (nel taglio)
        </LegendItem>
      </p>
    </Figure>
  );
}
