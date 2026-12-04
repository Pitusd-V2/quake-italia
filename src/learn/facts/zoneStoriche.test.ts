import { describe, expect, it } from 'vitest';
import forti from '../../data/learn/forti-mappa.json';
import { areeSenzaZona, righeZone, SOGLIA_ZONE, totaleFuori, totaleZone, ZONE_STORICHE } from './zoneStoriche';

describe('zone dei terremoti storici', () => {
  it('ogni area con terremoti di magnitudo 6 o più ha una zona (o è fuori dall’Italia)', () => {
    expect(areeSenzaZona).toEqual([]);
  });

  it('nessuna area sta in due zone', () => {
    const tutte = ZONE_STORICHE.flatMap((z) => z.aree);
    expect(new Set(tutte).size).toBe(tutte.length);
  });

  it('i conti tornano con il catalogo', () => {
    const n = (forti.eventi as { mw: number }[]).filter((e) => e.mw >= SOGLIA_ZONE).length;
    expect(totaleZone + totaleFuori).toBe(n);
    expect(righeZone.every((r) => r.eventi.length > 0)).toBe(true);
  });
});
