/**
 * Lettore minimo di file miniSEED (il formato dei dati sismici grezzi), quanto basta per i nostri script:
 * record con blockette 1000, campioni interi a 32 bit o compressi Steim1 e Steim2.
 */

const segno = (v, bit) => (v & (1 << (bit - 1)) ? v - 2 ** bit : v);

/** Spacchetta una parola in `n` differenze di `bit` bit ciascuna, dalla più a sinistra. */
function pezzi(parola, n, bit, uscita) {
  for (let i = n - 1; i >= 0; i--) uscita.push(segno((parola >>> (i * bit)) & (2 ** bit - 1), bit));
}

function steim(buf, inizio, fine, versione, nsamp) {
  const diff = [];
  let x0 = 0;
  for (let f = inizio, primo = true; f + 64 <= fine && diff.length < nsamp; f += 64, primo = false) {
    const nibble = buf.readUInt32BE(f);
    for (let w = 1; w < 16 && diff.length < nsamp; w++) {
      if (primo && w === 1) x0 = buf.readInt32BE(f + 4);
      if (primo && w <= 2) continue;
      const c = (nibble >>> (30 - 2 * w)) & 3;
      if (c === 0) continue;
      const v = buf.readUInt32BE(f + 4 * w);
      if (c === 1) pezzi(v, 4, 8, diff);
      else if (versione === 1) pezzi(v, c === 2 ? 2 : 1, c === 2 ? 16 : 32, diff);
      else {
        const d = v >>> 30;
        if (c === 2) pezzi(v, d, d === 1 ? 30 : d === 2 ? 15 : 10, diff);
        else pezzi(v, 5 + d, d === 0 ? 6 : d === 1 ? 5 : 4, diff);
      }
    }
  }
  if (diff.length < nsamp) throw new Error(`Record troncato: ${diff.length} campioni su ${nsamp}.`);
  const out = new Array(nsamp);
  out[0] = x0;
  for (let i = 1; i < nsamp; i++) out[i] = out[i - 1] + diff[i];
  return out;
}

/** @returns {Map<string, {inizio: number, hz: number, campioni: number[]}[]>} pezzi continui per «stazione.canale». */
export function leggiMiniseed(buf) {
  const tratti = new Map();
  let p = 0;
  while (p + 48 <= buf.length) {
    const stazione = buf.toString('latin1', p + 8, p + 13).trim();
    const canale = buf.toString('latin1', p + 15, p + 18).trim();
    const anno = buf.readUInt16BE(p + 20);
    if (anno < 1990 || anno > 2100) throw new Error(`Intestazione non riconosciuta al byte ${p}.`);
    const nsamp = buf.readUInt16BE(p + 30);
    const fattore = buf.readInt16BE(p + 32);
    const molti = buf.readInt16BE(p + 34);
    const dati = buf.readUInt16BE(p + 44);
    let b = buf.readUInt16BE(p + 46);
    let formato = null;
    let lungo = 0;
    let micro = 0;
    while (b) {
      const tipo = buf.readUInt16BE(p + b);
      if (tipo === 1000) {
        formato = buf[p + b + 4];
        lungo = 2 ** buf[p + b + 6];
      }
      if (tipo === 1001) micro = buf.readInt8(p + b + 5);
      b = buf.readUInt16BE(p + b + 2);
    }
    if (!lungo) throw new Error('Record senza blockette 1000.');
    const hz = (fattore > 0 ? fattore : -1 / fattore) * (molti > 0 ? molti : -1 / molti);
    const giorno = buf.readUInt16BE(p + 22);
    const inizio =
      Date.UTC(anno, 0, giorno, buf[p + 24], buf[p + 25], buf[p + 26]) + buf.readUInt16BE(p + 28) / 10 + micro / 1000;
    if (nsamp > 0) {
      let campioni;
      if (formato === 10 || formato === 11) campioni = steim(buf, p + dati, p + lungo, formato === 10 ? 1 : 2, nsamp);
      else if (formato === 3) campioni = Array.from({ length: nsamp }, (_, i) => buf.readInt32BE(p + dati + 4 * i));
      else throw new Error(`Formato dei campioni non previsto: ${formato}.`);
      const chiave = `${stazione}.${canale}`;
      if (!tratti.has(chiave)) tratti.set(chiave, []);
      tratti.get(chiave).push({ inizio, hz, campioni });
    }
    p += lungo;
  }
  return tratti;
}
