import { describe, expect, it } from 'vitest';
import { feltHere, homeImpact, impactAt, intensityAt, isNightInItaly, shows112, speechText } from './impact';
import { allenWaldWorden, intensityAtDistance, isVolcanic } from './intensity';
import { sequenceTrend } from './trend';
import { feltLike } from './feltLike';
import type { Quake } from './types';

const HOME = { lat: 42, lon: 13 };
const KM_PER_DEG_LAT = 111.195;
const NOW = new Date('2026-10-21T12:00:00Z');

/** Una scossa a `km` a nord di casa. */
const quakeAt = (km: number, mag: number, depthKm = 10, minutesAgo = 5, id = String(Math.random())): Quake => ({
  id, time: new Date(NOW.getTime() - minutesAgo * 60_000), lat: HOME.lat + km / KM_PER_DEG_LAT, lon: HOME.lon,
  depthKm, mag, magType: 'ML', place: 'Test', author: 'TEST', version: 1, type: 'earthquake',
});

describe('intensità a casa tua (Allen, Wald & Worden 2012, con la correzione HSIT)', () => {
  it('riproduce la formula pubblicata', () => {
    // Epicentro sotto casa a 10 km di profondità: distanza ipocentrale 10 km.
    expect(allenWaldWorden(4, 10, 0)).toBeCloseTo(4.57, 1);
    expect(allenWaldWorden(5, 10, 0)).toBeCloseTo(5.97, 1);
    // Oltre 50 km entra il termine di attenuazione anelastica.
    expect(allenWaldWorden(5, 10, 150)).toBeLessThan(3);
  });

  it('corregge con le risposte HSIT: ai Campi Flegrei la stessa scossa si sente meno lontano', () => {
    // Md 3,5 a 2,6 km di profondità: a Fuorigrotta (7,7 km) le persone hanno segnalato il III; la formula da sola dava il IV.
    expect(intensityAtDistance(3.5, 2.6, 7.7, true)).toBeCloseTo(3.43, 1);
    expect(allenWaldWorden(3.5, 2.6, 7.7)).toBeCloseTo(4.14, 1);
    expect(intensityAtDistance(3.5, 2.6, 12.9, true)).toBeCloseTo(2.84, 1);
    // Fuori dai vulcani, vicino all'epicentro, cambia poco.
    expect(intensityAtDistance(3.5, 10, 3)).toBeCloseTo(3.74, 1);
  });

  it('riconosce le aree vulcaniche solo per le scosse superficiali', () => {
    expect(isVolcanic({ lat: 40.83, lon: 14.14, depthKm: 2.6 })).toBe(true); // Pozzuoli
    expect(isVolcanic({ lat: 40.83, lon: 14.14, depthKm: 8 })).toBe(false);
    expect(isVolcanic({ lat: 37.75, lon: 15.0, depthKm: 1 })).toBe(true); // Etna
    expect(isVolcanic({ lat: 42.8, lon: 13.1, depthKm: 2 })).toBe(false); // Norcia
  });

  it('lontano dall’epicentro la correzione si spegne: oltre 50 km resta la formula pubblicata', () => {
    for (const [m, d] of [[5, 60], [4, 120], [6, 300], [3.5, 50]]) expect(intensityAtDistance(m, 10, d)).toBeCloseTo(allenWaldWorden(m, 10, d), 6);
    expect(intensityAt(quakeAt(150, 5), HOME)).toBeCloseTo(allenWaldWorden(5, 10, 150), 1);
  });

  it('per i danni resta prudente: la correzione non toglie mai un «possibili danni»', () => {
    // Pozzuoli, 20 maggio 2024: Md 4,4 a 3 km di profondità, grado VI–VII segnalato a 2,6 km.
    const pozzuoli = { ...quakeAt(0, 4.4, 3), lat: 40.83, lon: 14.14 };
    const casa = { lat: 40.83 + 2.6 / KM_PER_DEG_LAT, lon: 14.14 };
    expect(intensityAt(pozzuoli, casa)).toBeLessThan(5.5);
    expect(impactAt(pozzuoli, casa)).toBe('damage');
    expect(feltLike(pozzuoli, casa).degree).toBe(6);
  });

  it('una 4,2 a 10 km si sente bene ma non è un’emergenza', () => {
    const q = quakeAt(10, 4.2);
    expect(impactAt(q, HOME)).toBe('felt');
    expect(shows112(impactAt(q, HOME), q.mag)).toBe(false);
  });

  it('una 5,8 vicina può fare danni: il 112 compare', () => {
    const q = quakeAt(8, 5.8);
    expect(impactAt(q, HOME)).toBe('damage');
    expect(shows112('damage', q.mag)).toBe(true);
  });

  it('una 5,5 a 30 km è forte: 112 solo come riga, non come allarme', () => {
    const q = quakeAt(30, 5.5);
    expect(impactAt(q, HOME)).toBe('strong');
    expect(shows112('strong', q.mag)).toBe(true);
    expect(shows112('strong', 4.6)).toBe(false);
  });

  it('una 5 lontana 150 km non è mai «forte»', () => {
    expect(['none', 'weak']).toContain(impactAt(quakeAt(150, 5), HOME));
  });

  it('le scosse che a casa quasi nessuno nota non contano come «sentite»', () => {
    // Il caso reale: una 1,9 a 11 km. Prima era «weak» perché «avvertita da pochi, se fermi o ai piani alti».
    expect(impactAt(quakeAt(11, 1.9, 10), HOME)).toBe('none');
    expect(impactAt(quakeAt(11, 1.9, 5), HOME)).toBe('none');
    expect(impactAt(quakeAt(0, 2, 10), HOME)).toBe('none');
    expect(impactAt(quakeAt(30, 3), HOME)).toBe('none');
    expect(impactAt(quakeAt(80, 4), HOME)).toBe('none');
    expect(homeImpact([quakeAt(11, 1.9)], HOME, NOW)).toBeNull();
  });

  it('una scossa piccola ma vicina resta tra quelle che potresti aver sentito', () => {
    expect(impactAt(quakeAt(10, 3), HOME)).toBe('weak');
    expect(impactAt(quakeAt(5, 2.2, 8), HOME)).toBe('weak');
    expect(impactAt(quakeAt(0, 2.5, 10), HOME)).toBe('weak');
    expect(impactAt(quakeAt(50, 4), HOME)).toBe('weak');
    expect(impactAt(quakeAt(150, 5), HOME)).toBe('weak');
  });

  it('scosse normali: possibili danni solo da magnitudo 4,5', () => {
    const tect = quakeAt(3, 4.4, 10);
    expect(impactAt(tect, HOME)).toBe('strong');
    expect(shows112('strong', tect.mag)).toBe(false);
  });

  it('scosse molto superficiali (vulcani): possibili danni già da 3,8, come nei casi veri', () => {
    // Campi Flegrei, 20 maggio 2024: Md 4,4 a circa 2,6 km, crepe e palazzi sgomberati.
    expect(impactAt(quakeAt(2, 4.4, 2.6), HOME)).toBe('damage');
    // Ischia 2017: Mw 3,9 a circa 2 km, crolli e vittime.
    expect(impactAt(quakeAt(1, 3.9, 1.5), HOME)).toBe('damage');
    // Campi Flegrei, 31 luglio 2026: Md 4,7, 26 feriti.
    expect(impactAt(quakeAt(3, 4.7, 2.5), HOME)).toBe('damage');
    // Sotto 3,8 resta «forte»: spaventa, ma non parliamo di danni.
    expect(impactAt(quakeAt(1, 3.5, 2), HOME)).toBe('strong');
  });
});

