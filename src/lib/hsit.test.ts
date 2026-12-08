import { describe, expect, it } from 'vitest';
import { comuneDiCasa, gradoHsit, hsitHint, nomeGrado, parseHsitRisposte, sentitaDa } from './hsit';

describe('Indicazioni per il questionario INGV', () => {
  it('usa data e ora italiane, come la lista del questionario (ora solare)', () => {
    // Nel catalogo INGV: 2026-10-31T16:41:35 UTC; nel questionario: «[31 ott 2026 17:41] 3 Km W Palena (CH)».
    expect(hsitHint({ time: new Date('2026-10-31T16:41:35Z') })).toEqual({ inList: '31 ott 2026 17:41', date: '31/10/2026', time: '17:41' });
  });

  it('con l’ora legale aggiunge due ore e non arrotonda i minuti', () => {
    expect(hsitHint({ time: new Date('2026-07-31T17:46:59Z') })).toEqual({ inList: '31 lug 2026 19:46', date: '31/07/2026', time: '19:46' });
  });

  it('una scossa poco dopo la mezzanotte UTC può essere già il giorno dopo in Italia', () => {
    expect(hsitHint({ time: new Date('2016-08-24T01:36:32Z') }).date).toBe('24/08/2016');
    expect(hsitHint({ time: new Date('2016-10-29T23:30:00Z') }).inList).toBe('30 ott 2016 01:30');
  });
});

describe('Risposte ai questionari (e.hsit.it)', () => {
  // Come il file vero della scossa 48300152 (Campi Flegrei, 8 dicembre 2026), ridotto a quattro comuni più due rotti.
  const mdp = (nome: string, prov: string, distanza: number, valore: unknown, tot: unknown, felt: unknown) => ({
    TerritorialUnit: { Type: 'Municipality', Name: nome, GeographicalRegion: { Type: 'Province', Name: prov }, Coordinates: { Latitude: 40.8, Longitude: 14.1 } },
    Distance: distanza,
    Value: valore,
    QuestNumber: { Total: tot, Felt: felt, NotFelt: typeof tot === 'number' && typeof felt === 'number' ? tot - felt : 0 },
  });
  const file = {
    Quakes: {
      '48300152': {
        MacroseismicData: {
          Description: { TimeLastUpdate: { Value: '2026-12-08T22:39:09+01:00' } },
          MDPs: {
            '63049': mdp('Napoli', 'Napoli', 12.633, 2.2, 81, 17),
            '63006': mdp('Bacoli', 'Napoli', 4.0, 3, 11, 11),
            '63045': mdp('Marano di Napoli', 'Napoli', 11.3, 1, 3, 0),
            '63061': mdp('Procida', 'Napoli', 9.4, 3, 1, 1),
            x1: mdp('<b>Finto</b> www.truffa.com', 'Napoli', 5, 99, 4, 4),
            x2: mdp('Senza risposte', 'Napoli', 5, 3, 0, 0),
          },
        },
      },
    },
  };

  it('legge i comuni dal più vicino, scarta i valori impossibili e conta tutte le risposte', () => {
    const r = parseHsitRisposte(file, '48300152')!;
    expect(r.comuni.map((c) => c.nome)).toEqual(['Bacoli', 'Procida', 'Marano di Napoli', 'Napoli']);
    expect(r.totale).toBe(96);
    expect(r.aggiornato?.toISOString()).toBe('2026-12-08T21:39:09.000Z');
    expect(r.comuni[3]).toMatchObject({ grado: 2.2, risposte: 81, sentita: 17, provincia: 'Napoli' });
  });

  it('un file di un’altra scossa o senza dati non dà risposte', () => {
    expect(parseHsitRisposte(file, '123')).toBeNull();
    expect(parseHsitRisposte({ Quakes: { 1: {} } }, '1')).toBeNull();
    expect(parseHsitRisposte('<html>', '1')).toBeNull();
  });

  it('trova il comune di casa per nome; un quartiere o una frazione no', () => {
    const r = parseHsitRisposte(file, '48300152')!;
    expect(comuneDiCasa(r, { name: 'Napoli', detail: 'Napoli, Campania', lat: 40.85, lon: 14.27 })?.risposte).toBe(81);
    expect(comuneDiCasa(r, { name: 'Fuorigrotta', detail: 'Napoli, Campania', lat: 40.83, lon: 14.19 })).toBeNull();
    expect(comuneDiCasa(r, { name: 'Lucrino', detail: 'Napoli, Campania', lat: 40.83, lon: 14.08 })).toBeNull();
  });

  it('con due comuni con lo stesso nome decide la provincia', () => {
    const omonimi = {
      Quakes: { 9: { MacroseismicData: { MDPs: { a: mdp('Castro', 'Bergamo', 300, 1, 3, 0), b: mdp('Castro', 'Lecce', 20, 4, 5, 5) } } } },
    };
    const r = parseHsitRisposte(omonimi, '9')!;
    expect(comuneDiCasa(r, { name: 'Castro', detail: 'Lecce, Puglia', lat: 40, lon: 18.4 })?.grado).toBe(4);
    expect(comuneDiCasa(r, { name: 'Castro', lat: 40, lon: 18.4 })).toBeNull();
  });

  it('dice il grado con i nomi delle scosse, senza cambiare il numero dell’INGV', () => {
    expect([1, 2.2, 3, 4, 5, 6, 7].map(nomeGrado)).toEqual([
      'Non sentita', 'Leggera', 'Leggera', 'Moderata', 'Abbastanza forte', 'Forte', 'Molto forte',
    ]);
    expect(nomeGrado(1.5)).toBe('Quasi non sentita');
    expect([gradoHsit(3), gradoHsit(2.2)]).toEqual(['3', '2,2']);
    expect(sentitaDa({ sentita: 17, risposte: 81 })).toBe('17 su 81 l’hanno sentita');
    expect(sentitaDa({ sentita: null, risposte: 1 })).toBe('1 risposta');
    expect(sentitaDa({ sentita: 0, risposte: 3 })).toBe('nessuno dei 3 l’ha sentita');
  });
});
