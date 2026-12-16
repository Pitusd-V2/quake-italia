/**
 * Lettura di un foglio di un file Excel (.xlsx) per nome, senza librerie esterne: usata dagli script dei dati.
 * Restituisce le righe come vettori (celle vuote = undefined), con numeri e testi già convertiti.
 */
import fs from 'node:fs';
import { leggiZip } from './cpti15.mjs';

const xml = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

const colonna = (ref) =>
  ref
    .replace(/\d+/g, '')
    .split('')
    .reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** I nomi dei fogli di un file .xlsx, nell'ordine del file. */
export function nomiFogli(SRC) {
  const zip = leggiZip(fs.readFileSync(SRC));
  return [...zip['xl/workbook.xml'].matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => xml(m[1]));
}

/** Le righe del foglio `nome` del file `SRC`. */
export function leggiFoglio(SRC, nome) {
  const zip = leggiZip(fs.readFileSync(SRC));
  const wb = zip['xl/workbook.xml'];
  const tag = [...wb.matchAll(/<sheet [^>]*>/g)].map((m) => m[0]).find((s) => xml(s.match(/name="([^"]+)"/)[1]) === nome);
  if (!tag) throw new Error(`Foglio «${nome}» non trovato`);
  const rid = tag.match(/r:id="([^"]+)"/)[1];
  const rels = zip['xl/_rels/workbook.xml.rels'];
  const target =
    rels.match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`))?.[1] ?? rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`))?.[1];
  const foglio = zip[`xl/${target.replace(/^\/?xl\//, '')}`];
  const condivise = [...(zip['xl/sharedStrings.xml'] ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    xml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((t) => t[1]).join('')),
  );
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
  return righe;
}
