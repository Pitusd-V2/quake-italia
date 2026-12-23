/**
 * Figura dell'articolo «Terremoti causati dall'uomo».
 * Vista 1: terremoti di magnitudo 3 o più in Oklahoma, anno per anno (catalogo USGS, pubblico dominio), preparati da
 * scripts/build-indotti-data.mjs. Vista 2: schema nostro dei modi in cui l'uomo può provocare scosse.
 */
import { useState } from 'react';
import { useWidth } from '../components/charts/ChartFrame';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import dati from '../data/learn/indotti.json';

type Vista = 'oklahoma' | 'schema';

const intero = (n: number) => n.toLocaleString('it-IT');

/** I tre modi: che cosa si fa e che cosa cambia in profondità. */
const MODI = [
  {
    id: 'iniettare',
    titolo: '1. Iniettare liquidi',
    testo: 'L’acqua spinta in profondità alza la pressione. Se arriva a una faglia, la rende più facile da muovere.',
  },
  {
    id: 'peso',
    titolo: '2. Aggiungere un peso',
    testo: 'Un grande lago dietro una diga preme sul terreno, e l’acqua filtra verso il basso.',
  },
  {
    id: 'togliere',
    titolo: '3. Togliere',
    testo: 'Estrarre gas, petrolio, acqua o roccia cambia le forze sulle rocce intorno.',
  },
];

/** Un piccolo disegno in sezione: cielo sopra, roccia sotto, una faglia inclinata a destra. */
function Disegno({ modo }: { modo: string }) {
  return (
    <svg viewBox="0 0 240 110" width="240" height="110" aria-hidden="true" style={{ maxWidth: '100%', height: 'auto' }}>
      <rect x="0" y="34" width="240" height="76" fill="var(--surface-2)" />
      <line x1="0" x2="240" y1="34" y2="34" stroke="var(--text-muted)" strokeWidth="1.5" />
      <line x1="138" y1="104" x2="206" y2="44" stroke="var(--chart-fit)" strokeWidth="3" />
      <text x="212" y="62" fontSize="11" fill="var(--text)">
        faglia
      </text>
      {modo === 'iniettare' && (
        <g>
          <rect x="56" y="14" width="8" height="70" fill="var(--chart-1)" />
          <path d="M60,6v16M55,17l5,6 5-6" fill="none" stroke="var(--text)" strokeWidth="1.8" />
          {[14, 26, 38].map((r) => (
            <ellipse key={r} cx="60" cy="84" rx={r * 2} ry={r * 0.55} fill="none" stroke="var(--chart-1)" strokeWidth="1.5" opacity={1 - r / 60} />
          ))}
          <text x="70" y="26" fontSize="11" fill="var(--text)">
            pozzo
          </text>
        </g>
      )}
      {modo === 'peso' && (
        <g>
          <path d="M20,34 L104,34 L104,14 L40,14 Z" fill="var(--chart-1)" opacity="0.55" />
          <path d="M104,34 L104,8 L116,34 Z" fill="var(--text-muted)" />
          {[44, 66, 88].map((x) => (
            <path key={x} d={`M${x},40v24M${x - 5},58l5,7 5-7`} fill="none" stroke="var(--text)" strokeWidth="1.8" />
          ))}
          <text x="46" y="28" fontSize="11" fill="var(--text)">
            lago
          </text>
        </g>
      )}
      {modo === 'togliere' && (
        <g>
          <ellipse cx="66" cy="82" rx="46" ry="12" fill="var(--surface)" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 3" />
          <rect x="62" y="14" width="8" height="66" fill="var(--text-muted)" />
          <path d="M66,24v-18M61,12l5,-7 5,7" fill="none" stroke="var(--text)" strokeWidth="1.8" />
          <text x="76" y="26" fontSize="11" fill="var(--text)">
            estrazione
          </text>
        </g>
      )}
    </svg>
  );
}

