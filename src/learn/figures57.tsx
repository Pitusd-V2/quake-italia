/**
 * Figura dell'articolo sul terremoto del 1456: dove si sentì e con quale forza.
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per la scossa del 5 dicembre 1456 ed epicentro del
 * catalogo CPTI15 (INGV, CC BY 4.0), preparati da scripts/build-italia1456-data.mjs; coste di Natural Earth.
 */
import { ExternalLink } from '../components/ui';
import { Figure } from './figures';
import { dentroRiquadro, LegendaGradi, MappaGradi, TabelleGradi, type Etichetta, type EventoMappa } from './MappaGradi';
import { formatInt } from '../lib/format';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/italia1456.json';

type Evento = EventoMappa & { massimo: string; epicentro: { mw: number; luogo: number[] } };

const EVENTO = (dati.eventi as unknown as Evento[])[0]!;

/** Dove scrivere il nome di ogni luogo. Brindisi è fuori dalla mappa: compare solo nella tabella. */
const NOMI: Record<string, Etichetta> = {
  Napoli: { testo: 'Napoli', dx: -7, dy: 4, ancora: 'end' },
  Benevento: { testo: 'Benevento', dx: -6, dy: 4, ancora: 'end' },
  Isernia: { testo: 'Isernia', dx: -7, dy: -2, ancora: 'end' },
  Sulmona: { testo: 'Sulmona', dx: 0, dy: -8, ancora: 'middle' },
  "L'Aquila": { testo: 'L’Aquila', dx: 4, dy: -8, ancora: 'middle' },
  Foggia: { testo: 'Foggia', dx: 6, dy: -4, ancora: 'start' },
  'Canosa di Puglia': { testo: 'Canosa', dx: 4, dy: 15, ancora: 'start' },
  Salerno: { testo: 'Salerno', dx: 0, dy: 16, ancora: 'middle' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });

export function Italia1456Section() {
  const visibili = dentroRiquadro(EVENTO.punti, dati.riquadro).length;

  return (
    <Figure
      title="Il 5 dicembre 1456, luogo per luogo"
      caption={
        <>
          <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti:{' '}
          {formatInt(EVENTO.osservazioni)} in tutto, di cui {formatInt(visibili)} in questa mappa.{' '}
          <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
          grande, effetti più forti. <strong>La croce</strong> è l’epicentro del catalogo CPTI15 (Mw{' '}
          {italiano(EVENTO.epicentro.mw)}), stimato dai danni. Il 30 dicembre ci fu un’altra forte scossa, e forse già il 5
          furono più d’una: un grado può comprendere anche i danni delle altre.
        </>
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <TabelleGradi classi={dati.classi} eventi={[EVENTO]} intestazioni={['5 dic 1456']} luoghi={dati.luoghi} />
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
        ariaLabel={`Mappa dell’Italia centro-meridionale: ${visibili} luoghi con il loro grado d’intensità del 5 dicembre 1456, fino a ${EVENTO.massimo}, dall’Abruzzo alla Puglia e alla Campania.`}
      />
      <LegendaGradi classi={dati.classi} epicentro />
    </Figure>
  );
}
