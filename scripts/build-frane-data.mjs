/**
 * Dati della mappa «Dove i terremoti hanno fatto franare» (articolo «Frane e terremoti»).
 * Uso: CEDIT_TABELLA=<file di testo> CPTI15_XLSX=<CPTI15_v4.0.xlsx> node scripts/build-frane-data.mjs
 *
 * Fonte: la tabella 1 di Martino, Prestininzi e Romeo (2014), «Earthquake-induced ground failures in Italy from a
 * reviewed database», Natural Hazards and Earth System Sciences 14, 799–814 (accesso aperto, licenza CC BY 3.0):
 * i terremoti italiani dal 1117 al 2012 nel catalogo CEDIT (Sapienza Università di Roma, CERI), con il numero di
 * località colpite e di effetti al suolo per tipo. Il file di testo si ottiene dal PDF dell'articolo
 * (https://nhess.copernicus.org/articles/14/799/2014/nhess-14-799-2014.pdf) con
 *   pdftotext -table -f 4 -l 8 nhess-14-799-2014.pdf tabella.txt
 * (pdftotext di Xpdf o Poppler). Le colonne si riconoscono dalla posizione dei titoli in ogni pagina.
 *
 * Cosa facciamo noi: teniamo i terremoti con almeno una frana, con data, località colpite e numero di frane.
 * Epicentro, nome dell'area e magnitudo li prendiamo dal catalogo CPTI15 v4.0 dell'INGV (Rovida e altri 2022, CC BY 4.0,
 * file Excel da https://emidius.mi.ingv.it/CPTI15-DBMI15/), più recente del CPTI04 usato nella tabella, cercando il
 * terremoto dello stesso giorno entro 80 km (se ce n'è più d'uno, quello con la magnitudo più vicina). In alcune righe
 * della tabella stampata, infatti, nome dell'area e coordinate non corrispondono. Se nel CPTI15 non c'è un terremoto
 * di quel giorno (date riviste o eventi tolti), restano i valori della tabella.
 */
import fs from 'node:fs';
import { leggiCPTI15 } from './lib/cpti15.mjs';

const FILE = process.env.CEDIT_TABELLA;
const XLSX = process.env.CPTI15_XLSX;
if (!FILE) throw new Error('Manca CEDIT_TABELLA: il testo della tabella 1 estratto dal PDF (vedi il commento in cima).');
if (!XLSX) throw new Error('Manca CPTI15_XLSX: il file Excel del catalogo CPTI15 v4.0 (vedi il commento in cima).');
const OUT = new URL('../src/data/learn/frane.json', import.meta.url);
const ARTICOLO = 'https://doi.org/10.5194/nhess-14-799-2014';
const PDF = 'https://nhess.copernicus.org/articles/14/799/2014/nhess-14-799-2014.pdf';

const COLONNE = ['siti', 'frane', 'fratture', 'liquefazioni', 'fagliazione', 'variazioni'];
const righe = fs.readFileSync(FILE, 'utf8').replace(/\r/g, '').split('\n');
const RIGA = /^(\d+)\s+(\d+)\s+(.+?)\s+(\d{4}-\d{2}-\d{2})\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d)\s+(\d\.\d\d)(?:\s*\(\d+\))?/;

let inizi = null;
const terremoti = [];
for (const r of righe) {
  if (/\bSites\b/.test(r) && /Land-/.test(r)) {
    // Inizio di ogni colonna: «Sites», «Land-», poi i due «Ground», «Lique-», «Surface».
    const pos = [];
    const re = /Sites|Land-|Ground-?|Lique-|Surface/g;
    let m;
    while ((m = re.exec(r))) pos.push(m.index);
    if (pos.length !== 6) throw new Error(`Intestazione non riconosciuta: ${r}`);
    inizi = pos;
    continue;
  }
  const m = RIGA.exec(r);
  if (!m) continue;
  if (!inizi) throw new Error('Riga prima dell’intestazione');
  const conti = Object.fromEntries(COLONNE.map((c) => [c, 0]));
  const resto = r.slice(m[0].length);
  const re = /\d+/g;
  let t;
  while ((t = re.exec(resto))) {
    const x = m[0].length + t.index;
    // La colonna è quella il cui titolo inizia più vicino al numero.
    let best = 0;
    for (let i = 1; i < inizi.length; i++) if (Math.abs(inizi[i] - x) < Math.abs(inizi[best] - x)) best = i;
    if (Math.abs(inizi[best] - x) > 4) throw new Error(`Numero fuori colonna (riga ${m[1]}): ${r}`);
    if (conti[COLONNE[best]]) throw new Error(`Due numeri nella stessa colonna (riga ${m[1]}): ${r}`);
    conti[COLONNE[best]] = Number(t[0]);
  }
  terremoti.push({ n: Number(m[1]), area: m[3].trim(), data: m[4], lat: Number(m[5]), lon: Number(m[6]), io: Number(m[7]), mw: Number(m[8]), ...conti });
}