export function IndottiSection() {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [vista, setVista] = useState<Vista>('oklahoma');
  const larghezza = Math.min(width, 560);
  const h = 220;
  const sx = 34;
  const passo = (larghezza - sx) / dati.anni.length;
  const tetto = 1000;
  const gy = (n: number) => 14 + (1 - n / tetto) * (h - 40);
  const etichette = new Map([
    [2008, dati.anni.find((a) => a.anno === 2008)!.scosse],
    [dati.massimo.anno, dati.massimo.scosse],
    [2025, dati.anni.find((a) => a.anno === 2025)!.scosse],
  ]);

  return (
    <Figure
      title={vista === 'oklahoma' ? 'Oklahoma: terremoti di magnitudo 3 o più, anno per anno' : 'Tre modi di disturbare una faglia'}
      caption={
        vista === 'oklahoma' ? (
          <>
            <strong>Ogni barra</strong> è un anno. Fino al 2008 erano in media {dati.mediaFinoAl2008.toLocaleString('it-IT')}{' '}
            scosse l’anno; nel {dati.massimo.anno} furono {intero(dati.massimo.scosse)}. Secondo l’USGS la causa principale
            è l’acqua di scarto di petrolio e gas, iniettata in profondità. Il conteggio dal catalogo è nostro.
          </>
        ) : (
          <>
            <strong>Uno schema nostro, non in scala.</strong> Per le scosse più forti la faglia c’era già: le attività umane
            cambiano di poco le forze che la tengono ferma.
          </>
        )
      }
      source={vista === 'oklahoma' ? 'Catalogo USGS (ANSS ComCat), pubblico dominio; confini Natural Earth' : undefined}
      sourceHref={vista === 'oklahoma' ? 'https://earthquake.usgs.gov/data/comcat/' : undefined}
      table={
        <>
          <table>
            <caption>Oklahoma: terremoti di magnitudo 3 o più</caption>
            <thead>
              <tr>
                <th scope="col">Anno</th>
                <th scope="col">Scosse</th>
              </tr>
            </thead>
            <tbody>
              {dati.anni.map((a) => (
                <tr key={a.anno}>
                  <th scope="row">{a.anno}</th>
                  <td>{intero(a.scosse)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Dati scaricati il {dati.scaricato} dal <ExternalLink href="https://earthquake.usgs.gov/data/comcat/">catalogo USGS</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'oklahoma', label: 'L’Oklahoma' },
          { value: 'schema', label: 'Tre modi' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <div ref={ref} className="learn-chart">
        {width > 0 && vista === 'oklahoma' && (
          <svg
            width={larghezza}
            height={h}
            role="img"
            aria-label={`Grafico a barre: in Oklahoma poche scosse l’anno fino al 2008, ${intero(dati.massimo.scosse)} nel ${dati.massimo.anno}, poi di nuovo poche. I numeri sono nella tabella.`}
          >
            {[0, 250, 500, 750, 1000].map((n) => (
              <g key={n}>
                <line x1={sx} x2={larghezza} y1={gy(n)} y2={gy(n)} stroke="var(--chart-grid)" />
                <text x={sx - 6} y={gy(n) + 4} textAnchor="end" fontSize={11} fill="var(--text-muted)">
                  {intero(n)}
                </text>
              </g>
            ))}
            {dati.anni.map((a, k) => (
              <rect key={a.anno} x={sx + k * passo + 0.5} y={gy(a.scosse)} width={Math.max(passo - 1.5, 1)} height={gy(0) - gy(a.scosse)} fill="var(--chart-1)" />
            ))}
            {[...etichette].map(([anno, n]) => (
              <text key={anno} x={Math.min(sx + (anno - 1990 + 0.5) * passo, larghezza - 8)} y={gy(n) - 5} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text)">
                {intero(n)}
              </text>
            ))}
            {[1990, 2000, 2008, 2015, 2025].map((a) => (
              <text key={a} x={sx + (a - 1990 + 0.5) * passo} y={h - 8} textAnchor={a === 2025 ? 'end' : 'middle'} fontSize={11} fill="var(--text-muted)">
                {a}
              </text>
            ))}
          </svg>
        )}
      </div>
      {vista === 'schema' && (
        <ul className="stack-sm" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {MODI.map((m) => (
            <li key={m.id}>
              <span className="strong">{m.titolo}</span>
              <div>
                <Disegno modo={m.id} />
              </div>
              <span>{m.testo}</span>
            </li>
          ))}
        </ul>
      )}
    </Figure>
  );
}
