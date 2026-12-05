/**
 * Figure dell'articolo «Le faglie».
 * Dati: meccanismi focali del catalogo INGV e coste di Natural Earth (src/data/learn/faglie.json,
 * da scripts/build-fault-data.mjs).
 */
import type { ReactNode } from 'react';
import { useWidth, LegendItem } from '../components/charts/ChartFrame';
import { Figure } from './figures';
import fortiMappa from '../data/learn/forti-mappa.json';
import { anniZone, righeZone, totaleFuori, totaleZone } from './facts/zoneStoriche';
import vulcaniProf from '../data/learn/vulcani-profondita.json';
import durataRottura from '../data/learn/durata-rottura.json';
import { formatInt } from '../lib/format';
import { conta, crostali, faglieData, notevoli, PROF_MAX, profonde, profondeSud, ZONE, zone, type Riga } from './facts/faglie';

const COLORE = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'];
const NOME = ['normale', 'inversa', 'trascorrente'];
const NOMI = ['normali', 'inverse', 'trascorrenti'];
const pct = (q: number) => `${Math.round(q * 100)}%`;
const INGV_SRC = 'INGV, catalogo dei terremoti: meccanismi focali (tensore momento), richieste FDSN';
const date = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/* ---------- I tre tipi di faglia (disegno) ---------- */

export function Arrow({ d, id }: { d: string; id: string }) {
  return <path d={d} className="d-arrow" markerEnd={`url(#${id})`} />;
}

export function Pannello({ id, titolo, sotto, children, label }: { id: string; titolo: string; sotto: string; children: ReactNode; label: string }) {
  return (
    <div className="fault-types__item">
      <svg viewBox="0 0 320 280" className="diagram" role="img" aria-label={label}>
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className="d-arrowhead" />
          </marker>
        </defs>
        {children}
      </svg>
      <p className="fault-types__label">
        <strong>{titolo}</strong>
        <br />
        {sotto}
      </p>
    </div>
  );
}

export function FaultTypesDiagram() {
  // Sezione verticale: la faglia scende verso destra; il blocco a destra sta sopra il piano di faglia.
  // x della faglia a una certa quota y: parte da (150, 110) e scende di 3 in verticale per 1 in orizzontale.
  const fx = (y: number) => 150 + (y - 110) / 3;
  return (
    <Figure
      title="Tre modi di rompersi"
      caption={
        <>
          Disegni schematici, non in scala. Nelle prime due figure la Terra è tagliata in verticale: la linea scura è la faglia,
          inclinata. Nella faglia <strong>normale</strong> il blocco che sta sopra la faglia scende; nella faglia{' '}
          <strong>inversa</strong> sale. Nella faglia <strong>trascorrente</strong>, vista dall’alto, i due blocchi scorrono di
          lato. Le frecce in alto indicano come viene «tirata» o «spinta» la crosta.
        </>
      }
    >
      <div className="fault-types">
        <Pannello
          id="freccia-normale"
          titolo="Normale"
          sotto="la crosta si allunga"
          label="Faglia normale in sezione: il blocco sopra la faglia scende, la crosta viene tirata dai due lati"
        >
          <polygon points={`20,110 150,110 ${fx(260)},260 20,260`} className="d-rock" />
          <polygon points={`${fx(134)},134 300,134 300,260 ${fx(260)},260`} className="d-rock d-rock--alt" />
          <line x1="20" y1="110" x2="150" y2="110" className="d-ground" />
          <line x1={fx(134)} y1="134" x2="300" y2="134" className="d-ground" />
          <line x1="150" y1="110" x2={fx(260)} y2="260" className="d-fault" />
          <Arrow d="M70 62 l-46 0" id="freccia-normale" />
          <Arrow d="M250 62 l46 0" id="freccia-normale" />
          <Arrow d="M250 175 l0 40" id="freccia-normale" />
          <Arrow d="M75 215 l0 -40" id="freccia-normale" />
        </Pannello>
        <Pannello
          id="freccia-inversa"
          titolo="Inversa"
          sotto="la crosta si accorcia"
          label="Faglia inversa in sezione: il blocco sopra la faglia sale, la crosta viene spinta dai due lati"
        >
          <polygon points={`20,110 150,110 ${fx(260)},260 20,260`} className="d-rock" />
          <polygon points={`${fx(86)},86 300,86 300,260 ${fx(260)},260`} className="d-rock d-rock--alt" />
          <line x1="20" y1="110" x2="150" y2="110" className="d-ground" />
          <line x1={fx(86)} y1="86" x2="300" y2="86" className="d-ground" />
          <line x1={fx(86)} y1="86" x2={fx(260)} y2="260" className="d-fault" />
          <Arrow d="M24 50 l46 0" id="freccia-inversa" />
          <Arrow d="M296 50 l-46 0" id="freccia-inversa" />
          <Arrow d="M250 215 l0 -40" id="freccia-inversa" />
          <Arrow d="M75 175 l0 40" id="freccia-inversa" />
        </Pannello>
        <Pannello
          id="freccia-trascorrente"
          titolo="Trascorrente"
          sotto="i blocchi scorrono di lato (vista dall’alto)"
          label="Faglia trascorrente vista dall'alto: due blocchi affiancati che scorrono in direzioni opposte"
        >
          <rect x="30" y="40" width="126" height="200" className="d-rock" />
          <rect x="164" y="40" width="126" height="200" className="d-rock d-rock--alt" />
          <line x1="160" y1="30" x2="160" y2="250" className="d-fault" />
          <Arrow d="M93 190 l0 -90" id="freccia-trascorrente" />
          <Arrow d="M227 100 l0 90" id="freccia-trascorrente" />
        </Pannello>
      </div>
    </Figure>
  );
}

