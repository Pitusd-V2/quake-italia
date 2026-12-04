/**
 * Dati della mappa «Dove sono stati i terremoti forti» (articolo «Perché l’Italia trema»).
 * Uso: node scripts/build-forti-mappa-data.mjs percorso/CPTI15_v4.0.xlsx
 *
 * Fonte: il Catalogo Parametrico dei Terremoti Italiani CPTI15 v4.0 (Rovida e altri 2022, INGV, CC BY 4.0),
 * file Excel ufficiale da https://emidius.mi.ingv.it/CPTI15-DBMI15/ (lo stesso di build-history-data.py).
 *
 * Cosa facciamo noi: teniamo solo i terremoti con magnitudo momento (MwDef) di 5,5 o più dal 1600 al 2020, con
 * epicentro (LatDef, LonDef) dentro il riquadro della mappa. Nessun altro calcolo.
 * Il catalogo è completo per i terremoti di Mw 6 o più dal 1620 circa (come scrive già i-terremoti-sono-aumentati);
 * per quelli tra 5,5 e 6 la completezza arriva più tardi, e prima mancano soprattutto le zone poco abitate e il mare.
 */
import fs from 'node:fs';
import zlib from 'node:zlib';

const SRC = process.argv[2];
if (!SRC) throw new Error('Uso: node scripts/build-forti-mappa-data.mjs percorso/CPTI15_v4.0.xlsx');
const OUT = new URL('../src/data/learn/forti-mappa.json', import.meta.url);
const SOGLIA = 5.5;
const ANNI = [1600, 2020];
const RIQUADRO = { minLat: 36.3, maxLat: 47.2, minLon: 6.5, maxLon: 19 }; // come la mappa di «Le faglie»

/** Tutti i file di uno zip (solo «deflate» o nessuna compressione). */
function leggiZip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Zip non valido');
  const voci = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const file = {};
  for (let k = 0; k < voci; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('Indice dello zip non valido');
    const metodo = buf.readUInt16LE(p + 10);
    const dim = buf.readUInt32LE(p + 20);
    const lNome = buf.readUInt16LE(p + 28);
    const lExtra = buf.readUInt16LE(p + 30);
    const lComm = buf.readUInt16LE(p + 32);
    const off = buf.readUInt32LE(p + 42);
    const nome = buf.toString('utf8', p + 46, p + 46 + lNome);
    const inizio = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28);
    const dati = buf.subarray(inizio, inizio + dim);
    if (metodo === 0) file[nome] = dati.toString('utf8');
    else if (metodo === 8) file[nome] = zlib.inflateRawSync(dati).toString('utf8');
    p += 46 + lNome + lExtra + lComm;
  }
  return file;
}

const xml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const zip = leggiZip(fs.readFileSync(SRC));

// Il foglio «catalogue»: dal nome in workbook.xml al file, attraverso le relazioni.
const wb = zip['xl/workbook.xml'];
const rid = wb.match(/<sheet [^>]*name="catalogue"[^>]*r:id="([^"]+)"/)?.[1] ?? wb.match(/<sheet [^>]*r:id="([^"]+)"[^>]*name="catalogue"/)?.[1];
if (!rid) throw new Error('Foglio «catalogue» non trovato');
const target = zip['xl/_rels/workbook.xml.rels'].match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`))?.[1] ??
  zip['xl/_rels/workbook.xml.rels'].match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`))?.[1];
const foglio = zip[`xl/${target.replace(/^\/?xl\//, '')}`];

const condivise = [...(zip['xl/sharedStrings.xml'] ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
  xml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')),
);
const colonna = (ref) => ref.replace(/\d+/g, '').split('').reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

const righe = [];
for (const r of foglio.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
  const riga = [];
  for (const c of r[1].matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const tipo = c[2].match(/t="(\w+)"/)?.[1];
    const v = c[3]?.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? c[3]?.match(/<t[^>]*>([\s\S]*?)<\/t>/)?.[1];
    if (v == null) continue;
    riga[colonna(c[1])] = tipo === 's' ? condivise[Number(v)] : tipo === 'str' || tipo === 'inlineStr' ? xml(v) : Number(v);
  }
  righe.push(riga);
}
const testa = righe[0];
const col = Object.fromEntries(testa.map((n, i) => [n, i]));
for (const n of ['Year', 'Mo', 'Da', 'EpicentralArea', 'MwDef', 'LatDef', 'LonDef']) if (col[n] == null) throw new Error(`Colonna ${n} mancante`);

const tutti = righe.slice(1).filter((r) => typeof r[col.Year] === 'number');
const forti = tutti
  .filter((r) => typeof r[col.MwDef] === 'number' && r[col.MwDef] >= SOGLIA)
  .filter((r) => r[col.Year] >= ANNI[0] && r[col.Year] <= ANNI[1])
  .filter((r) => r[col.LatDef] >= RIQUADRO.minLat && r[col.LatDef] <= RIQUADRO.maxLat && r[col.LonDef] >= RIQUADRO.minLon && r[col.LonDef] <= RIQUADRO.maxLon)
  .map((r) => ({
    anno: r[col.Year],
    mese: r[col.Mo] ?? null,
    giorno: r[col.Da] ?? null,
    area: String(r[col.EpicentralArea] ?? '').trim(),
    mw: Math.round(r[col.MwDef] * 100) / 100,
    lat: Math.round(r[col.LatDef] * 1000) / 1000,
    lon: Math.round(r[col.LonDef] * 1000) / 1000,
  }))
  .sort((a, b) => a.anno - b.anno || (a.mese ?? 0) - (b.mese ?? 0) || (a.giorno ?? 0) - (b.giorno ?? 0));

const conta = (m) => forti.filter((e) => e.mw >= m).length;
const out = {
  titolo: 'Terremoti di magnitudo momento 5,5 o più nel catalogo CPTI15, 1600-2020',
  fonte: 'Rovida, Locati, Camassi, Lolli, Gasperini e Antonucci (2022), CPTI15 v4.0, INGV (CC BY 4.0)',
  doi: '10.13127/CPTI/CPTI15.4',
  url: 'https://emidius.mi.ingv.it/CPTI15-DBMI15/data/CPTI15_v4.0.xlsx',
  scaricato: new Date(fs.statSync(SRC).mtime).toISOString().slice(0, 10),
  soglia: SOGLIA,
  anni: ANNI,
  riquadro: RIQUADRO,
  totale: forti.length,
  almeno6: conta(6),
  almeno65: conta(6.5),
  almeno7: conta(7),
  eventi: forti,
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 1)}\n`);
console.log(`Catalogo: ${tutti.length} terremoti. Sulla mappa: ${out.totale} (Mw ≥ 6: ${out.almeno6}; ≥ 6,5: ${out.almeno65}; ≥ 7: ${out.almeno7}).`);
