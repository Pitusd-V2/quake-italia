/**
 * Dati della mappa «Dove il mare è arrivato» (articolo «Tsunami nel Mediterraneo»).
 * Uso: node scripts/build-tsunami-data.mjs
 *
 * Fonte: ITED, Italian Tsunami Effects Database, versione 1.0 (Maramai, Graziani e Brizuela, INGV, 2019,
 * doi 10.13127/tsunami/ited.1.0; licenza CC BY 4.0), letto dal servizio OGC WFS dell'INGV (strato «ited_v1»).
 * Ogni riga è un punto della costa italiana in cui un maremoto è stato osservato, con l'intensità del maremoto in quel
 * punto (scala Sieberg-Ambraseys, da 1 a 6) e, quando c'è, il run-up misurato o stimato. Ogni punto porta i dati del suo
 * maremoto dal catalogo EMTC 2.0 (Maramai, Brizuela e Graziani 2014): data, zona, causa e affidabilità (da 0, «maremoto
 * molto improbabile», a 4, «maremoto certo»). I nomi delle cause e delle scale sono quelli delle schede EMTC.
 *
 * Cosa facciamo noi: teniamo solo i maremoti con affidabilità 3 («probabile») o 4 («certo») e contiamo quelli esclusi;
 * traduciamo i nomi delle zone; per ogni maremoto calcoliamo l'intensità più alta, il run-up più alto e i punti.
 */
import fs from 'node:fs';
import { parseCsv } from './ricerche.mjs';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/tsunami.json', import.meta.url);
const richiesta = `https://services.tsunamidata.org/ITED-EMTC/ows?${new URLSearchParams({
  service: 'WFS',
  version: '2.0.0',
  request: 'GetFeature',
  outputFormat: 'csv',
  typeNames: 'ITED-EMTC:ited_v1',
})}`;
const AFFIDABILITA_MIN = 3;

/** Le cause delle schede EMTC 2.0 (per esempio «ER - submarine earthquake»), raccolte in quattro gruppi. */
const CAUSE = {
  EA: 'terremoto', // earthquake in land
  ER: 'terremoto', // submarine earthquake
  EL: 'frana', // earthquake landslide: frana causata da un terremoto (Scilla 1783)
  ES: 'frana', // earthquake marine slide
  GL: 'frana', // gravitational landslide
  GS: 'frana', // gravitational marine slide
  GA: 'frana', // gravitational snow avalanche
  VA: 'vulcano', // volcano associated
  VO: 'vulcano', // submarine eruption
  VL: 'vulcano', // volcanic landslide: frana di un vulcano (Stromboli 2002)
  UN: 'ignota', // unknown cause
};

const ZONE = {
  Algeria: 'Algeria',
  'Aeolian Island': 'Isole Eolie',
  'Aeolian Islands': 'Isole Eolie',
  Apulia: 'Puglia',
  Campania: 'Campania',
  'Central Adriatic': 'Adriatico centrale',
  Crete: 'Creta',
  'Eastern Sicily': 'Sicilia orientale',
  Gargano: 'Gargano',
  'Gulf of Naples': 'Golfo di Napoli',
  'Ionian Calabria': 'Calabria ionica',
  'Ionian Sea': 'Mar Ionio',
  Latium: 'Lazio',
  "Liguria-Cote d'Azur": 'Liguria e Costa Azzurra',
  'Messina Straits': 'Stretto di Messina',
  'North Adriatic': 'Adriatico settentrionale',
  'Northern Sicily': 'Sicilia settentrionale',
  'Sicily Channel': 'Canale di Sicilia',
  Tuscany: 'Toscana',
  'Tyrrhenian Calabria': 'Calabria tirrenica',
};

