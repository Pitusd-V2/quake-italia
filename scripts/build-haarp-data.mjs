/**
 * Dati della figura dell'articolo su HAARP e le «armi sismiche».
 * Uso: node scripts/build-haarp-data.mjs
 *
 * Fonti:
 * - Potenza massima del trasmettitore di HAARP, 3,6 megawatt verso l'alta atmosfera: HAARP, University of Alaska
 *   Fairbanks, domande frequenti (https://haarp.gi.alaska.edu/faq).
 * - Energia delle onde sismiche dalla magnitudo momento: log10 E (joule) = 1,5 Mw + 4,8, cioè E = M0 / 20.000
 *   (Kanamori 1977, Journal of Geophysical Research, 82, 2981, DOI 10.1029/JB082i020p02981).
 *
 * Cosa calcoliamo noi: per quanto tempo il trasmettitore dovrebbe restare acceso, a tutta potenza, per emettere la
 * stessa energia delle onde sismiche di un terremoto. È un paragone di grandezze, non un modo in cui le onde radio
 * potrebbero agire sulle rocce. L'energia accumulata e rilasciata da una faglia è più grande di quella delle onde.
 */
import fs from 'node:fs';

const OUT = new URL('../src/data/learn/haarp.json', import.meta.url);
const POTENZA_W = 3.6e6;
const energia = (mw) => 10 ** (1.5 * mw + 4.8);

const righe = [4, 5, 6, 7].map((mw) => ({ mw, joule: energia(mw), secondi: Math.round(energia(mw) / POTENZA_W) }));

const out = {
  titolo: 'Per quanto tempo dovrebbe trasmettere HAARP per emettere l’energia delle onde di un terremoto',
  fonte: 'HAARP, University of Alaska Fairbanks (potenza); Kanamori (1977) per l’energia. Calcolo di Quake Italia',
  scaricato: '2026-12-25',
  haarpUrl: 'https://haarp.gi.alaska.edu/faq',
  energiaDoi: 'https://doi.org/10.1029/JB082i020p02981',
  potenzaMegawatt: POTENZA_W / 1e6,
  righe,
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
for (const r of righe) console.log(`Mw ${r.mw}: ${r.joule.toExponential(2)} J, ${(r.secondi / 3600).toFixed(1)} ore, ${(r.secondi / 86400).toFixed(1)} giorni, ${(r.secondi / 86400 / 365.25).toFixed(1)} anni`);
