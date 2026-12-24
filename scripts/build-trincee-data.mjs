/**
 * Dati dell'articolo sulla paleosismologia: le rotture in superficie trovate scavando su due faglie dell'Appennino.
 * Uso: node scripts/build-trincee-data.mjs
 *
 * I numeri sono trascritti a mano dagli studi il 24/12/2026, non calcolati:
 *  - Monte Vettore: Galli e altri (2019), Tectonics, 38, 687-705, https://doi.org/10.1029/2018TC005326 (testo §4.1, §5 e
 *    figura 10, letta nella copia dell'archivio IRIS della Sapienza). Le finestre di E3-E6 sono lette dalla figura 10
 *    (le fasce «most probable earthquake interval») e quindi approssimate.
 *  - Norcia: Galli e altri (2023), Frontiers in Earth Science, 11, https://doi.org/10.3389/feart.2023.1188602 (§5 e
 *    conclusioni). Per l'evento più antico il testo dà 7,6-7,4 mila anni, le conclusioni circa 7,5.
 * Gli anni «fa» si contano dal 1950, come nelle datazioni al radiocarbonio (BP). `da` e `a` sono la finestra in anni.
 */
import fs from 'node:fs';

const OUT = new URL('../src/data/learn/trincee.json', import.meta.url);
const bp = (anno) => 1950 - anno; // anno negativo = avanti Cristo (99 a.C. = -98)

const faglie = [
  {
    id: 'vettore',
    nome: 'Monte Vettore',
    studio: 'https://doi.org/10.1029/2018TC005326',
    ricorrenza: { anni: 1800, piuMeno: 300 },
    eventi: [
      { da: 9400, a: 8500, etichetta: 'circa 9.400–8.500 anni fa', incerto: true },
      { da: 7500, a: 7000, etichetta: 'circa 7.500–7.000 anni fa', incerto: true },
      { da: 5500, a: 5000, etichetta: 'circa 5.500–5.000 anni fa', incerto: false },
      { da: 4200, a: 3700, etichetta: 'circa 4.200–3.700 anni fa', incerto: false },
      { da: bp(300), a: bp(500), etichetta: 'IV o V secolo d.C. (forse il 443)', incerto: false },
      { da: bp(2016), a: bp(2016), etichetta: '2016', incerto: false },
    ],
  },
  {
    id: 'norcia',
    nome: 'Norcia',
    studio: 'https://doi.org/10.3389/feart.2023.1188602',
    ricorrenza: { anni: 1825, piuMeno: 420 },
    eventi: [
      { da: 7600, a: 7400, etichetta: 'circa 7.600–7.400 anni fa', incerto: false },
      { da: 5200, a: 5200, etichetta: 'circa 5.200 anni fa', incerto: true },
      { da: 3800, a: 3800, etichetta: 'circa 3.800 anni fa', incerto: true },
      { da: bp(-98), a: bp(-98), etichetta: 'forse il terremoto del 99 a.C.', incerto: false },
      { da: bp(1703), a: bp(1703), etichetta: '14 gennaio 1703', incerto: false },
    ],
  },
];

for (const f of faglie) {
  let prima = Infinity;
  for (const e of f.eventi) {
    if (!(e.da >= e.a && e.da <= prima)) throw new Error(`${f.nome}: date fuori ordine a ${e.etichetta}`);
    prima = e.a;
  }
}

const out = {
  titolo: 'Le rotture in superficie trovate nelle trincee su due faglie: Monte Vettore e Norcia',
  fonte: 'Galli e altri (2019), Tectonics; Galli e altri (2023), Frontiers in Earth Science',
  scaricato: '2026-12-24',
  anni: 'anni prima del 1950 (BP)',
  faglie,
};
fs.writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
console.log(faglie.map((f) => `${f.nome}: ${f.eventi.length} eventi`).join('; '));
