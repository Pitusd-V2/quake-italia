/**
 * Dati della figura dell'articolo «L’Etna: i terremoti sui fianchi del vulcano».
 *
 *   node scripts/build-etna-data.mjs percorso/DBMI15_v4.0.ods percorso/ne_10m_coastline.geojson
 *
 *  1. Le località con il loro grado d'intensità (scala EMS-98) per il terremoto di Fleri del 26 dicembre 2018.
 *  2. La storia sismica di cinque località del fianco sud-orientale: tutte le osservazioni del DBMI15, anche di
 *     terremoti con area epicentrale lontana dall'Etna.
 *  3. Quanti terremoti del DBMI15 con area epicentrale etnea hanno un'intensità massima di 7 o più.
 *  4. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata: serve per orientarsi.
 *
 * Dati: INGV, CC BY 4.0. Scrive src/data/learn/etna.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { righeOds } from './lib/ods-righe.mjs';

const [DBMI, COSTE] = process.argv.slice(2);
if (!DBMI || !fs.existsSync(DBMI) || !COSTE || !fs.existsSync(COSTE)) {
  console.error('Uso: node scripts/build-etna-data.mjs <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>');
  process.exit(2);
}
const OUT = path.resolve(import.meta.dirname, '..', 'src', 'data', 'learn', 'etna.json');

const FLERI = { id: '20181226_0219_000', attese: 48 };
const LUOGHI = ['Fleri', 'Pennisi', 'Linera', 'Santa Venerina', 'Zafferana Etnea'];
/** Nomi mostrati sulla mappa del 2018 (Acireale e Santa Venerina orientano chi non conosce la zona). */
const NOMINATE = ['Fleri', 'Zafferana Etnea', 'Santa Venerina', 'Acireale'];