/* ---------- La mappa: che faglie si muovono in Italia ---------- */

const LAT0 = 36.3;
const LAT1 = 47.2;
const LON0 = faglieData.area.minlon;
const LON1 = faglieData.area.maxlon;
const K = Math.cos((42 * Math.PI) / 180); // i gradi di longitudine sono più corti di quelli di latitudine

export function FaultMap() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const mw = Math.min(width, 560);
  const s = mw / ((LON1 - LON0) * K);
  const mh = (LAT1 - LAT0) * s;
  const x = (lon: number) => (lon - LON0) * K * s;
  const y = (lat: number) => (LAT1 - lat) * s;
  const punti = [...crostali].sort((a, b) => a[3] - b[3]);
  const r = (m: number) => 1.6 + Math.max(0, m - 3.5) * 1.7;
  const [n, i, t] = conta(crostali);
  return (
    <Figure
      title={`Che faglie si muovono in Italia: ${crostali.length} terremoti dal ${faglieData.anni[0]} al ${faglieData.anni[1]}`}
      caption={
        <>
          Ogni punto è una scossa di magnitudo {String(faglieData.magnitudoMinima).replace('.', ',')} o più, avvenuta nella
          crosta (fino a {PROF_MAX} km di profondità), per cui l’INGV ha calcolato il meccanismo focale; i punti più grandi sono
          le scosse più forti. In blu le faglie normali ({n}), in arancione le inverse ({i}), in viola le trascorrenti ({t}).
          Lungo l’Appennino domina il blu; sotto la Pianura Padana e al largo della costa marchigiana, l’arancione. I riquadri
          tratteggiati sono le zone confrontate nel grafico successivo.
        </>
      }
      source={INGV_SRC}
      sourceHref={faglieData.richieste[faglieData.richieste.length - 1]}
      table={
        <>
          <p>
            Scosse nella crosta con meccanismo focale: {crostali.length} ({n} normali, {i} inverse, {t} trascorrenti). Escluse
            dalla mappa {profonde.length} scosse più profonde di {PROF_MAX} km: {profondeSud.length} sotto il Tirreno meridionale e la
            Calabria, dentro la placca che scende sotto il Tirreno, le altre soprattutto sotto l’Appennino settentrionale e il mar Ionio. Molte scosse vengono da poche sequenze: per esempio quella
            dell’Italia centrale del 2016–2017.
          </p>
          <p>
            Le scosse di magnitudo 5,5 o più:{' '}
            {notevoli
              .map((v) => `${date.format(new Date(`${v.tempo}Z`))}, ${v.luogo}, ${v.magTipo} ${String(v.mag).replace('.', ',')}: ${v.tipo} (profondità ${String(v.prof).replace('.', ',')} km)`)
              .join('; ')}
            .
          </p>
          <p>Coste: Natural Earth (pubblico dominio).</p>
        </>
      }
    >
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg width={mw} height={mh} role="img" aria-label="Mappa dell'Italia con i terremoti colorati secondo il tipo di faglia: normali lungo l'Appennino, inverse in Pianura Padana">
            {faglieData.coste.map((c, k) => (
              <path key={k} d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('')} className="learn-map__coast" />
            ))}
            {ZONE.map((z, k) => (
              <g key={z.nome}>
                <rect x={x(z.box[2])} y={y(z.box[1])} width={x(z.box[3]) - x(z.box[2])} height={y(z.box[0]) - y(z.box[1])} className="learn-map__zone" />
                <circle cx={x(z.box[2])} cy={y(z.box[1])} r={8} className="learn-map__num" />
                <text x={x(z.box[2])} y={y(z.box[1])} dy="0.35em" textAnchor="middle" className="learn-map__numtext">
                  {k + 1}
                </text>
              </g>
            ))}
            {punti.map((p: Riga, k) => (
              <circle key={k} cx={x(p[1])} cy={y(p[0])} r={r(p[3])} fill={COLORE[p[4]]} className="learn-map__dot">
                <title>{`${p[6]}: magnitudo ${String(p[3]).replace('.', ',')}, faglia ${NOME[p[4]]}, ${String(p[2]).replace('.', ',')} km`}</title>
              </circle>
            ))}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {NOMI.map((nome, k) => (
          <LegendItem key={nome} kind="dot" color={COLORE[k]}>
            Faglie {nome}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}

/* ---------- Le zone a confronto ---------- */

export function ZoneBars() {
  return (
    <Figure
      title="Zona che vai, faglia che trovi"
      caption={
        <>
          Per ogni zona (i riquadri della mappa), la quota di scosse su faglie normali, inverse e trascorrenti. Sono zone
          disegnate da noi con confini semplici, solo per confrontare: i numeri cambierebbero un po’ spostando i bordi.
        </>
      }
      source={INGV_SRC}
      sourceHref={faglieData.richieste[faglieData.richieste.length - 1]}
      table={
        <p>
          {zone
            .map(
              (z) =>
                `${z.nome} (latitudine ${z.box[0]}–${z.box[1]}°, longitudine ${z.box[2]}–${z.box[3]}°): ${z.n} scosse, ${z.conta[0]} normali, ${z.conta[1]} inverse, ${z.conta[2]} trascorrenti`,
            )
            .join('; ')}
          .
        </p>
      }
    >
      <ul className="hbars hbars--wide-label" aria-label="Quota di faglie normali, inverse e trascorrenti per zona">
        {zone.map((z) => (
          <li key={z.nome}>
            <span className="hbars__label">
              {zone.indexOf(z) + 1}. {z.nome} ({z.n} scosse)
            </span>
            <span className="hbars__track hbars__track--stack" aria-hidden="true">
              {z.quota.map((q, k) => (
                <span key={k} style={{ width: `${q * 100}%`, background: COLORE[k] }} />
              ))}
            </span>
            <span className="hbars__value">
              {z.quota
                .map((q, k) => [q, k] as const)
                .filter(([q]) => q >= 0.1)
                .map(([q, k]) => `${pct(q)} ${NOMI[k]}`)
                .join(', ')}
            </span>
          </li>
        ))}
      </ul>
      <p className="chart-legend">
        {NOMI.map((nome, k) => (
          <LegendItem key={nome} kind="bar" color={COLORE[k]}>
            {nome[0].toUpperCase() + nome.slice(1)}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}

/* ---------- La mappa: dove sono stati i terremoti forti (CPTI15) — articolo «Perché l’Italia trema» ---------- */

type Forte = { anno: number; mese: number | null; giorno: number | null; area: string; mw: number; lat: number; lon: number };
const FORTI = fortiMappa.eventi as Forte[];
const CLASSI = [
  { da: 5.5, a: 6, nome: 'da 5,5 a 6', colore: 'var(--chart-3)' },
  { da: 6, a: 6.5, nome: 'da 6 a 6,5', colore: 'var(--chart-2)' },
  { da: 6.5, a: 10, nome: '6,5 o più', colore: 'var(--chart-1)' },
];
const classe = (m: number) => CLASSI.findIndex((c) => m >= c.da && m < c.a);
const mw1 = (m: number) => m.toFixed(1).replace('.', ',');

export function StrongQuakesMap() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const mw = Math.min(width, 560);
  const PAD = 8; // spazio per i cerchi più grandi vicino ai bordi (per esempio lo Ionio del 1743)
  const s = (mw - 2 * PAD) / ((LON1 - LON0) * K);
  const mh = (LAT1 - LAT0) * s + 2 * PAD;
  const x = (lon: number) => PAD + (lon - LON0) * K * s;
  const y = (lat: number) => PAD + (LAT1 - lat) * s;
  const r = (m: number) => 2 + (m - 5.5) * 4;
  const punti = [...FORTI].sort((a, b) => a.mw - b.mw);
  const piuForti = FORTI.filter((e) => e.mw >= 6.5);
  const [da, a] = fortiMappa.anni;
  return (
    <Figure
      title={`Dove sono stati i terremoti forti: ${fortiMappa.totale} dal ${da} al ${a}`}
      caption={
        <>
          Ogni punto è un terremoto di magnitudo momento 5,5 o più del catalogo storico CPTI15 dell’INGV; i punti più grandi
          sono i più forti ({fortiMappa.almeno6} di magnitudo 6 o più, {fortiMappa.almeno65} di 6,5 o più). Per i secoli più
          lontani il catalogo si basa sui documenti storici: è completo per le scosse di magnitudo 6 o più dal Seicento circa,
          mentre tra 5,5 e 6 ne mancano soprattutto nelle zone allora poco abitate e in mare. Il catalogo è italiano: copre
          l’Italia, i suoi mari e le zone di confine, non i Balcani né il Nord Africa.
        </>
      }
      source="INGV, catalogo CPTI15 v4.0"
      sourceHref="https://doi.org/10.13127/CPTI/CPTI15.4"
      table={
        <>
          <p>
            I terremoti di magnitudo 6,5 o più:{' '}
            {piuForti.map((e) => `${e.anno}, ${e.area}, ${mw1(e.mw)}`).join('; ')}.
          </p>
          <p>
            Il catalogo arriva al {a}. Coste: Natural Earth (pubblico dominio). Dati scaricati il {fortiMappa.scaricato}.
          </p>
        </>
      }
    >
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (
          <svg width={mw} height={mh} role="img" aria-label="Mappa dell'Italia con i terremoti forti dal 1600: si addensano lungo l'Appennino, in Calabria, nella Sicilia orientale e nelle Alpi orientali">
            {faglieData.coste.map((c, k) => (
              <path key={k} d={c.map(([lo, la], j) => `${j ? 'L' : 'M'}${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('')} className="learn-map__coast" />
            ))}
            {punti.map((p, k) => (
              <circle key={k} cx={x(p.lon)} cy={y(p.lat)} r={r(p.mw)} fill={CLASSI[classe(p.mw)].colore} className="learn-map__dot">
                <title>{`${p.anno}, ${p.area}: magnitudo ${mw1(p.mw)}`}</title>
              </circle>
            ))}
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {CLASSI.map((c) => (
          <LegendItem key={c.nome} kind="dot" color={c.colore}>
            Magnitudo {c.nome}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}

/* ---------- Le stesse zone, più volte (articolo «I grandi terremoti della storia d’Italia») ---------- */

export function RepeatZonesChart() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const ROW = 50;
  const M = { top: 6, right: 14, bottom: 30, left: 10 };
  const H = M.top + righeZone.length * ROW + M.bottom;
  const [da, a] = anniZone;
  const x = (anno: number) => M.left + ((anno - da) / (a - da)) * (width - M.left - M.right);
  const r = (m: number) => 3 + (m - 6) * 5;
  return (
    <Figure
      title="Le stesse zone, più volte"
      caption={
        <>
          Ogni cerchio è un terremoto di magnitudo momento 6 o più del catalogo storico CPTI15 dell’INGV, dal {da} al {a}:{' '}
          {totaleZone} in Italia e nei suoi mari, divisi in sette grandi zone (ne restano fuori {totaleFuori} con l’epicentro
          oltre confine). Per questa soglia il catalogo è completo dal 1620 circa. I cerchi più grandi sono i più forti. Le
          zone le abbiamo disegnate noi, raggruppando le «aree epicentrali» del catalogo.
        </>
      }
      source="INGV, catalogo CPTI15 v4.0"
      sourceHref="https://doi.org/10.13127/CPTI/CPTI15.4"
      table={
        <ul className="advice">
          {righeZone.map((z) => (
            <li key={z.nome}>
              {z.nome} ({z.eventi.length}): {z.eventi.map((e) => `${e.anno} ${e.area} ${e.mw.toFixed(2).replace('.', ',')}`).join('; ')}
            </li>
          ))}
        </ul>
      }
    >
      <div ref={ref} className="learn-chart" style={{ height: H }}>
        {width > 0 && (
          <svg width={width} height={H} role="img" aria-label={`Terremoti di magnitudo 6 o più dal ${da} al ${a}, zona per zona: le stesse zone sono state colpite più volte`}>
            <g className="grid">
              {[1600, 1700, 1800, 1900, 2000].map((yr) => (
                <line key={yr} x1={x(yr)} x2={x(yr)} y1={M.top} y2={H - M.bottom} />
              ))}
            </g>
            {righeZone.map((z, i) => {
              const y0 = M.top + i * ROW;
              return (
                <g key={z.nome}>
                  <text className="axis-label strong-label" x={M.left} y={y0 + 14}>
                    {`${z.nome}: ${z.eventi.length}`}
                  </text>
                  <line x1={M.left} x2={width - M.right} y1={y0 + 34} y2={y0 + 34} className="learn-zone-line" stroke="var(--border)" />
                  {z.eventi.map((e, k) => (
                    <circle key={k} cx={x(e.anno)} cy={y0 + 34} r={r(e.mw)} fill={CLASSI[classe(e.mw)].colore} fillOpacity={0.8} stroke="var(--surface)" strokeWidth={1.5}>
                      <title>{`${e.anno}, ${e.area}: magnitudo ${mw1(e.mw)}`}</title>
                    </circle>
                  ))}
                </g>
              );
            })}
            <g className="axis">
              {[1600, 1700, 1800, 1900, 2000].map((yr) => (
                <text key={yr} x={x(yr)} y={H - M.bottom + 20} textAnchor="middle">
                  {yr}
                </text>
              ))}
            </g>
          </svg>
        )}
      </div>
      <p className="chart-legend">
        {CLASSI.slice(1).map((c) => (
          <LegendItem key={c.nome} kind="dot" color={c.colore}>
            Magnitudo {c.nome}
          </LegendItem>
        ))}
      </p>
    </Figure>
  );
}

/* ---------- A che profondità tremano i vulcani (articolo «Terremoti e vulcani») ---------- */

type AreaProf = { id: string; nome: string; vulcano: boolean; raggioKm: number; terremoti: number; p10: number; mediana: number; p90: number; entro5km: number };
const km1 = (v: number) => v.toFixed(1).replace('.', ',');

export function VolcanoDepthChart() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const aree = vulcaniProf.aree as AreaProf[];
  const ROW = 52;
  const M = { top: 6, right: 16, bottom: 34, left: 10 };
  const MAX = 30;
  const H = M.top + aree.length * ROW + M.bottom;
  const x = (d: number) => M.left + (Math.max(0, Math.min(d, MAX)) / MAX) * (width - M.left - M.right);
  const ticks = [0, 5, 10, 15, 20, 25, 30];
  return (
    <Figure
      title="A che profondità tremano i vulcani"
      caption={
        <>
          Per ogni area, la barra va dal 10° al 90° percentile della profondità: ci stanno 8 terremoti su 10. Il punto è la
          profondità tipica (la mediana). Sono i terremoti di magnitudo 1 o più del catalogo nazionale dell’INGV, dal 2005
          al 2025, entro qualche chilometro da ogni vulcano (raggi scelti da noi); la zona di Norcia, nell’Appennino, serve
          da confronto. Sotto Vesuvio, Ischia e Campi Flegrei quasi tutti nascono entro 5 km; l’Etna ha sia scosse molto
          superficiali sia scosse profonde.
        </>
      }
      source="INGV, catalogo dei terremoti (FDSN)"
      sourceHref="https://doi.org/10.13127/ISIDe"
      table={
        <ul className="advice">
          {aree.map((a) => (
            <li key={a.id}>
              {a.nome} (entro {a.raggioKm} km): {formatInt(a.terremoti)} terremoti; profondità tipica {km1(a.mediana)} km; 8 su 10
              tra {km1(a.p10)} e {km1(a.p90)} km; {a.entro5km}% entro 5 km.
            </li>
          ))}
          <li>Dati scaricati il {vulcaniProf.scaricato}.</li>
        </ul>
      }
    >
      <div ref={ref} className="learn-chart" style={{ height: H }}>
        {width > 0 && (
          <svg width={width} height={H} role="img" aria-label="Profondità dei terremoti: pochi chilometri sotto Vesuvio, Ischia e Campi Flegrei; da pochi a decine di chilometri sotto l'Etna; circa 10 km nell'Appennino">
            <g className="grid">
              {ticks.map((t) => (
                <line key={t} x1={x(t)} x2={x(t)} y1={M.top} y2={H - M.bottom} />
              ))}
            </g>
            {aree.map((a, i) => {
              const y0 = M.top + i * ROW;
              const colore = a.vulcano ? 'var(--chart-2)' : 'var(--chart-1)';
              return (
                <g key={a.id}>
                  <text className="axis-label strong-label" x={M.left} y={y0 + 14}>
                    {`${a.nome}: ${km1(a.mediana)} km`}
                  </text>
                  <line x1={x(a.p10)} x2={x(a.p90)} y1={y0 + 34} y2={y0 + 34} stroke={colore} strokeWidth={8} strokeLinecap="round" opacity={0.45} />
                  <circle cx={x(a.mediana)} cy={y0 + 34} r={6} fill={colore} stroke="var(--surface)" strokeWidth={2}>
                    <title>{`${a.nome}: profondità tipica ${km1(a.mediana)} km, 8 su 10 tra ${km1(a.p10)} e ${km1(a.p90)} km`}</title>
                  </circle>
                </g>
              );
            })}
            <g className="axis">
              {ticks.map((t) => (
                <text key={t} x={x(t)} y={H - M.bottom + 18} textAnchor="middle">
                  {t}
                </text>
              ))}
              <text x={width - M.right} y={H - 2} textAnchor="end">
                profondità (km)
              </text>
            </g>
          </svg>
        )}
      </div>
      <p className="chart-legend">
        <LegendItem kind="dot" color="var(--chart-2)">Vulcani</LegendItem>
        <LegendItem kind="dot" color="var(--chart-1)">Appennino (confronto)</LegendItem>
      </p>
    </Figure>
  );
}

/* ---------- Quanto dura la rottura: durata secondo la magnitudo (SCARDEC) ---------- */

type FasciaDurata = { da: number; a: number; terremoti: number; p10: number; mediana: number; p90: number };
type DurataNota = { nome: string; italia: boolean; anno: number; mw: number; durata: number };
const sec = (v: number) => (v < 10 ? v.toFixed(1).replace('.', ',') : String(Math.round(v)));
const mag1 = (v: number) => v.toFixed(1).replace('.', ',');

export function RuptureDurationChart() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const fasce = durataRottura.fasce as FasciaDurata[];
  const noti = durataRottura.noti as DurataNota[];
  const giganti = noti.filter((n) => n.mw > fasce[fasce.length - 1].a);
  const italiani = noti.filter((n) => n.italia);
  const righe = [
    ...fasce.map((f) => ({ key: `f${f.da}`, etichetta: `${mag1(f.da)}–${mag1(f.a)}`, f, n: undefined as DurataNota | undefined })),
    ...giganti.map((n) => ({ key: n.nome, etichetta: `${n.nome} (${mag1(n.mw)})`, f: undefined as FasciaDurata | undefined, n })),
  ];
  const ROW = 24;
  const LAB = 118;
  const M = { top: 22, right: 14, bottom: 34, left: 6 };
  const H = M.top + righe.length * ROW + M.bottom;
  const [MIN, MAX] = [1, 200];
  const x = (s: number) =>
    M.left + LAB + ((Math.log10(Math.max(MIN, Math.min(s, MAX))) - Math.log10(MIN)) / (Math.log10(MAX) - Math.log10(MIN))) * (width - M.left - LAB - M.right);
  // Su schermo stretto le tacche vicine (100 e 200) si sovrappongono: meno tacche.
  const ticks = width < 420 ? [1, 3, 10, 30, 100] : [1, 2, 5, 10, 20, 50, 100, 200];
  const rigaDi = (mw: number) => fasce.findIndex((f) => mw >= f.da - 1e-9 && mw < f.a - 1e-9);
  return (
    <Figure
      title="Quanto dura la rottura"
      caption={
        <>
          Ogni riga è una fascia di magnitudo: la barra va dal 10° al 90° percentile della durata della rottura (ci stanno 8
          terremoti su 10), il punto è la durata tipica (la mediana). La scala dei secondi è logaritmica: tra 1 e 10 secondi
          c’è lo stesso spazio che tra 10 e 100. I triangoli sono cinque forti terremoti italiani poco profondi del database; in fondo, due giganti, ognuno
          da solo. Sono {formatInt(durataRottura.terremoti)} terremoti nel mondo dal 1992 al 2024, quasi tutti di magnitudo 5,8
          o più. La durata l’abbiamo misurata noi sulla curva di ogni terremoto, finché il ritmo di rilascio del momento
          sismico resta sopra il 10% del suo massimo: con questa scelta le code più deboli restano fuori, e per i giganti la
          rottura completa dura di più.
          Le magnitudo sono quelle stimate da SCARDEC.
        </>
      }
      source="Database SCARDEC (Vallée e Douet 2016, IPGP); elaborazione di Quake Italia"
      sourceHref="https://scardec.projects.sismo.ipgp.fr/"
      table={
        <ul className="advice">
          {fasce.map((f) => (
            <li key={f.da}>
              Magnitudo {mag1(f.da)}–{mag1(f.a)}: {formatInt(f.terremoti)} terremoti; durata tipica {sec(f.mediana)} s; 8 su 10 tra{' '}
              {sec(f.p10)} e {sec(f.p90)} s.
            </li>
          ))}
          {noti.map((n) => (
            <li key={n.nome}>
              {n.nome}: magnitudo {mag1(n.mw)}, rottura di circa {n.durata} s.
            </li>
          ))}
        </ul>
      }
    >
      <div ref={ref} className="learn-chart" style={{ height: H }}>
        {width > 0 && (
          <svg width={width} height={H} role="img" aria-label="Durata della rottura secondo la magnitudo: pochi secondi sotto magnitudo 6, una decina di secondi verso 6,5-7, decine di secondi oltre 7,5, più di un minuto per i giganti">
            <text className="axis-label" x={M.left} y={12}>
              magnitudo
            </text>
            <g className="grid">
              {ticks.map((t) => (
                <line key={t} x1={x(t)} x2={x(t)} y1={M.top - 4} y2={H - M.bottom} />
              ))}
            </g>
            {righe.map((r, i) => {
              const y = M.top + i * ROW + ROW / 2;
              return (
                <g key={r.key}>
                  <text className="axis-label" x={M.left} y={y} dy="0.32em">
                    {r.etichetta}
                  </text>
                  {r.f && (
                    <>
                      <line x1={x(r.f.p10)} x2={x(r.f.p90)} y1={y} y2={y} stroke="var(--chart-2)" strokeWidth={8} strokeLinecap="round" opacity={0.4} />
                      <circle cx={x(r.f.mediana)} cy={y} r={5} fill="var(--chart-2)" stroke="var(--surface)" strokeWidth={2}>
                        <title>{`Magnitudo ${mag1(r.f.da)}–${mag1(r.f.a)}: durata tipica ${sec(r.f.mediana)} s, 8 su 10 tra ${sec(r.f.p10)} e ${sec(r.f.p90)} s (${r.f.terremoti} terremoti)`}</title>
                      </circle>
                    </>
                  )}
                  {r.n && (
                    <circle cx={x(r.n.durata)} cy={y} r={5} fill="var(--chart-2)" stroke="var(--surface)" strokeWidth={2}>
                      <title>{`${r.n.nome}: magnitudo ${mag1(r.n.mw)}, circa ${r.n.durata} s`}</title>
                    </circle>
                  )}
                </g>
              );
            })}
            {italiani.map((n) => {
              const i = rigaDi(n.mw);
              if (i < 0) return null;
              const cx = x(n.durata);
              const cy = M.top + i * ROW + ROW / 2;
              return (
                <path key={n.nome} d={`M${cx},${cy - 8} l5,8 h-10 z`} fill="var(--chart-1)" stroke="var(--surface)" strokeWidth={1}>
                  <title>{`${n.nome}: magnitudo ${mag1(n.mw)}, circa ${n.durata} s`}</title>
                </path>
              );
            })}
            <g className="axis">
              {ticks.map((t) => (
                <text key={t} x={x(t)} y={H - M.bottom + 18} textAnchor="middle">
                  {t}
                </text>
              ))}
              <text x={width - M.right} y={H - 2} textAnchor="end">
                durata della rottura (secondi)
              </text>
            </g>
          </svg>
        )}
      </div>
      <p className="chart-legend">
        <LegendItem kind="dot" color="var(--chart-2)">Terremoti nel mondo</LegendItem>
        <span className="chart-legend__item">
          <svg width="12" height="10" aria-hidden="true">
            <path d="M6,0 l6,10 h-12 z" fill="var(--chart-1)" />
          </svg>
          Terremoti italiani
        </span>
      </p>
    </Figure>
  );
}
