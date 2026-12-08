import { describe, expect, it } from 'vitest';
import dati from '../data/learn/nomi-scosse.json';
import { DEEP_BONUS, DEEP_KM, magLevel, MAG_LEVELS, NEAR_KM } from './describe';
import { CORREZIONE, TARATURA, volcanicArea } from './intensity';

describe('la formula del sito è quella calcolata dallo script (scripts/build-correzione-intensita.mjs)', () => {
  it('stessi coefficienti, stesse distanze, stessa soglia dei vulcani', () => {
    expect([...CORREZIONE.k]).toEqual(dati.correzione.k);
    expect(CORREZIONE.pienaKm).toBe(dati.correzione.pienaKm);
    expect(CORREZIONE.finoKm).toBe(dati.correzione.finoKm);
    expect(CORREZIONE.vulcanoKm).toBe(dati.correzione.vulcanoKm);
  });

  it('i numeri citati sulle schede sono quelli dello script', () => {
    expect(TARATURA).toEqual({ anni: dati.correzione.taratura.anni, scosse: dati.correzione.taratura.scosse, coppie: dati.correzione.taratura.coppie });
  });

  it('stessi nomi, stesse soglie e stesso grado in più per le scosse profonde', () => {
    expect(NEAR_KM).toBe(dati.nomi.vicinoKm);
    expect(MAG_LEVELS.map((l) => [l.name, l.mcs])).toEqual(dati.nomi.soglie.map((s) => [s.nome, s.mcs]));
    expect(DEEP_KM).toBe(dati.profonde.oltreKm);
    expect(DEEP_BONUS).toBe(Math.round(dati.profonde.medianaDifferenza));
    for (const e of dati.esempi) {
      const at = e.area === 'Campi Flegrei' ? { lat: 40.82, lon: 14.12 } : undefined;
      expect(magLevel(e.mag, e.profKm, at).name, `${e.mag} a ${e.profKm} km`).toBe(e.nome);
    }
  });

  it('riconosce le aree vulcaniche per nome', () => {
    expect(volcanicArea({ lat: 40.82, lon: 14.12, depthKm: 2.6 })).toBe('Campi Flegrei');
    expect(volcanicArea({ lat: 40.73, lon: 13.9, depthKm: 1.5 })).toBe('Ischia');
    expect(volcanicArea({ lat: 40.82, lon: 14.12, depthKm: 9 })).toBeNull();
  });
});
