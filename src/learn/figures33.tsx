/**
 * Figura dell'articolo «2012, l'Emilia».
 * Dati: scosse di magnitudo 4 o più tra il 19 maggio e il 4 giugno 2012, dal servizio eventi dell'INGV (CC BY 4.0),
 * preparati da scripts/build-emilia2012-data.mjs.
 * Lo schema del capannone è disegnato da noi su quanto descrivono Magliulo e altri (2014) e Bournas e altri (2014): non è in scala e non
 * rappresenta un edificio preciso.
 */
import { useState } from 'react';
import { useWidth } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/emilia2012.json';

type Vista = 'tempo' | 'capannone';
type Scossa = { id: string; quando: string; tipo: string; mag: number; luogo: string };

const SCOSSE = dati.scosse as Scossa[];
const SERVIZIO = 'https://webservices.ingv.it/fdsnws/event/1/';
const STUDIO = 'https://doi.org/10.1193/091012eqs285m';

const virgola = (m: number) => m.toFixed(1).replace('.', ',');
const quando = (utc: string) =>
  new Date(`${utc}Z`).toLocaleString('it-IT', { timeZone: 'Europe/Rome', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** Inizio dell'asse: la mezzanotte italiana del 20 maggio (ora estiva, UTC+2). */
const INIZIO = Date.parse('2012-05-19T22:00:00Z');
const GIORNI = 15;
const TACCHE = [
  { g: 0, testo: '20 mag' },
  { g: 9, testo: '29 mag' },
  { g: GIORNI, testo: '3 giu' },
];

/** Ogni scossa è un’asta: l’altezza è la magnitudo. */
function Aste({ larghezza }: { larghezza: number }) {
  const W = larghezza;
  const sinistra = 24;
  const destra = 14;
  const sopra = 18;
  const base = 196;
  const x = (utc: string) => sinistra + 6 + ((Date.parse(`${utc}Z`) - INIZIO) / (GIORNI * 86_400_000)) * (W - sinistra - destra - 6);
  const xg = (g: number) => sinistra + 6 + (g / GIORNI) * (W - sinistra - destra - 6);
  const y = (m: number) => base - ((m - 4) / 2) * (base - sopra);
  const principale = (s: Scossa) => dati.principali.includes(s.id);

  return (
    <svg
      width={W}
      height={base + 22}
      role="img"
      aria-label={`Le ${dati.totale} scosse di magnitudo 4 o più: un primo gruppo il 20 maggio, con la più forte di magnitudo 5,8, e un secondo il 29 maggio, con una di 5,6.`}
    >
      {[4, 5, 6].map((m) => (
        <g key={m}>
          <path d={`M${sinistra},${y(m)}H${W}`} stroke="var(--border)" strokeWidth={1} />
          <text x={sinistra - 5} y={y(m) + 4} textAnchor="end" fontSize={11} fill="var(--text-muted)">
            {m}
          </text>
        </g>
      ))}
      {SCOSSE.map((s) => (
        <g key={s.id}>
          <path d={`M${x(s.quando)},${base}V${y(s.mag)}`} stroke={principale(s) ? 'var(--chart-2)' : 'var(--chart-1)'} strokeWidth={principale(s) ? 2.6 : 1.4} />
          <circle cx={x(s.quando)} cy={y(s.mag)} r={principale(s) ? 5 : 2.8} fill={principale(s) ? 'var(--chart-2)' : 'var(--chart-1)'} />
        </g>
      ))}
      {SCOSSE.filter(principale).map((s) => (
        <text key={s.id} x={x(s.quando) + 9} y={y(s.mag) + 4} fontSize={12} fontWeight={700} fill="var(--text)">
          {virgola(s.mag)}
        </text>
      ))}
      {TACCHE.map((t) => (
        <text key={t.g} x={xg(t.g)} y={base + 16} textAnchor={t.g === 0 ? 'start' : t.g === GIORNI ? 'end' : 'middle'} fontSize={11} fill="var(--text-muted)">
          {t.testo}
        </text>
      ))}
    </svg>
  );
}

/** Lo stesso capannone da fermo e durante una scossa: la trave è solo appoggiata sui pilastri. */
function Capannone({ larghezza }: { larghezza: number }) {
  const W = larghezza;
  const meta = W / 2;
  const suolo = 190;
  const testo = (x: number, y: number, t: string, forte = false) => (
    <text x={x} y={y} textAnchor="middle" fontSize={12} fontWeight={forte ? 700 : 400} fill="var(--text)">
      {t}
    </text>
  );
  const cemento = { fill: 'color-mix(in srgb, var(--text-muted) 40%, var(--surface))', stroke: 'var(--text)', strokeWidth: 1.3 };
  const pannello = { fill: 'color-mix(in srgb, var(--chart-1) 22%, var(--surface))', stroke: 'var(--text)', strokeWidth: 1.2 };
  const a = meta * 0.24;
  const b = meta * 0.76;
  // Nella metà di destra serve più spazio a sinistra, per il pannello che cade.
  const c = meta * 0.42;
  const d = meta * 0.84;

  return (
    <svg
      width={W}
      height={suolo + 46}
      role="img"
      aria-label="Schema di un capannone prefabbricato. A sinistra, fermo: una trave appoggiata su due pilastri e un pannello di parete. A destra, durante una scossa: i pilastri si piegano in direzioni diverse, la trave perde l’appoggio e il pannello si stacca."
    >
      {testo(meta * 0.5, 16, 'Fermo', true)}
      {testo(meta * 1.5, 16, 'Con la scossa', true)}
      <path d={`M${meta},28V${suolo + 6}`} stroke="var(--border)" strokeWidth={1} />

      {/* fermo */}
      <rect x={a - 6} y={74} width={12} height={suolo - 74} {...cemento} />
      <rect x={b - 6} y={74} width={12} height={suolo - 74} {...cemento} />
      <rect x={a - 10} y={58} width={b - a + 20} height={16} {...cemento} />
      <rect x={a - 22} y={82} width={11} height={suolo - 88} {...pannello} />

      {/* durante la scossa */}
      <path d={`M${meta + c - 6},${suolo}L${meta + c - 19},74h12L${meta + c + 6},${suolo}z`} {...cemento} />
      <path d={`M${meta + d - 6},${suolo}L${meta + d + 6},74h12L${meta + d + 6},${suolo}z`} {...cemento} />
      <rect x={meta + c - 22} y={74} width={d - c + 18} height={16} transform={`rotate(24 ${meta + c - 14} 74) translate(0 -16)`} {...cemento} />
      <rect x={meta + c - 22} y={98} width={11} height={suolo - 106} transform={`rotate(-20 ${meta + c - 16} ${suolo - 8})`} {...pannello} />

      <path d={`M4,${suolo}H${W - 4}`} stroke="var(--text)" strokeWidth={1.5} />
      {testo(meta * 0.5, suolo + 20, 'trave appoggiata')}
      {testo(meta * 0.5, suolo + 36, 'sui pilastri')}
      {testo(meta * 1.5, suolo + 20, 'la trave scivola,')}
      {testo(meta * 1.5, suolo + 36, 'il pannello cade')}
    </svg>
  );
}

export function Emilia2012Section() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('tempo');
  const larghezza = Math.min(width, 520);

  return (
    <Figure
      title={vista === 'tempo' ? 'Maggio 2012: due volte in nove giorni' : 'Perché un capannone può crollare'}
      caption={
        vista === 'tempo' ? (
          <>
            <strong>Ogni asta</strong> è una scossa di magnitudo 4 o più entro {dati.raggioKm} km dalla zona colpita: più è
            alta, più la magnitudo è grande. In arancione le due più forti, il 20 e il 29 maggio.
          </>
        ) : (
          <>
            <strong>Uno schema, non in scala.</strong> Nei capannoni prefabbricati colpiti nel 2012 i danni principali
            furono due: travi ed elementi del tetto che persero l’appoggio, dove erano tenuti dal solo attrito, e pannelli
            di parete che si staccarono. Il disegno è nostro e non mostra un edificio preciso.
          </>
        )
      }
      source={vista === 'tempo' ? 'INGV, servizio eventi (FDSN), licenza CC BY 4.0' : 'Schema nostro da Magliulo e altri (2014) e Bournas e altri (2014)'}
      sourceHref={vista === 'tempo' ? SERVIZIO : STUDIO}
      table={
        <>
          <table>
            <caption>Le scosse di magnitudo 4,9 o più</caption>
            <thead>
              <tr>
                <th scope="col">Quando</th>
                <th scope="col">Magnitudo</th>
              </tr>
            </thead>
            <tbody>
              {SCOSSE.filter((s) => s.mag >= 4.9).map((s) => (
                <tr key={s.id}>
                  <th scope="row">{quando(s.quando)}</th>
                  <td>
                    {s.tipo} {virgola(s.mag)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Ora italiana. Dati scaricati il {dati.scaricato} dal{' '}
            <ExternalLink href={SERVIZIO}>servizio eventi dell’INGV</ExternalLink>: in tutto {dati.totale} scosse di
            magnitudo 4 o più tra il 19 maggio e il 4 giugno. Le magnitudo sono di tipi diversi: ML (locale) e Mw
            (momento).
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa vedere"
        options={[
          { value: 'tempo', label: 'Le scosse' },
          { value: 'capannone', label: 'Il capannone' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div ref={ref} className="learn-chart learn-map">
        {width > 0 && (vista === 'tempo' ? <Aste larghezza={larghezza} /> : <Capannone larghezza={larghezza} />)}
      </div>
    </Figure>
  );
}
