/**
 * Dati del grafico «Sciame o sequenza?» (articolo «Gli sciami sismici»).
 * Uso: node scripts/build-sciami-data.mjs
 *
 * Fonte: il servizio web FDSN degli eventi dell'INGV (catalogo dei terremoti italiani). Licenza dei dati INGV: CC BY 4.0.
 *
 * Due casi, stessa finestra di 36 mesi e stessa soglia di magnitudo 2,0, così la forma si può confrontare:
 * - lo sciame del Pollino (Calabria–Basilicata), dal 1° ottobre 2010: molte scosse per anni, la più forte (Mw 5,2) dopo due anni;
 * - la sequenza della costa marchigiana, dal 1° ottobre 2022: niente prima, poi la scossa principale (Mw 5,5) del
 *   9 novembre 2022 e le repliche che calano.
 * Le aree sono rettangoli di latitudine e longitudine scelti da noi attorno a ciascun caso.
 * Data e ora della scossa più forte sono italiane (il catalogo è in UTC).
 * Le magnitudo sono quelle del catalogo, di tipo diverso (ML per le piccole, Mw per le più forti).
 */
import fs from 'node:fs';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/sciami.json', import.meta.url);
const oggi = new Date().toISOString().slice(0, 10);
const MESI = 36;
const MINMAG = 2;

const CASI = [
  { id: 'pollino', nome: 'Pollino', tipo: 'sciame', inizio: '2010-10-01', box: { minlat: 39.8, maxlat: 40.02, minlon: 15.85, maxlon: 16.2 } },
  { id: 'marche', nome: 'Costa marchigiana', tipo: 'sequenza', inizio: '2022-10-01', box: { minlat: 43.8, maxlat: 44.2, minlon: 13.1, maxlon: 13.6 } },
];

const piuMesi = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
};
const GIORNO = 86400000;
const r1 = (x) => Math.round(x * 10) / 10;
/** Data e ora italiane (il catalogo è in UTC). */
const italia = (t) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, ora: `${p.hour}:${p.minute}` };
};

const richieste = [];
const casi = [];
for (const c of CASI) {
  const fine = piuMesi(c.inizio, MESI);
  const q = new URLSearchParams({
    starttime: `${c.inizio}T00:00:00`,
    endtime: `${fine}T00:00:00`,
    ...Object.fromEntries(Object.entries(c.box).map(([k, v]) => [k, String(v)])),
    minmag: String(MINMAG),
    orderby: 'time-asc',
    format: 'text',
    limit: '20000',
  });
  const url = `https://webservices.ingv.it/fdsnws/event/1/query?${q}`;
  richieste.push(url);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Servizio eventi INGV (${c.id}): risposta ${res.status}`);
  const righe = (await res.text()).trim().split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('|'));
  const t0 = Date.parse(`${c.inizio}T00:00:00Z`);
  const eventi = righe.map((f) => ({ t: f[1], giorno: (Date.parse(`${f[1].replace(/Z?$/, '')}Z`) - t0) / GIORNO, tipoMag: f[9], mag: Number(f[10]) }));
  if (eventi.some((e) => !Number.isFinite(e.giorno) || !Number.isFinite(e.mag))) throw new Error(`Riga non letta (${c.id})`);
  const max = eventi.reduce((a, b) => (b.mag > a.mag ? b : a));
  const perMese = Array.from({ length: MESI }, (_, i) => {
    const a = Date.parse(`${piuMesi(c.inizio, i)}T00:00:00Z`);
    const b = Date.parse(`${piuMesi(c.inizio, i + 1)}T00:00:00Z`);
    return eventi.filter((e) => {
      const t = t0 + e.giorno * GIORNO;
      return t >= a && t < b;
    }).length;
  });
  const prima = eventi.filter((e) => e.giorno < max.giorno).length;
  casi.push({
    id: c.id,
    nome: c.nome,
    tipo: c.tipo,
    inizio: c.inizio,
    fine,
    area: c.box,
    totale: eventi.length,
    primaDellaPiuForte: prima,
    piuForte: { ...italia(`${max.t.replace(/Z?$/, '')}Z`), mag: max.mag, tipoMag: max.tipoMag, giorno: r1(max.giorno) },
    almeno4: eventi.filter((e) => e.mag >= 4).length,
    perMese,
    /** [giorni dall'inizio, magnitudo] */
    eventi: eventi.map((e) => [r1(e.giorno), e.mag]),
  });
}

const out = {
  titolo: 'Sciame del Pollino (2010–2013) e sequenza della costa marchigiana (2022–2025): scosse di magnitudo 2 o più in 36 mesi',
  fonte: 'INGV, servizio web FDSN degli eventi — elaborazione di Quake Italia',
  scaricato: oggi,
  richieste,
  mesi: MESI,
  magnitudoMinima: MINMAG,
  casi,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
for (const c of casi) console.log(c.nome, c.totale, 'prima della più forte:', c.primaDellaPiuForte, c.piuForte, '≥4:', c.almeno4, c.perMese.join(','));
