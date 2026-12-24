/**
 * Figura dell'articolo sull'intelligenza artificiale: la sequenza del 2016-2017 in due cataloghi, INGV e Tan e altri.
 * Dati: scripts/build-intelligenza-data.mjs.
 */
import { useState } from 'react';
import data from '../data/learn/intelligenza.json';
import { Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'ingv' | 'ia' | 'quante';

const W = 320;
const F = data.fetta;
const perKm = W / (2 * F.mezzaLunghezza);
const cella = F.passo * perKm;
const SOPRA = 30;
const H = Math.round(F.profondita * perKm);
/** Posizione lungo il profilo (km dal centro) di Norcia e del Monte Vettore, misurata da noi. */
const LUOGHI = [
  { nome: 'Norcia', s: -8.2 },
  { nome: 'Monte Vettore', s: 6.6 },
];
const SOGLIE = [
  { da: 1, a: 1, opacita: 0.3, testo: '1 scossa' },
  { da: 2, a: 4, opacita: 0.55, testo: 'da 2 a 4' },
  { da: 5, a: 19, opacita: 0.8, testo: 'da 5 a 19' },
  { da: 20, a: Infinity, opacita: 1, testo: '20 o più' },
];

const num = (v: number) => v.toLocaleString('it-IT', { useGrouping: 'always' });

function disegno(quadretti: number[][]) {
  return SOGLIE.map((t) =>
    quadretti
      .filter((q) => q[2]! >= t.da && q[2]! <= t.a)
      .map((q) => `M${q[0]! * cella} ${SOPRA + q[1]! * cella}h${cella}v${cella}h${-cella}z`)
      .join(''),
  );
}

export function IntelligenzaSection() {
  const [vista, setVista] = useState<Vista>('ingv');
  const cat = vista === 'ia' ? data.ia : data.ingv;
  const max = Math.max(...data.ia.classi);

  return (
    <Figure
      title={vista === 'quante' ? 'Quante scosse, per magnitudo' : 'Una fetta di terreno tra Norcia e il Vettore'}
      caption={
        vista === 'ingv' ? (
          <>
            <strong>Catalogo dell’INGV:</strong> {num(data.ingv.nellaFetta)} scosse in questa fetta,{' '}
            {num(data.ingv.totale)} in tutta la zona, dal 15 agosto 2016 al 15 agosto 2017. Più il quadretto è scuro, più
            scosse ci sono cadute.
          </>
        ) : vista === 'ia' ? (
          <>
            <strong>Catalogo con l’apprendimento automatico:</strong> {num(data.ia.nellaFetta)} scosse nella fetta,{' '}
            {num(data.ia.totale)} in tutta la zona. Le linee si fanno più nette, anche perché le posizioni sono state ricalcolate tutte insieme. Non è il catalogo ufficiale.
          </>
        ) : (
          <>
            <strong>La differenza sta nelle scosse piccolissime.</strong> Dalla magnitudo 2 in su il catalogo con l’IA ne
            ha meno. Le magnitudo dei due cataloghi sono stimate in modi diversi, quindi il confronto è indicativo.
          </>
        )
      }
      source="INGV, ISIDe; Tan, Waldhauser ed Ellsworth (2021)"
      sourceHref="https://doi.org/10.5281/zenodo.4736089"
      table={
        <>
          <table>
            <caption>Scosse in tutta la zona, per classe di magnitudo</caption>
            <thead>
              <tr>
                <th scope="col">Magnitudo</th>
                <th scope="col">INGV</th>
                <th scope="col">Con l’IA</th>
              </tr>
            </thead>
            <tbody>
              {data.classi.map((c, i) => (
                <tr key={c}>
                  <th scope="row">{c}</th>
                  <td>{num(data.ingv.classi[i]!)}</td>
                  <td>{num(data.ia.classi[i]!)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Totale</th>
                <td>{num(data.ingv.totale)}</td>
                <td>{num(data.ia.totale)}</td>
              </tr>
            </tbody>
          </table>
          <p>
            La fetta è una scelta nostra: centro {F.lat.toLocaleString('it-IT')} N {F.lon.toLocaleString('it-IT')} E,
            direzione N{F.azimut}°E, lunga {2 * F.mezzaLunghezza} km e spessa {2 * F.mezzoSpessore} km. Gli autori segnano{' '}
            {num(data.doppioniPossibili)} scosse del loro catalogo come possibili doppioni.
          </p>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa guardare"
        options={[
          { value: 'ingv', label: 'INGV' },
          { value: 'ia', label: 'Con l’IA' },
          { value: 'quante', label: 'Quante' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'quante' ? (
        <ul className="hbars hbars--wide-label" aria-label="Scosse per classe di magnitudo nei due cataloghi">
          {data.classi.flatMap((c, i) =>
            ([['INGV', data.ingv.classi[i]!], ['con l’IA', data.ia.classi[i]!]] as const).map(([chi, n]) => (
              <li key={`${c} ${chi}`}>
                <span>
                  {c}, {chi}
                </span>
                <span className="hbars__value">{num(n)}</span>
                <span className="hbars__track" aria-hidden="true">
                  <span style={{ width: `${(n / max) * 100}%` }} />
                </span>
              </li>
            )),
          )}
        </ul>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${SOPRA + H + 30}`}
          className="diagram"
          role="img"
          aria-label={`Sezione verticale di 40 chilometri e profonda ${F.profondita}, da sud-ovest a nord-est: ${num(cat.nellaFetta)} scosse, quasi tutte entro 12 chilometri di profondità.`}
        >
          <rect x="0" y={SOPRA} width={W} height={H} fill="var(--surface-2)" />
          {disegno(cat.quadretti).map((d, i) => (
            <path key={i} d={d} fill="var(--chart-1)" fillOpacity={SOGLIE[i]!.opacita} />
          ))}
          <line x1="0" x2={W} y1={SOPRA} y2={SOPRA} stroke="var(--text)" strokeWidth="1.5" />
          {LUOGHI.map((l) => {
            const x = (l.s + F.mezzaLunghezza) * perKm;
            return (
              <g key={l.nome}>
                <path d={`M${x} ${SOPRA - 2}l-4 -7h8z`} fill="var(--text)" />
                <text x={x} y={SOPRA - 13} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">
                  {l.nome}
                </text>
              </g>
            );
          })}
          <text x="0" y="11" fontSize="10" fill="var(--text)">
            Sud-ovest
          </text>
          <text x={W} y="11" textAnchor="end" fontSize="10" fill="var(--text)">
            Nord-est
          </text>
          {[5, 10].map((z) => (
            <g key={z}>
              <line x1="0" x2={W} y1={SOPRA + z * perKm} y2={SOPRA + z * perKm} stroke="var(--border)" strokeDasharray="3 4" />
              <text x="3" y={SOPRA + z * perKm - 3} fontSize="10" fill="var(--text)">
                {z} km
              </text>
            </g>
          ))}
          <line x1={W - 5 * perKm - 4} x2={W - 4} y1={SOPRA + H + 10} y2={SOPRA + H + 10} stroke="var(--text)" strokeWidth="2" />
          <text x={W - 4} y={SOPRA + H + 24} textAnchor="end" fontSize="10" fill="var(--text)">
            5 km
          </text>
          {SOGLIE.map((t, i) => (
            <g key={t.testo} transform={`translate(${i * 62}, ${SOPRA + H + 8})`}>
              <rect width="9" height="9" fill="var(--chart-1)" fillOpacity={t.opacita} />
              <text x="12" y="9" fontSize="9" fill="var(--text)">
                {t.testo}
              </text>
            </g>
          ))}
        </svg>
      )}
    </Figure>
  );
}
