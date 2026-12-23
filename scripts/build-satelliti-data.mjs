/**
 * Dati della figura dell'articolo «Satelliti e GPS: vedere la terra che si muove».
 *
 *   node scripts/build-satelliti-data.mjs <Amatrice_24Aug2016_CombinedGPS_Offsets_v4R.dat> <ne_10m_coastline.geojson> <cartella del KMZ scompattato>
 *
 *  1. Di quanto si sono spostate le stazioni GPS il 24 agosto 2016 (RING Working Group, INGV, Zenodo
 *     10.5281/zenodo.7129160, CC BY 4.0).
 *  2. L'interferogramma radar di Sentinel-1 tra il 21 e il 27 agosto 2016 (Marinkovic e Larsen, Zenodo
 *     10.5281/zenodo.61133, CC0; contiene dati Copernicus Sentinel modificati). Dal file
 *     Amatrice_22D_..._gold_phase.kmz (un archivio zip: va scompattato prima). Ritagliamo e rimpiccioliamo l'immagine,
 *     senza cambiare i colori.
 *  3. La linea di costa di Natural Earth 1:10 milioni (pubblico dominio), ritagliata.
 *
 * Scrive src/data/learn/satelliti.json e src/assets/satelliti-frange.webp. Per l'immagine serve «sharp», che il
 * progetto ha già tra le dipendenze indirette.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [GPS, COSTE, KMZ] = process.argv.slice(2);
if (![GPS, COSTE, KMZ].every((f) => f && fs.existsSync(f))) {
  console.error('Uso: node scripts/build-satelliti-data.mjs <offsets.dat> <ne_10m_coastline.geojson> <cartella del KMZ>');
  process.exit(2);
}
const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'src', 'data', 'learn', 'satelliti.json');
const IMG = path.join(ROOT, 'src', 'assets', 'satelliti-frange.webp');

const arr = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;

/* ---------- GPS ---------- */

const stazioni = [];
for (const riga of fs.readFileSync(GPS, 'utf8').split(/\r?\n/)) {
  const c = riga.trim().split(/\s+/);
  if (c.length < 10 || !Number.isFinite(Number(c[1]))) continue;
  const [sigla, lon, lat, , est, sigE, nord, sigN, su, sigU] = c;
  stazioni.push({
    sigla,
    lat: arr(Number(lat), 4),
    lon: arr(Number(lon), 4),
    est: arr(Number(est), 1),
    nord: arr(Number(nord), 1),
    su: arr(Number(su), 1),
    sigEst: arr(Number(sigE), 1),
    sigNord: arr(Number(sigN), 1),
    sigSu: arr(Number(sigU), 1),
  });
}
if (stazioni.length < 90) throw new Error(`Solo ${stazioni.length} stazioni: il formato del file è cambiato?`);
const amat = stazioni.find((s) => s.sigla === 'AMAT');
if (!amat) throw new Error('Manca la stazione di Amatrice (AMAT).');

/** Riquadro della mappa GPS. */
const MAPPA = { minLon: 12.55, maxLon: 14.05, minLat: 42.15, maxLat: 43.25 };

/* ---------- Radar ---------- */

const kml = fs.readdirSync(KMZ).find((f) => f.endsWith('.kml'));
const testo = fs.readFileSync(path.join(KMZ, kml), 'utf8');
const bordo = (nome) => {
  const m = testo.match(new RegExp(`<${nome}>([^<]+)</${nome}>`));
  if (!m) throw new Error(`Nel KML manca «${nome}».`);
  return Number(m[1]);
};
const nomeImmagine = testo.match(/<href>([^<]+)<\/href>/)[1];
const [N, S, E, W] = [bordo('north'), bordo('south'), bordo('east'), bordo('west')];
/** Il ritaglio: la zona di Amatrice e Accumoli. */
const radar = { minLon: 12.95, maxLon: 13.5, minLat: 42.5, maxLat: 42.95 };
const sorgente = path.join(KMZ, nomeImmagine);
const { width: W0, height: H0 } = await sharp(sorgente, { limitInputPixels: false }).metadata();
const ritaglio = {
  left: Math.round(((radar.minLon - W) / (E - W)) * W0),
  top: Math.round(((N - radar.maxLat) / (N - S)) * H0),
  width: Math.round(((radar.maxLon - radar.minLon) / (E - W)) * W0),
  height: Math.round(((radar.maxLat - radar.minLat) / (N - S)) * H0),
};
const larga = 900;
const alta = Math.round((larga * (radar.maxLat - radar.minLat)) / ((radar.maxLon - radar.minLon) * Math.cos((((radar.minLat + radar.maxLat) / 2) * Math.PI) / 180)));
fs.mkdirSync(path.dirname(IMG), { recursive: true });
await sharp(sorgente, { limitInputPixels: false })
  .extract(ritaglio)
  .flatten({ background: '#888888' })
  .resize(larga, alta, { fit: 'fill' })
  .webp({ quality: 82 })
  .toFile(IMG);

/* ---------- Costa e scosse ---------- */

const dentro = ([lo, la]) => lo >= MAPPA.minLon && lo <= MAPPA.maxLon && la >= MAPPA.minLat && la <= MAPPA.maxLat;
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

const json = {
  titolo: 'La scossa del 24 agosto 2016 vista dalle stazioni GPS e dal radar',
  fonte: 'RING Working Group, INGV (10.5281/zenodo.7129160, CC BY 4.0); Marinkovic e Larsen (10.5281/zenodo.61133, CC0); coste Natural Earth',
  scaricato: new Date().toISOString().slice(0, 10),
  gpsDoi: 'https://doi.org/10.5281/zenodo.7129160',
  radarDoi: 'https://doi.org/10.5281/zenodo.61133',
  /** Catalogo INGV, eventi 7073641 e 7076161. Ora italiana. */
  scosse: [
    { ora: '03:36', magnitudo: 6.0, tipo: 'Mw', luogo: [42.6983, 13.2335] },
    { ora: '04:33', magnitudo: 5.4, tipo: 'Mw', luogo: [42.7922, 13.1507] },
  ],
  mappa: MAPPA,
  radar: { ...radar, larghezza: larga, altezza: alta, prima: '2016-08-21', dopo: '2016-08-27' },
  stazioni,
  coste,
};
fs.writeFileSync(OUT, JSON.stringify(json));
console.log(`${stazioni.length} stazioni, ${stazioni.filter(dentro_).length} nel riquadro`);
const piu = stazioni.map((s) => ({ ...s, oriz: Math.hypot(s.est, s.nord) })).sort((a, b) => b.oriz - a.oriz).slice(0, 12);
for (const s of piu) console.log(`${s.sigla} est ${s.est} nord ${s.nord} su ${s.su} (±${s.sigEst}/${s.sigNord}/${s.sigSu}) ${s.lat} ${s.lon}`);
console.log(`Immagine ${larga}×${alta}, ${Math.round(fs.statSync(IMG).size / 1024)} KB; dati ${Math.round(fs.statSync(OUT).size / 1024)} KB`);

function dentro_(s) {
  return dentro([s.lon, s.lat]);
}
