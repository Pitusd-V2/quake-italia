/**
 * Figura dell'articolo sul terremoto del 1930: dove si sentì e con quale forza.
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per la scossa del 23 luglio 1930 ed epicentro del
 * catalogo CPTI15 (INGV, CC BY 4.0), preparati da scripts/build-irpinia1930-data.mjs; coste di Natural Earth.
 */
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import { dentroRiquadro, LegendaGradi, MappaGradi, TabelleGradi, type Etichetta, type EventoMappa } from './MappaGradi';
import { formatInt } from '../lib/format';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/irpinia1930.json';

type Evento = EventoMappa & { massimo: string; epicentro: { mw: number; luogo: number[] } };

const EVENTO = (dati.eventi as unknown as Evento[])[0]!;

/** Dove scrivere il nome di ogni luogo: gli altri paesi sono troppo vicini e compaiono solo nella tabella. */
const NOMI: Record<string, Etichetta> = {
  Napoli: { testo: 'Napoli', dx: -7, dy: 4, ancora: 'end' },
  Benevento: { testo: 'Benevento', dx: -4, dy: -7, ancora: 'end' },
  Salerno: { testo: 'Salerno', dx: 0, dy: 16, ancora: 'middle' },
  Potenza: { testo: 'Potenza', dx: 4, dy: 15, ancora: 'start' },
  Foggia: { testo: 'Foggia', dx: 0, dy: -8, ancora: 'middle' },
  Bari: { testo: 'Bari', dx: 0, dy: -8, ancora: 'middle' },
  Melfi: { testo: 'Melfi', dx: 9, dy: 2, ancora: 'start' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });

export function Irpinia1930Section() {
  const visibili = dentroRiquadro(EVENTO.punti, dati.riquadro).length;

  return (
    <Figure
      title="Il 23 luglio 1930, luogo per luogo"
      caption={
        <>
          <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti:{' '}
          {formatInt(EVENTO.osservazioni)} in tutto, di cui {formatInt(visibili)} in questa mappa.{' '}
          <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
          grande, effetti più forti. <strong>La croce</strong> è l’epicentro del catalogo CPTI15, stimato dai danni; la magnitudo del catalogo è Mw{' '}
          {italiano(EVENTO.epicentro.mw)}. La scossa arrivò poco dopo l’una di notte, ora italiana.
        </>
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <TabelleGradi classi={dati.classi} eventi={[EVENTO]} intestazioni={['23 lug 1930']} luoghi={dati.luoghi} />
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <MappaGradi
        evento={EVENTO}
        coste={dati.coste}
        riquadro={dati.riquadro}
        luoghi={dati.luoghi}
        etichette={NOMI}
        epicentro={EVENTO.epicentro.luogo}
        kmBarra={50}
        raggio={0.9}
        ariaLabel={`Mappa dell’Italia meridionale: ${visibili} luoghi con il loro grado d’intensità del 23 luglio 1930, fino al grado ${EVENTO.massimo} tra Irpinia e Vulture.`}
      />
      <LegendaGradi classi={dati.classi} epicentro />
    </Figure>
  );
}
