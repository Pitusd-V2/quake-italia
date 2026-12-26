/**
 * Figura dell'articolo sui terremoti profondi: la sezione dallo Ionio al Tirreno, con le proporzioni vere.
 * Dati: scripts/build-profondi-data.mjs (catalogo INGV, CC BY 4.0; costa di Natural Earth).
 */
import data from '../data/learn/profondi.json';
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import { formatInt } from '../lib/format';

const W = 320;
const [SINISTRA, DESTRA, SOPRA] = [34, 6, 30];
const PROFONDO = 650;
/** Un chilometro ha la stessa lunghezza in orizzontale e in verticale. */
const SCALA = (W - SINISTRA - DESTRA) / data.lunghezzaKm;
const H = Math.round(SOPRA + PROFONDO * SCALA + 24);
/** Lo Ionio sta a destra, come nella mappa sopra la sezione. */
const x = (d: number) => W - DESTRA - d * SCALA;
const y = (z: number) => SOPRA + z * SCALA;

const MW = 320;
const q = data.riquadro;
const K = Math.cos((39.4 * Math.PI) / 180);
const MS = MW / ((q.maxLon - q.minLon) * K);
const MH = Math.round((q.maxLat - q.minLat) * MS);
const mx = (lon: number) => (lon - q.minLon) * K * MS;
const my = (lat: number) => (q.maxLat - lat) * MS;
const num = (v: number) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });

export function TerremotiProfondiSection() {
  const [terraDa, terraA] = data.terra;
  const fasce = [0, 100, 200, 300, 400, 500, 650];
  return (
    <Figure
      title="Sotto la Calabria e il Tirreno, visti di fianco"
      caption={
        <>
          <strong>Ogni punto è una scossa</strong> di magnitudo {num(data.soglia)} o più, dal {data.da} al {data.fino}, entro{' '}
          {data.fasciaKm} km dalla linea tratteggiata nella mappa ({formatInt(data.totale)} in tutto). In basso è più
          profondo, con le proporzioni vere. Le scosse scendono dallo Ionio verso il Tirreno: {formatInt(data.oltre100)}{' '}
          sono sotto i 100 km, {formatInt(data.oltre300)} sotto i 300, la più profonda a {data.piuProfonda.km} km.
        </>
      }
      source="Catalogo dei terremoti INGV, licenza CC BY 4.0; costa di Natural Earth"
      sourceHref="https://terremoti.ingv.it/"
      table={
        <>
          <table>
            <caption>Quante scosse a ogni profondità</caption>
            <thead>
              <tr>
                <th scope="col">Profondità</th>
                <th scope="col">Scosse</th>
              </tr>
            </thead>
            <tbody>
              {fasce.slice(1).map((fino, i) => (
                <tr key={fino}>
                  <th scope="row">
                    {i === 0 ? `fino a ${fino} km` : `da ${fasce[i]} a ${fino} km`}
                  </th>
                  <td>{formatInt(data.punti.filter(([, z]) => (i === 0 || z > fasce[i]) && z <= fino).length)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            La linea, la fascia e la soglia le abbiamo scelte noi. Dati scaricati il {data.scaricato}:{' '}
            <ExternalLink href={data.url}>la richiesta al catalogo INGV</ExternalLink>.
          </p>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${MW} ${MH}`}
        className="diagram"
        role="img"
        aria-label="Mappa dell’Italia meridionale: la linea della sezione va dal mar Ionio, a est della Calabria, al Tirreno al largo del Lazio."
      >
        {data.coste.map((tratto, i) => (
          <polyline
            key={i}
            points={tratto.map(([lon, lat]) => `${mx(lon).toFixed(1)},${my(lat).toFixed(1)}`).join(' ')}
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="0.8"
          />
        ))}
        <line x1={mx(data.A.lon)} y1={my(data.A.lat)} x2={mx(data.B.lon)} y2={my(data.B.lat)} stroke="var(--text)" strokeWidth="1.6" strokeDasharray="5 3" />
        <circle cx={mx(data.A.lon)} cy={my(data.A.lat)} r="3.5" fill="var(--text)" />
        <circle cx={mx(data.B.lon)} cy={my(data.B.lat)} r="3.5" fill="var(--text)" />
        <text x={mx(data.A.lon)} y={my(data.A.lat) + 15} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
          Ionio
        </text>
        <text x={mx(data.B.lon)} y={my(data.B.lat) - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
          Tirreno
        </text>
        <text x={mx(16.45)} y={my(39.05)} textAnchor="middle" fontSize="10" fill="var(--text-muted)">
          Calabria
        </text>
        <text x={mx(14.1)} y={my(37.65)} textAnchor="middle" fontSize="10" fill="var(--text-muted)">
          Sicilia
        </text>
      </svg>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="diagram"
        role="img"
        aria-label={`Sezione in profondità: vicino allo Ionio le scosse sono poco profonde, verso il Tirreno scendono lungo una fascia inclinata fino a ${data.piuProfonda.km} chilometri.`}
      >
        {[0, 100, 200, 300, 400, 500, 600].map((z) => (
          <g key={z}>
            <line x1={SINISTRA} y1={y(z)} x2={W - DESTRA} y2={y(z)} stroke="var(--border)" />
            <text x={SINISTRA - 4} y={y(z) + 3.5} textAnchor="end" fontSize="10" fill="var(--text-muted)">
              {z}
            </text>
          </g>
        ))}
        <line x1={x(terraDa)} y1={y(0)} x2={x(terraA)} y2={y(0)} stroke="var(--text)" strokeWidth="5" />
        <text x={x((terraDa + terraA) / 2)} y="20" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text)">
          Calabria
        </text>
        <text x={SINISTRA} y="10" fontSize="10" fill="var(--text)">
          verso il Lazio
        </text>
        <text x={W - DESTRA} y="10" textAnchor="end" fontSize="10" fill="var(--text)">
          Ionio
        </text>
        {data.punti.map(([d, z, m], i) => (
          <circle key={i} cx={x(d)} cy={y(z)} r={m >= 4 ? 2.6 : 1.3} fill="var(--chart-2)" />
        ))}
        <text x="2" y={H - 6} fontSize="10" fill="var(--text-muted)">
          profondità in km · punti grandi: magnitudo 4 o più
        </text>
      </svg>
    </Figure>
  );
}