describe('quale scossa mettere in cima', () => {
  it('una scossa forte di 3 ore fa resta in cima anche se ne arriva una piccola', () => {
    const r = homeImpact([quakeAt(10, 4.8, 10, 180, 'forte'), quakeAt(5, 2.2, 8, 5, 'piccola')], HOME, NOW);
    expect(r).toMatchObject({ fresh: true, impact: 'strong' });
    expect(r!.quake.id).toBe('forte');
  });

  it('passate le 6 ore, la notizia è la scossa appena successa', () => {
    const r = homeImpact([quakeAt(10, 4.8, 10, 8 * 60, 'forte'), quakeAt(5, 2.2, 8, 5, 'piccola')], HOME, NOW);
    expect(r).toMatchObject({ fresh: true, impact: 'weak' });
    expect(r!.quake.id).toBe('piccola');
  });

  it('senza scosse recenti fa il riepilogo con la più sentita', () => {
    const r = homeImpact([quakeAt(60, 3.5, 10, 10 * 60, 'lontana'), quakeAt(10, 3.6, 10, 12 * 60, 'vicina')], HOME, NOW);
    expect(r!.fresh).toBe(false);
    expect(r!.quake.id).toBe('vicina');
  });

  it('i primi minuti sono dati preliminari', () => {
    expect(homeImpact([quakeAt(10, 4, 10, 3)], HOME, NOW)!.preliminary).toBe(true);
    expect(homeImpact([quakeAt(10, 4, 10, 40)], HOME, NOW)!.preliminary).toBe(false);
  });

  it('riconosce la notte in Italia', () => {
    expect(isNightInItaly(new Date('2026-10-21T01:00:00Z'))).toBe(true); // 3:00 ora legale
    expect(isNightInItaly(NOW)).toBe(false);
  });
});