/** I pochi nomi di luogo scritti in inglese in ITED, in italiano. */
function luogo(nome) {
  const n = nome.trim().replace(/\s+/g, ' ');
  const fissi = {
    'Roman Baths': 'Terme romane (Reggio Calabria)',
    'Terranova di Sicilia è l\'attuale Gela': 'Terranova di Sicilia (Gela)',
    'Giardini Naxos- railway station': 'Giardini Naxos, stazione',
    'Sant\'Alessio Village': 'Sant’Alessio Siculo',
    'Aci Trezza seaport': 'Aci Trezza, porto',
    'Augusta bridge': 'Augusta, ponte',
    'Capo Molini - inner seaport': 'Capo Molini, porto interno',
    'Capo Molini - outer seaport': 'Capo Molini, porto esterno',
    'Ognina (Ulisse harbour)': 'Ognina (porto Ulisse)',
    'Livorno stream': 'torrente Livorno',
    'San Gregorio - Sant\'Agata stream': 'San Gregorio, torrente Sant’Agata',
    'Ischia porto tide gauge': 'mareografo di Ischia Porto',
  };
  if (fissi[n]) return fissi[n];
  return n
    .replace(/^(.+?) tide gauge$/i, 'mareografo di $1')
    .replace(/^(.+?) river mouth$/i, 'foce del $1')
    .replace(/^(.+?) lagoon$/i, 'valle di $1')
    .replace(/^(.+?) Lake$/i, 'lago $1')
    .replace(/^(.+?) beach$/i, 'spiaggia di $1')
    .replace(/- /g, ', ')
    .replace(/'/g, '’');
}

const res = await fetch(richiesta, { headers: { 'User-Agent': UA } });
if (!res.ok) throw new Error(`Servizio WFS di ITED: risposta ${res.status}`);
const [testa, ...righe] = parseCsv(await res.text());
const COLONNE = ['op_place', 'op_lat', 'op_lon', 'ited_int_sieb_ambr', 'ited_runup', 'emtc_id', 'emtc_year', 'emtc_month', 'emtc_day', 'emtc_subregion', 'emtc_rel', 'emtc_cause'];
for (const c of COLONNE) if (!testa.includes(c)) throw new Error(`Manca la colonna ${c}: il formato del servizio è cambiato`);
const punti = righe.map((r) => Object.fromEntries(testa.map((k, i) => [k, r[i]])));

const num = (s) => (s === undefined || s === '' ? null : Number(s));
const eventi = new Map();
for (const p of punti) {
  const causa = CAUSE[p.emtc_cause];
  if (!causa) throw new Error(`Causa sconosciuta «${p.emtc_cause}» (maremoto ${p.emtc_id})`);
  const intensita = num(p.ited_int_sieb_ambr);
  if (!(intensita >= 1 && intensita <= 6)) throw new Error(`Intensità fuori scala nel punto ${p.op_place}: ${p.ited_int_sieb_ambr}`);
  const e = eventi.get(p.emtc_id) ?? {
    id: Number(p.emtc_id),
    anno: Number(p.emtc_year),
    mese: num(p.emtc_month) || null,
    giorno: num(p.emtc_day) || null,
    zona: p.emtc_subregion.trim(),
    causa,
    codice: p.emtc_cause,
    affidabilita: Number(p.emtc_rel),
    punti: [],
  };
  e.punti.push({ luogo: luogo(p.op_place), lat: Number(p.op_lat), lon: Number(p.op_lon), intensita, runup: num(p.ited_runup) || null });
  eventi.set(p.emtc_id, e);
}

const tutti = [...eventi.values()].sort((a, b) => a.anno - b.anno || (a.mese ?? 0) - (b.mese ?? 0) || (a.giorno ?? 0) - (b.giorno ?? 0));
const tenuti = tutti.filter((e) => e.affidabilita >= AFFIDABILITA_MIN);
for (const e of tenuti) if (!ZONE[e.zona]) throw new Error(`Zona senza traduzione: «${e.zona}»`);
const r2 = (x) => Math.round(x * 1000) / 1000;
const contaPer = (xs, f) => xs.reduce((acc, x) => ((acc[f(x)] = (acc[f(x)] ?? 0) + 1), acc), {});

const out = {
  titolo: 'Maremoti osservati sulle coste italiane (ITED 1.0), affidabilità «probabile» o «certo»',
  fonte: 'INGV — ITED, Italian Tsunami Effects Database 1.0 (Maramai, Graziani e Brizuela 2019), con i dati dei maremoti dal catalogo EMTC 2.0 — elaborazione di Quake Italia',
  scaricato: new Date().toISOString().slice(0, 10),
  richieste: [richiesta],
  affidabilitaMinima: AFFIDABILITA_MIN,
  inTutto: { maremoti: tutti.length, punti: punti.length },
  esclusi: { maremoti: tutti.length - tenuti.length, punti: tutti.filter((e) => e.affidabilita < AFFIDABILITA_MIN).reduce((a, e) => a + e.punti.length, 0) },
  perCausa: contaPer(tenuti, (e) => e.causa),
  puntiPerIntensita: contaPer(tenuti.flatMap((e) => e.punti), (p) => p.intensita),
  /** [id EMTC, anno, mese, giorno, zona, causa, codice EMTC, affidabilità, intensità massima, run-up massimo (m) o null, punti] */
  maremoti: tenuti.map((e) => [
    e.id,
    e.anno,
    e.mese,
    e.giorno,
    ZONE[e.zona],
    e.causa,
    e.codice,
    e.affidabilita,
    Math.max(...e.punti.map((p) => p.intensita)),
    e.punti.some((p) => p.runup) ? Math.max(...e.punti.map((p) => p.runup ?? 0)) : null,
    e.punti.length,
  ]),
  /** [id EMTC, luogo, lat, lon, intensità Sieberg-Ambraseys, run-up (m) o null] */
  punti: tenuti.flatMap((e) => e.punti.map((p) => [e.id, p.luogo, r2(p.lat), r2(p.lon), p.intensita, p.runup])),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`${out.inTutto.maremoti} maremoti e ${out.inTutto.punti} punti in ITED; tenuti ${tenuti.length} maremoti e ${out.punti.length} punti`);
console.log('per causa:', out.perCausa, 'punti per intensità:', out.puntiPerIntensita);
console.log(
  'intensità 5 o 6:',
  out.maremoti.filter((m) => m[8] >= 5).map((m) => `${m[1]} ${m[4]} (${m[5]}) I${m[8]} R${m[9]} ${m[10]} punti`),
);
