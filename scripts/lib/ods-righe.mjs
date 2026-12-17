/**
 * Legge le righe di un foglio di un file .ods (OpenDocument) senza librerie, in streaming: serve per DBMI15, il cui
 * content.xml pesa centinaia di megabyte una volta aperto. Stessa tecnica di scripts/build-dbmi-data.mjs.
 *
 *   for await (const riga of righeOds(percorso, 'DBMI15 v4')) { ... }   // riga = vettore di stringhe
 */
import fs from 'node:fs';
import zlib from 'node:zlib';
import { StringDecoder } from 'node:string_decoder';

function contentStream(file) {
  const fd = fs.openSync(file, 'r');
  const size = fs.fstatSync(fd).size;
  const tail = Buffer.alloc(Math.min(size, 65_557));
  fs.readSync(fd, tail, 0, tail.length, size - tail.length);
  const eocd = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error('Non è un file .ods valido (manca l’indice dello zip).');
  const dirSize = tail.readUInt32LE(eocd + 12);
  const dirStart = tail.readUInt32LE(eocd + 16);
  const dir = Buffer.alloc(dirSize);
  fs.readSync(fd, dir, 0, dirSize, dirStart);
  for (let p = 0; p + 46 <= dir.length; ) {
    if (dir.readUInt32LE(p) !== 0x02014b50) break;
    const method = dir.readUInt16LE(p + 10);
    const packed = dir.readUInt32LE(p + 20);
    const nameLen = dir.readUInt16LE(p + 28);
    const extraLen = dir.readUInt16LE(p + 30);
    const commentLen = dir.readUInt16LE(p + 32);
    const offset = dir.readUInt32LE(p + 42);
    const name = dir.toString('utf8', p + 46, p + 46 + nameLen);
    if (name === 'content.xml') {
      if (packed === 0xffffffff || offset === 0xffffffff) throw new Error('File zip troppo grande per questo lettore.');
      const head = Buffer.alloc(30);
      fs.readSync(fd, head, 0, 30, offset);
      const start = offset + 30 + head.readUInt16LE(26) + head.readUInt16LE(28);
      fs.closeSync(fd);
      const raw = fs.createReadStream(file, { start, end: start + packed - 1 });
      if (method === 0) return raw;
      if (method !== 8) throw new Error(`Compressione non prevista (${method}).`);
      return raw.pipe(zlib.createInflateRaw());
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error('Nel file non trovo content.xml.');
}

const ENT = { '&apos;': "'", '&quot;': '"', '&amp;': '&', '&lt;': '<', '&gt;': '>' };
const testo = (xml) => xml.replace(/<[^>]+>/g, '').replace(/&(?:apos|quot|amp|lt|gt);/g, (e) => ENT[e]).trim();

function celle(riga) {
  const out = [];
  for (const m of riga.matchAll(/<table:table-cell([^>]*?)(?:\/>|>([\s\S]*?)<\/table:table-cell>)/g)) {
    const rep = Math.min(Number(/number-columns-repeated="(\d+)"/.exec(m[1])?.[1] ?? 1), 64);
    const valore = m[2] ? testo(m[2]) : '';
    for (let i = 0; i < rep; i++) out.push(valore);
  }
  return out;
}

/** Nomi dei fogli e righe del foglio chiesto (la prima è l'intestazione). */
export async function* righeOds(file, foglio) {
  const decoder = new StringDecoder('utf8');
  let buf = '';
  let dentro = false;
  for await (const chunk of contentStream(file)) {
    buf += decoder.write(chunk);
    for (;;) {
      const t = buf.indexOf('<table:table ');
      const r = buf.indexOf('<table:table-row');
      if (t >= 0 && (r < 0 || t < r)) {
        const fine = buf.indexOf('>', t);
        if (fine < 0) break;
        dentro = new RegExp(`table:name="${foglio.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(buf.slice(t, fine));
        buf = buf.slice(fine + 1);
        continue;
      }
      if (r < 0) break;
      const fine = buf.indexOf('</table:table-row>', r);
      if (fine < 0) break;
      if (dentro) {
        const c = celle(buf.slice(r, fine));
        if (c.some(Boolean)) yield c;
      }
      buf = buf.slice(fine + 18);
    }
  }
}