describe('andamento delle repliche', () => {
  const MAIN = new Date(NOW.getTime() - 4 * 86_400_000);
  /** Repliche ogni `everyMin` minuti tra `fromH` e `toH` ore dopo la scossa principale. */
  const series = (fromH: number, toH: number, everyMin: number) => {
    const out: Quake[] = [];
    for (let t = fromH * 60; t < toH * 60; t += everyMin) out.push({ ...quakeAt(5, 2), time: new Date(MAIN.getTime() + t * 60_000) });
    return out;
  };

  it('calo come da legge di Omori → «in calo»', () => {
    const after = [...series(48, 72, 30), ...series(72, 96, 120)];
    expect(sequenceTrend(after, MAIN, NOW)).toMatchObject({ kind: 'calming', windowHours: 24 });
  });

  it('ritmo costante → «stabile», anche con qualche scossa in più per caso', () => {
    const after = [...series(48, 96, 60), quakeAt(5, 2, 10, 30)];
    expect(sequenceTrend(after, MAIN, NOW).kind).toBe('steady');
  });

  it('forte aumento → «in aumento»', () => {
    const after = [...series(48, 72, 240), ...series(72, 96, 30)];
    expect(sequenceTrend(after, MAIN, NOW).kind).toBe('rising');
  });

  it('nelle prime ore non dà giudizi', () => {
    const main = new Date(NOW.getTime() - 3 * 3_600_000);
    expect(sequenceTrend([quakeAt(5, 2, 10, 60)], main, NOW).kind).toBe('early');
  });

  it('quasi nessuna scossa → «zona quasi tranquilla»', () => {
    expect(sequenceTrend([...series(50, 51, 30)], MAIN, NOW).kind).toBe('quiet');
  });
});

describe('«Così si è sentita a casa tua»', () => {
  it('va dal «non sentita» al «molto forte» seguendo l’intensità', () => {
    expect(feltLike(quakeAt(11, 1.9), HOME).degree).toBeLessThanOrEqual(2);
    expect(feltLike(quakeAt(10, 3), HOME)).toMatchObject({ degree: 3, roman: 'III' });
    expect(feltLike(quakeAt(10, 4.2), HOME).degree).toBe(4);
    expect(feltLike(quakeAt(8, 4.8), HOME).degree).toBe(5);
    expect(feltLike(quakeAt(6, 5.8, 9), HOME).degree).toBe(6);
  });

  it('il paragone del camion è al grado III, come nella scala Mercalli dell’USGS', () => {
    expect(feltLike(quakeAt(10, 3), HOME).text).toContain('camion');
  });

  it('non contraddice mai il resto del sito', () => {
    // Profonda 10 km e sotto 4,5: al massimo «forte», mai «molto forte».
    expect(feltLike(quakeAt(3, 4.4, 10), HOME).degree).toBeLessThanOrEqual(5);
    // Molto superficiale, come la 4,4 di Pozzuoli del 2024: crepe possibili, quindi grado VI.
    expect(feltLike(quakeAt(2, 4.4, 2.6), HOME).degree).toBe(6);
    // Lontana: al massimo «quasi impercettibile».
    expect(feltLike(quakeAt(150, 5), HOME).degree).toBeLessThanOrEqual(2);
    // Se il lampadario non si muove, la scossa non si è sentita.
    const none = feltLike(quakeAt(40, 1.5), HOME);
    expect(none).toMatchObject({ degree: 1, swingDeg: 0 });
  });
});

describe('«Si è sentita qui?» a parole (etichetta delle schede)', () => {
  it('una 4,7 molto superficiale a 9 km non è solo «probabilmente avvertita»', () => {
    // Come la scossa dei Campi Flegrei del 31 luglio 2026 vista da Napoli.
    const q = quakeAt(9, 4.7, 2.5);
    expect(feltHere(q, HOME)).toMatchObject({ key: 'damage', label: 'Sentita molto forte' });
    expect(speechText(q, NOW, { ...HOME, name: 'Napoli' })).toContain('molti si saranno spaventati');
  });

  it('segue l’intensità, non solo la distanza', () => {
    expect(feltHere(quakeAt(30, 5.5), HOME).key).toBe('strong');
    expect(feltHere(quakeAt(10, 4.2), HOME).key).toBe('felt');
    // Una piccola scossa vicina e una forte più lontana non hanno più la stessa etichetta.
    expect(feltHere(quakeAt(2, 2.5, 2), HOME).key).not.toBe(feltHere(quakeAt(9, 4.7, 2.5), HOME).key);
    expect(feltHere(quakeAt(200, 2), HOME).key).toBe('no');
  });
});
