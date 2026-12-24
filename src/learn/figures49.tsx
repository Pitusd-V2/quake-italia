/**
 * Figura dell'articolo «I Colli Albani»: i terremoti localizzati dall'INGV intorno ai Colli Albani (dal 2005).
 * Dati: scripts/build-collialbani-data.mjs (catalogo INGV; posizione dei paesi e dei laghi da OpenStreetMap).
 */
import { useState } from 'react';
import data from '../data/learn/collialbani.json';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'mappa' | 'anni';

const W = 320;
const lonMin = Number(data.riquadro.minlon);
const lonMax = Number(data.riquadro.maxlon);
const latMin = Number(data.riquadro.minlat);
const latMax = Number(data.riquadro.maxlat);
const KM_LAT = 111.2;
const kmLon = KM_LAT * Math.cos((((latMin + latMax) / 2) * Math.PI) / 180);
const perKm = W / ((lonMax - lonMin) * kmLon);
const H = Math.round((latMax - latMin) * KM_LAT * perKm);
const x = (lon: number) => (lon - lonMin) * kmLon * perKm;
const y = (lat: number) => (latMax - lat) * KM_LAT * perKm;
const raggio = (mag: number) => (mag >= 3 ? 7 : mag >= 2 ? 4.5 : mag >= 1 ? 2.6 : 1.8);

const num = (v: number) => v.toLocaleString('it-IT', { useGrouping: 'always', maximumFractionDigits: 1 });

export function ColliAlbaniSection() {
  const [vista, setVista] = useState<Vista>('mappa');
  const max = Math.max(...data.anni.map((a) => a.m2));
  const paesi = data.luoghi.filter((l) => l.lon >= lonMin && l.lon <= lonMax && l.lat >= latMin && l.lat <= latMax);

  return (
    <Figure
      title={vista === 'mappa' ? 'Le scosse intorno ai Colli Albani' : 'Anno per anno: da magnitudo 2 in su'}
      caption={
        vista === 'mappa' ? (
          <>
            <strong>{num(data.totale)} terremoti</strong> localizzati dall’INGV dal 16 aprile 2005 al 30 novembre 2026. La
            metà sta a meno di {num(data.profonditaMediana)} km di profondità; il più forte fu di magnitudo{' '}
            {num(data.piuForte.mag)}, nel 2008. Cerchio più grande, scossa più forte.
          </>
        ) : (
          <>
            <strong>Poche e irregolari.</strong> In tutto il periodo sono {num(data.m2)} le scosse di magnitudo 2 o più. Il
            2005 comincia il 16 aprile e il 2026 finisce il 30 novembre.
          </>
        )
      }
      source="Catalogo dei terremoti dell’INGV"
      sourceHref="https://doi.org/10.13127/ISIDe"
      table={
        <>
          <table>
            <caption>Terremoti nel riquadro dei Colli Albani, per anno</caption>
            <thead>
              <tr>
                <th scope="col">Anno</th>
                <th scope="col">Tutti</th>
                <th scope="col">Magnitudo 2 o più</th>
              </tr>
            </thead>
            <tbody>
              {data.anni.map((a) => (
                <tr key={a.anno}>
                  <th scope="row">{a.anno}</th>
                  <td>{num(a.tutti)}</td>
                  <td>{num(a.m2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Il riquadro è una scelta nostra, non il confine del vulcano: {num(latMin)}–{num(latMax)} N, {num(lonMin)}–
            {num(lonMax)} E. Le scosse più piccole dipendono anche da quante stazioni ascoltano. Per alcune la profondità è fissata a 10 km dal calcolo. Posizione di paesi e laghi:{' '}
            <ExternalLink href="https://www.openstreetmap.org/copyright">© contributori di OpenStreetMap</ExternalLink>.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'mappa', label: 'Dove' },
          { value: 'anni', label: 'Quando' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'mappa' ? (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="diagram"
          role="img"
          aria-label={`Mappa di ${data.totale} terremoti intorno ai Colli Albani: sono sparsi tra Ciampino, Frascati, Rocca di Papa, Albano e Velletri.`}
        >
          <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="8" fill="var(--surface-2)" stroke="var(--border)" />
          {data.punti.map(([lon, lat, , mag], i) => (
            <circle key={i} cx={x(lon!)} cy={y(lat!)} r={raggio(mag!)} fill="var(--chart-1)" fillOpacity="0.4" stroke="var(--chart-1)" strokeWidth="0.6" />
          ))}
          {paesi.map((l) => (
            <g key={l.nome}>
              <rect x={x(l.lon) - 2.5} y={y(l.lat) - 2.5} width="5" height="5" fill="var(--text)" />
              <text
                x={x(l.lon) + 5}
                y={y(l.lat) + 4}
                fontSize="11"
                fontWeight="700"
                fontStyle={l.nome.startsWith('Lago') ? 'italic' : 'normal'}
                fill="var(--text)"
                stroke="var(--surface-2)"
                strokeWidth="3"
                paintOrder="stroke"
              >
                {l.nome}
              </text>
            </g>
          ))}
          <text x="8" y="16" fontSize="11" fontWeight="700" fill="var(--text)" stroke="var(--surface-2)" strokeWidth="5" paintOrder="stroke">
            ↖ Roma
          </text>
          <line x1="10" x2={10 + 5 * perKm} y1={H - 12} y2={H - 12} stroke="var(--text)" strokeWidth="2" />
          <text x="10" y={H - 17} fontSize="10" fill="var(--text)">
            5 km
          </text>
        </svg>
      ) : (
        <ul className="hbars hbars--wide-label" aria-label="Terremoti di magnitudo 2 o più per anno">
          {data.anni.map((a) => (
            <li key={a.anno}>
              <span>{a.anno}</span>
              <span className="hbars__value">{num(a.m2)}</span>
              <span className="hbars__track" aria-hidden="true">
                <span style={{ width: `${(a.m2 / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Figure>
  );
}
