/**
 * Figura dell'articolo su Ischia.
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per il 28 luglio 1883 e il 21 agosto 2017 (INGV,
 * CC BY 4.0), preparati da scripts/build-ischia-data.mjs; coste di Natural Earth.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { dentroRiquadro, LegendaGradi, MappaGradi, TabelleGradi, type Etichetta, type EventoMappa } from './MappaGradi';
import { formatInt } from '../lib/format';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/ischia.json';

type Anno = '1883' | '2017';
type Evento = EventoMappa & { massimo: string };

const EVENTI = dati.eventi as unknown as Evento[];
const GIORNI: Record<Anno, string> = { '1883': '28 luglio 1883', '2017': '21 agosto 2017' };
const SCALE: Record<Anno, string> = { '1883': 'Mercalli-Cancani-Sieberg (MCS)', '2017': 'macrosismica europea (EMS-98)' };

/** Dove scrivere il nome di ogni luogo. */
const NOMI: Record<string, Etichetta> = {
  'Casamicciola Terme': { testo: 'Casamicciola', dx: 4, dy: -9, ancora: 'start' },
  Fango: { testo: 'Fango', dx: -7, dy: 3, ancora: 'end' },
  'Lacco Ameno': { testo: 'Lacco Ameno', dx: -5, dy: -8, ancora: 'end' },
  Forio: { testo: 'Forio', dx: 7, dy: 4, ancora: 'start' },
  Ischia: { testo: 'Ischia', dx: -3, dy: -8, ancora: 'end' },
  "Barano d'Ischia": { testo: 'Barano', dx: 7, dy: 7, ancora: 'start' },
  Fontana: { testo: 'Fontana', dx: -6, dy: 8, ancora: 'end' },
  "Sant'Angelo": { testo: 'Sant’Angelo', dx: 0, dy: 15, ancora: 'middle' },
};

export function IschiaSection() {
  const [vista, setVista] = useState<Anno>('1883');
  const evento = EVENTI.find((e) => e.chiave === vista)!;
  const visibili = dentroRiquadro(evento.punti, dati.riquadro).length;

  return (
    <Figure
      title={`Ischia, ${GIORNI[vista]}: gli effetti paese per paese`}
      caption={
        <>
          <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti della scossa del{' '}
          {GIORNI[vista]} ({formatInt(evento.osservazioni)} in tutto; {formatInt(visibili)} stanno sull’isola di questa
          mappa). <strong>Il colore e la grandezza</strong> dicono il grado: più scuro e più grande, effetti più forti.
          Per questa scossa lo studio usa la scala {SCALE[vista]}. Le due scale non sono la stessa: confronta la forma del
          disegno, non il singolo grado. Il grado dice cosa successe in un luogo, non quanto era grande il terremoto.
        </>
      }
      source="DBMI15 v4.0 (Locati e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <TabelleGradi classi={dati.classi} eventi={EVENTI} intestazioni={['1883 (MCS)', '2017 (EMS-98)']} luoghi={dati.luoghi} />
          <p>
            Il totale comprende anche i luoghi fuori dall’isola (per il 1883, per esempio Procida, Napoli e Roma), che la
            mappa non mostra. Il contorno dell’isola è semplificato.
          </p>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Anno>
        legend="Quale terremoto"
        options={[
          { value: '1883', label: '1883' },
          { value: '2017', label: '2017' },
        ]}
        value={vista}
        onChange={setVista}
      />
      <MappaGradi
        evento={evento}
        coste={dati.coste}
        riquadro={dati.riquadro}
        luoghi={dati.luoghi}
        etichette={NOMI}
        kmBarra={2}
        raggio={1.5}
        ariaLabel={`Mappa di Ischia: ${visibili} luoghi con il loro grado d’intensità del ${GIORNI[vista]}, fino a ${evento.massimo}.`}
      />
      <LegendaGradi classi={dati.classi} epicentro={false} />
    </Figure>
  );
}
