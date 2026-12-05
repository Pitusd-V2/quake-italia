/**
 * Figure dell'articolo «Quando il terreno diventa liquido».
 * Solo disegni schematici: non ci sono dati.
 */
import { Figure } from './figures';
import { Arrow, Pannello } from './figures7';

const ACQUA = { fill: 'color-mix(in srgb, var(--chart-1) 22%, var(--surface))' };
const SABBIA = { fill: 'color-mix(in srgb, var(--warn) 45%, var(--surface))', stroke: 'var(--text-muted)', strokeWidth: 1.5 };
const R = 17;

/** Granelli impacchettati: righe sfalsate, ognuno tocca i vicini. */
function impacchettati() {
  const out: [number, number][] = [];
  const dx = 2 * R;
  const dy = Math.sqrt(3) * R;
  for (let riga = 0, y = 30 + R; y < 245 + R; riga++, y += dy) {
    for (let x = 20 + (riga % 2 ? 2 * R : R); x < 300 + R; x += dx) out.push([x, y]);
  }
  return out;
}

/** Gli stessi granelli più distanti: non si toccano più (spostamenti fissi, per un disegno ripetibile). */
function staccati() {
  const out: [number, number][] = [];
  const SPOST = [0, 7, -5, 4, -8, 6, -3];
  let i = 0;
  for (let riga = 0, y = 30 + R + 4; y < 245 + R; riga++, y += 46) {
    for (let x = 20 + (riga % 2 ? 46 : 22); x < 300 + R; x += 50) {
      out.push([x + SPOST[i % SPOST.length], y + SPOST[(i + 3) % SPOST.length]]);
      i++;
    }
  }
  return out;
}

function Granelli({ id, punti }: { id: string; punti: [number, number][] }) {
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x="20" y="30" width="280" height="215" />
        </clipPath>
      </defs>
      <rect x="20" y="30" width="280" height="215" style={ACQUA} />
      <g clipPath={`url(#${id})`}>
        {punti.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={R} style={SABBIA} />
        ))}
      </g>
      <rect x="20" y="30" width="280" height="215" fill="none" stroke="var(--text-muted)" strokeWidth={2} />
    </>
  );
}

export function LiquefactionDiagram() {
  return (
    <Figure
      title="Come la sabbia diventa «liquida»"
      caption={
        <>
          Disegni schematici, non in scala. Nei primi due la sabbia è vista da molto vicino: i cerchi sono i granelli,
          l’azzurro è l’acqua tra i granelli. <strong>Prima</strong> i granelli si toccano e reggono il peso del terreno
          sopra. <strong>Durante la scossa</strong> i granelli tendono ad assestarsi, ma l’acqua non fa in tempo a uscire: la
          sua pressione sale e i granelli quasi non si spingono più tra loro. Così la sabbia non regge più il peso e si comporta
          come un liquido. <strong>Dopo</strong>, l’acqua sotto pressione risale da crepe, pozzi e lungo le fondazioni, e trascina la sabbia in superficie; il
          terreno sopra lo strato liquefatto può cedere o spostarsi.
        </>
      }
    >
      <div className="fault-types">
        <Pannello
          id="liq-prima"
          titolo="Prima"
          sotto="i granelli si toccano e si reggono"
          label="Sabbia vista da vicino prima della scossa: granelli a contatto, acqua negli spazi tra i granelli"
        >
          <Granelli id="liq-clip-1" punti={impacchettati()} />
        </Pannello>
        <Pannello
          id="liq-durante"
          titolo="Durante la scossa"
          sotto="l’acqua prende il peso, i granelli non si spingono più"
          label="Sabbia durante la scossa: la pressione dell'acqua sale e i granelli non si spingono più tra loro"
        >
          <Granelli id="liq-clip-2" punti={staccati()} />
          <Arrow d="M110 258 l-80 0" id="liq-durante" />
          <Arrow d="M210 258 l80 0" id="liq-durante" />
          <text x="160" y="264" textAnchor="middle" className="d-label d-label--muted" style={{ fontSize: 16 }}>
            scossa
          </text>
        </Pannello>
        <Pannello
          id="liq-dopo"
          titolo="Dopo"
          sotto="la sabbia risale, il terreno cede"
          label="Sezione del terreno dopo la scossa: la sabbia risale da una crepa e forma un piccolo cono in superficie; una casa si è inclinata"
        >
          {/* sabbia liquefatta in basso, terreno argilloso sopra, una crepa che li collega */}
          <rect x="20" y="175" width="280" height="85" style={SABBIA} />
          <polygon points="20,120 300,120 300,175 20,175" className="d-rock" />
          <polygon points="214,120 222,120 218,175 212,175" style={SABBIA} />
          <path d="M170 121 Q218 70 266 121 z" style={SABBIA} />
          <line x1="20" y1="120" x2="300" y2="120" className="d-ground" />
          <g className="d-house" transform="translate(0 12) rotate(8 80 120)">
            <rect x="50" y="78" width="60" height="42" />
            <polygon points="44,80 80,52 116,80" />
          </g>
          <Arrow d="M218 165 l0 -40" id="liq-dopo" />
          <text x="160" y="225" textAnchor="middle" className="d-label d-label--muted" style={{ fontSize: 16 }}>
            sabbia con acqua
          </text>
        </Pannello>
      </div>
    </Figure>
  );
}
