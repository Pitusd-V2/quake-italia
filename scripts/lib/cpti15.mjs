/**
 * Lettura del catalogo CPTI15 (file Excel ufficiale INGV) senza librerie esterne: usata dagli script dei dati.
 */
import fs from 'node:fs';
import zlib from 'node:zlib';

/** Tutti i file di uno zip (solo «deflate» o nessuna compressione). */
export function leggiZip(buf) {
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

const xml = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
export function leggiCPTI15(SRC) {
  const zip = leggiZip(fs.readFileSync(SRC));

  // Il foglio «catalogue»: dal nome in workbook.xml al file, attraverso le relazioni.
  const wb = zip['xl/workbook.xml'];
  const rid =
    wb.match(/<sheet [^>]*name="catalogue"[^>]*r:id="([^"]+)"/)?.[1] ??
    wb.match(/<sheet [^>]*r:id="([^"]+)"[^>]*name="catalogue"/)?.[1];
  if (!rid) throw new Error('Foglio «catalogue» non trovato');
  const target =
    zip['xl/_rels/workbook.xml.rels'].match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`))?.[1] ??
    zip['xl/_rels/workbook.xml.rels'].match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`))?.[1];
  const foglio = zip[`xl/${target.replace(/^\/?xl\//, '')}`];

  const condivise = [...(zip['xl/sharedStrings.xml'] ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    xml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')),
  );
  const colonna = (ref) =>
    ref
      .replace(/\d+/g, '')
      .split('')
      .reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

  const righe = [];
  for (const r of foglio.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const riga = [];
    for (const c of r[1].matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const tipo = c[2].match(/t="(\w+)"/)?.[1];
      const v = c[3]?.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? c[3]?.match(/<t[^>]*>([\s\S]*?)<\/t>/)?.[1];
      if (v == null) continue;
      riga[colonna(c[1])] =
        tipo === 's' ? condivise[Number(v)] : tipo === 'str' || tipo === 'inlineStr' ? xml(v) : Number(v);
    }
    righe.push(riga);
  }
  const testa = righe[0];
  const col = Object.fromEntries(testa.map((n, i) => [n, i]));
  for (const n of ['Year', 'Mo', 'Da', 'EpicentralArea', 'MwDef', 'LatDef', 'LonDef'])
    if (col[n] == null) throw new Error(`Colonna ${n} mancante`);
  return { righe, col };
}