const etneo = (area) => /^etna/i.test(area);
const oss2018 = [];
const storia = Object.fromEntries(LUOGHI.map((n) => [n, []]));
const eventiEtna = new Map();
let col = null;
for await (const c of righeOds(DBMI, 'DBMI15 v4')) {
  if (!col) {
    col = Object.fromEntries(c.map((n, i) => [n, i]));
    for (const need of ['EqID', 'Year', 'Mo', 'Da', 'Ax', 'Imax', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum', 'MDPprovince'])
      if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
    continue;
  }
  const area = c[col.Ax];
  const anno = Number(c[col.Year]);
  const nome = c[col.MDPplaceName];
  if (etneo(area)) eventiEtna.set(c[col.EqID], { anno, area, imax: c[col.Imax] });
  const punto = { nome, lat: Number(c[col.MDPlat]), lon: Number(c[col.MDPlon]), sigla: c[col.MDPint], grado: Number(c[col.MDPintNum]) };
  if (c[col.EqID] === FLERI.id) oss2018.push(punto);
  if (nome in storia && c[col.MDPprovince] === 'CT')
    storia[nome].push({ anno, mese: Number(c[col.Mo]), giorno: Number(c[col.Da]), sigla: punto.sigla, grado: punto.grado, etna: etneo(area), area });
}
if (oss2018.length !== FLERI.attese) throw new Error(`Le osservazioni del 2018 sono ${oss2018.length}, attese ${FLERI.attese}.`);

/** D (danni), F (sentito), NF (non sentito) e simili non sono gradi. */
const SENZA_GRADO = new Set(['D', 'F', 'NF', 'HD', 'SD', 'HF', '']);
const CLASSI = [
  ['8', 8],
  ['7 e 7-8', 7],
  ['6 e 6-7', 6],
  ['5 e 5-6', 5],
  ['sotto il 5', 0],
];
const SENZA = 'senza un grado';
const classeDi = (p) => {
  if (SENZA_GRADO.has(p.sigla)) return CLASSI.length;
  if (!(p.grado > 0)) throw new Error(`Grado non riconosciuto per ${p.nome}: ${p.sigla}.`);
  return CLASSI.findIndex(([, da]) => p.grado >= da);
};
const nomiClassi = [...CLASSI.map(([n]) => n), SENZA];
const arr = (v) => Math.round(v * 1000) / 1000;

const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
for (const p of oss2018) perGrado[nomiClassi[classeDi(p)]] += 1;
const conGrado = oss2018.filter((p) => !SENZA_GRADO.has(p.sigla));
const massimo = Math.max(...conGrado.map((p) => p.grado));

const paesi = NOMINATE.map((nome) => {
  const o = oss2018.find((p) => p.nome === nome);
  if (!o) throw new Error(`Manca la località ${nome}.`);
  return { nome, luogo: [arr(o.lat), arr(o.lon)], grado: o.sigla };
});

const luoghi = LUOGHI.map((nome) => {
  const tutte = storia[nome].sort((a, b) => a.anno - b.anno || a.mese - b.mese || a.giorno - b.giorno);
  if (!tutte.length) throw new Error(`Nessuna osservazione per ${nome}.`);
  return {
    nome,
    osservazioni: tutte.length,
    /** Solo quelle con un grado di 6 o più, in ordine di tempo. */
    forti: tutte
      .filter((o) => !SENZA_GRADO.has(o.sigla) && o.grado >= 6)
      .map(({ anno, mese, giorno, sigla, grado, etna, area }) => ({ anno, mese, giorno, sigla, grado, etna, area })),
    /** [anno, grado, 1 se l'area epicentrale è etnea] per tutte quelle con un numero */
    punti: tutte.filter((o) => !SENZA_GRADO.has(o.sigla) && o.grado > 0).map((o) => [o.anno, o.grado, o.etna ? 1 : 0]),
  };
});

const eventi = [...eventiEtna.values()];
const forte = (e) => parseFloat(String(e.imax).split('-')[0]) >= 7;
const catalogo = {
  eventi: eventi.length,
  primoAnno: Math.min(...eventi.map((e) => e.anno)),
  conImax7: eventi.filter(forte).length,
  conImax7Dal1900: eventi.filter((e) => forte(e) && e.anno >= 1900).length,
};

const Q = { minLon: 14.9, maxLon: 15.4, minLat: 37.45, maxLat: 37.85 };
const dentro = ([lo, la]) => lo >= Q.minLon && lo <= Q.maxLon && la >= Q.minLat && la <= Q.maxLat;
const coste = [];
for (const f of JSON.parse(fs.readFileSync(COSTE, 'utf8')).features) {
  const linee = f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [f.geometry.coordinates];
  for (const linea of linee) {
    let tratto = [];
    for (const p of linea) {
      if (dentro(p)) tratto.push([arr(p[0]), arr(p[1])]);
      else {
        if (tratto.length > 1) coste.push(tratto);
        tratto = [];
      }
    }
    if (tratto.length > 1) coste.push(tratto);
  }
}
if (!coste.length) throw new Error('Nessun tratto di costa nel riquadro: il file delle coste è quello giusto?');

const json = {
  titolo: 'Etna: i gradi del 26 dicembre 2018 e la storia sismica di cinque località del fianco sud-orientale',
  fonte: 'DBMI15 v4.0 (Locati e altri, 2022), INGV, CC BY 4.0; coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  dbmiDoi: 'https://doi.org/10.13127/dbmi/dbmi15.4',
  classi: nomiClassi,
  fleri2018: {
    osservazioni: oss2018.length,
    perGrado,
    massimo: conGrado.find((p) => p.grado === massimo).sigla,
    piuColpiti: conGrado.filter((p) => p.grado === massimo).map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
    /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
    punti: oss2018.map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
  },
  paesi,
  luoghi,
  catalogo,
  coste,
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`2018: ${oss2018.length} luoghi, massimo ${json.fleri2018.massimo} (${json.fleri2018.piuColpiti.join(', ')})`);
console.log(JSON.stringify(perGrado));
for (const p of paesi) console.log(`${p.nome}: ${p.grado} ${p.luogo}`);
for (const l of luoghi)
  console.log(`${l.nome}: ${l.osservazioni} osservazioni; 6+: ${l.forti.map((o) => `${o.anno}:${o.sigla}${o.etna ? '' : '(' + o.area + ')'}`).join(' ')}`);
console.log(JSON.stringify(catalogo));
console.log(`Anni nei punti: ${Math.min(...luoghi.flatMap((l) => l.punti.map((p) => p[0])))}`);
console.log(`File: ${Math.round(fs.statSync(OUT).size / 1024)} KB, ${coste.length} tratti di costa`);
