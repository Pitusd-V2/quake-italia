/**
 * Preparazione comune delle mappe «grado per grado» di più scosse (DBMI15): usata dagli script delle figure degli
 * articoli che confrontano più terremoti sulla stessa mappa.
 */
import fs from 'node:fs';
import { righeOds } from './ods-righe.mjs';

/** D (danni), HD (danni gravi), SD (danni leggeri), F (sentito), HF (sentito forte), NF (non sentito), NC (non classificato) non sono gradi. */
const SENZA_GRADO = new Set(['D', 'HD', 'SD', 'F', 'HF', 'NF', 'NC']);
export const SENZA = 'senza un grado';
const arr = (v) => Math.round(v * 1000) / 1000;

/**
 * @param {object} opt
 * @param {string} opt.dbmi percorso di DBMI15_v4.0.ods
 * @param {string} opt.coste percorso di ne_10m_coastline.geojson
 * @param {{chiave: string, id: string, attese: number}[]} opt.scosse identificativo DBMI15 e numero di osservazioni atteso
 * @param {[string, number][]} opt.classi nome della classe e grado minimo, dalla più alta alla più bassa
 * @param {string[]} opt.nomi luoghi da nominare sulla mappa o nella tabella
 * @param {{minLon: number, maxLon: number, minLat: number, maxLat: number}} opt.riquadro riquadro della mappa
 * @param {boolean} [opt.dentroTerra] il riquadro non tocca il mare: nessun tratto di costa non è un errore
 */
export async function mappaDbmi({ dbmi, coste, scosse, classi, nomi, riquadro, dentroTerra = false }) {
  const righe = new Map(scosse.map((s) => [s.id, []]));
  let col = null;
  for await (const c of righeOds(dbmi, 'DBMI15 v4')) {
    if (!col) {
      col = Object.fromEntries(c.map((n, i) => [n, i]));
      for (const need of ['EqID', 'MDPplaceName', 'MDPlat', 'MDPlon', 'MDPint', 'MDPintNum', 'MDPsetScale'])
        if (!(need in col)) throw new Error(`Nel foglio manca la colonna ${need}: il formato del file è cambiato.`);
      continue;
    }
    const lista = righe.get(c[col.EqID]);
    if (!lista) continue;
    const lat = Number(c[col.MDPlat]);
    const lon = Number(c[col.MDPlon]);
    lista.push({
      nome: c[col.MDPplaceName],
      lat,
      lon,
      conLuogo: lat > 30 && lon > 5,
      grado: Number(c[col.MDPintNum]),
      sigla: c[col.MDPint],
      scala: c[col.MDPsetScale],
    });
  }

  const nomiClassi = [...classi.map(([n]) => n), SENZA];
  const classeDi = (p) => {
    if (SENZA_GRADO.has(p.sigla)) return classi.length;
    if (!(p.grado > 0)) throw new Error(`Grado non riconosciuto per ${p.nome}: ${p.sigla}.`);
    return classi.findIndex(([, da]) => p.grado >= da);
  };

  const luoghiNominati = new Map();
  const eventi = scosse.map(({ chiave, id, attese }) => {
    const oss = righe.get(id);
    if (oss.length !== attese) throw new Error(`${id}: le osservazioni sono ${oss.length}, attese ${attese}.`);
    const perGrado = Object.fromEntries(nomiClassi.map((n) => [n, 0]));
    for (const p of oss) perGrado[nomiClassi[classeDi(p)]] += 1;
    const conGrado = oss.filter((p) => !SENZA_GRADO.has(p.sigla));
    const max = Math.max(...conGrado.map((p) => p.grado));
    const piu = conGrado.filter((p) => p.grado === max);
    const paesi = [];
    for (const nome of nomi) {
      const o = oss.find((p) => p.nome === nome && p.conLuogo);
      if (!o) continue;
      luoghiNominati.set(nome, [arr(o.lat), arr(o.lon)]);
      paesi.push({ nome, grado: o.sigla });
    }
    return {
      chiave,
      id,
      scala: oss[0].scala,
      osservazioni: oss.length,
      senzaCoordinate: oss.filter((p) => !p.conLuogo).length,
      nonSentito: oss.filter((p) => p.sigla === 'NF').length,
      perGrado,
      massimo: piu[0].sigla,
      piuColpiti: piu.map((p) => p.nome).sort((a, b) => a.localeCompare(b, 'it')),
      /** [latitudine, longitudine, classe: 0 la più alta, l'ultima per chi non ha un grado] */
      punti: oss.filter((p) => p.conLuogo).map((p) => [arr(p.lat), arr(p.lon), classeDi(p)]),
      paesi,
    };
  });

  for (const nome of nomi) if (!luoghiNominati.has(nome)) throw new Error(`Manca la località ${nome}.`);

  return {
    classi: nomiClassi,
    eventi,
    luoghi: nomi.map((nome) => ({ nome, luogo: luoghiNominati.get(nome) })),
    coste: ritagliaCoste(coste, riquadro, dentroTerra),
  };
}

/** La costa dentro il riquadro, con un margine: i punti appena fuori evitano linee interrotte sul bordo. */
export function ritagliaCoste(file, q, dentroTerra) {
  const mLon = (q.maxLon - q.minLon) * 0.2;
  const mLat = (q.maxLat - q.minLat) * 0.2;
  const dentro = ([lo, la]) => lo >= q.minLon - mLon && lo <= q.maxLon + mLon && la >= q.minLat - mLat && la <= q.maxLat + mLat;
  const coste = [];
  for (const f of JSON.parse(fs.readFileSync(file, 'utf8')).features) {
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
  if (!coste.length && !dentroTerra) throw new Error('Nessun tratto di costa nel riquadro: il file delle coste è quello giusto?');
  return coste;
}

/** Gli argomenti della riga di comando: file DBMI15 e coste. */
export function argomenti(script) {
  const [dbmi, coste] = process.argv.slice(2);
  if (!dbmi || !fs.existsSync(dbmi) || !coste || !fs.existsSync(coste)) {
    console.error(`Uso: node scripts/${script} <DBMI15_v4.0.ods> <ne_10m_coastline.geojson>`);
    process.exit(2);
  }
  return { dbmi, coste };
}

export function stampa(json, file) {
  for (const e of json.eventi) {
    console.log(`${e.chiave} (${e.id}, ${e.scala}): ${e.osservazioni} luoghi, massimo ${e.massimo} (${e.piuColpiti.join(', ')})`);
    console.log(`  ${JSON.stringify(e.perGrado)}`);
    console.log(`  ${e.paesi.map((p) => `${p.nome} ${p.grado}`).join('; ')}`);
  }
  console.log(`File: ${Math.round(fs.statSync(file).size / 1024)} KB, ${json.coste.length} tratti di costa`);
}