terremoti.forEach((t, i) => {
  // Nel PDF la riga 130 è stampata come «120».
  if (t.n === 120 && i === 129) t.n = 130;
  if (t.n !== i + 1) throw new Error(`Manca la riga ${i + 1} (trovata ${t.n})`);
  if (!t.siti) throw new Error(`Riga ${t.n} senza località`);
});

const { righe: cr, col } = leggiCPTI15(XLSX);
const pad = (n) => String(n ?? 0).padStart(2, '0');
const cpti = cr
  .slice(1)
  .filter((r) => typeof r[col.Year] === 'number' && typeof r[col.MwDef] === 'number')
  .map((r) => ({ data: `${r[col.Year]}-${pad(r[col.Mo])}-${pad(r[col.Da])}`, area: String(r[col.EpicentralArea]).trim(), mw: r[col.MwDef], lat: r[col.LatDef], lon: r[col.LonDef] }));
const km = (a, b) => Math.hypot((a.lat - b.lat) * 111.2, (a.lon - b.lon) * 111.2 * Math.cos((a.lat * Math.PI) / 180));
const r3 = (x) => Math.round(x * 1000) / 1000;

const conFrane = terremoti
  .filter((t) => t.frane > 0)
  .map((t) => {
    const c = cpti.filter((x) => x.data === t.data && km(x, t) <= 80).sort((a, b) => Math.abs(a.mw - t.mw) - Math.abs(b.mw - t.mw))[0];
    return c ? { ...t, area: c.area, lat: r3(c.lat), lon: r3(c.lon), mw: Math.round(c.mw * 100) / 100, daCPTI15: true } : { ...t, daCPTI15: false };
  });
const somma = (k, xs = terremoti) => xs.reduce((a, t) => a + t[k], 0);
const out = {
  titolo: 'Terremoti italiani dal 1117 al 2012 con frane nel catalogo CEDIT',
  fonte: 'Martino, Prestininzi e Romeo (2014), tabella 1 (catalogo CEDIT, Sapienza Università di Roma) — elaborazione di Quake Italia',
  scaricato: new Date().toISOString().slice(0, 10),
  richieste: [ARTICOLO, PDF, 'https://emidius.mi.ingv.it/CPTI15-DBMI15/data/CPTI15_v4.0.xlsx'],
  terremoti: terremoti.length,
  conFrane: conFrane.length,
  totali: Object.fromEntries(COLONNE.slice(1).map((c) => [c, somma(c)])),
  daTabella: conFrane.filter((t) => !t.daCPTI15).map((t) => t.data),
  /** [data, area, lat, lon, Mw, località colpite, frane] — area, posizione e Mw dal CPTI15 (tranne le date in daTabella) */
  eventi: conFrane.map((t) => [t.data, t.area, t.lat, t.lon, t.mw, t.siti, t.frane]),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`${out.terremoti} terremoti, ${out.conFrane} con frane`, out.totali);
console.log('più frane:', [...conFrane].sort((a, b) => b.frane - a.frane).slice(0, 8).map((t) => `${t.data} ${t.area} Mw${t.mw} frane ${t.frane} siti ${t.siti}`));
console.log('dalla tabella (non nel CPTI15):', out.daTabella);
console.log('Mw minima con frane:', Math.min(...conFrane.map((t) => t.mw)));
