/**
 * Dati della mappa «Le stazioni della Rete Sismica Nazionale» (articolo «Onde e sismografi»).
 * Uso: node scripts/build-stazioni-data.mjs
 *
 * Fonte: il servizio web FDSN delle stazioni dell'INGV (rete con codice IV, la Rete Sismica Nazionale),
 * livello «canale», solo i canali ancora attivi il giorno della richiesta. Licenza dei dati INGV: CC BY 4.0.
 *
 * Cosa calcoliamo noi: il tipo di strumento di ogni stazione, dal codice dei canali (convenzione SEED):
 * - «larga banda»: almeno un canale HH o BH (sismometro a larga banda, misura la velocità del suolo);
 * - «breve periodo»: canali EH o SH e nessuno a larga banda;
 * - «solo accelerometro»: solo canali HN (accelerometro per le scosse forti).
 * Molte stazioni a larga banda o a breve periodo hanno anche un accelerometro: lo contiamo a parte.
 * Le stazioni senza canali sismici (per esempio solo sensori di pressione o di gas) restano fuori e sono contate.
 */
import fs from 'node:fs';

const UA = 'QuakeItalia-data/1.0 (+https://github.com/Pitusd-V2/quake-italia)';
const OUT = new URL('../src/data/learn/stazioni.json', import.meta.url);
const oggi = new Date().toISOString().slice(0, 10);
const richiesta = `https://webservices.ingv.it/fdsnws/station/1/query?${new URLSearchParams({ network: 'IV', level: 'channel', format: 'text', endafter: oggi })}`;

const res = await fetch(richiesta, { headers: { 'User-Agent': UA } });
if (!res.ok) throw new Error(`Servizio stazioni INGV: risposta ${res.status}`);
const righe = (await res.text()).trim().split('\n').filter((l) => !l.startsWith('#')).map((l) => l.split('|'));

const stazioni = new Map();
for (const [, codice, , canale, lat, lon] of righe) {
  const s = stazioni.get(codice) ?? { codice, lat: Number(lat), lon: Number(lon), bande: new Set() };
  s.bande.add(canale.slice(0, 2));
  stazioni.set(codice, s);
}

const ha = (s, ...b) => b.some((x) => s.bande.has(x));
const tipo = (s) => (ha(s, 'HH', 'BH') ? 'larga' : ha(s, 'EH', 'SH') ? 'breve' : ha(s, 'HN') ? 'acc' : null);
const sismiche = [...stazioni.values()].filter((s) => tipo(s)).sort((a, b) => a.codice.localeCompare(b.codice));
const r = (x) => Math.round(x * 1000) / 1000;

const conta = (t) => sismiche.filter((s) => tipo(s) === t).length;
const out = {
  titolo: 'Le stazioni attive della Rete Sismica Nazionale (rete IV dell’INGV) e il tipo di strumento',
  fonte: 'INGV, servizio web FDSN delle stazioni, rete IV — elaborazione di Quake Italia',
  scaricato: oggi,
  richieste: [richiesta],
  stazioniSismiche: sismiche.length,
  senzaCanaliSismici: stazioni.size - sismiche.length,
  tipi: { larga: conta('larga'), breve: conta('breve'), acc: conta('acc') },
  conAccelerometro: sismiche.filter((s) => tipo(s) !== 'acc' && ha(s, 'HN')).length,
  /** [codice, latitudine, longitudine, tipo] */
  stazioni: sismiche.map((s) => [s.codice, r(s.lat), r(s.lon), tipo(s)]),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`${out.stazioniSismiche} stazioni sismiche (${out.senzaCanaliSismici} senza canali sismici escluse)`, out.tipi, `con accelerometro in più: ${out.conAccelerometro}`);
