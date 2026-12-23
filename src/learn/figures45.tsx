/**
 * Figura dell'articolo «1997, Umbria e Marche».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per cinque scosse di settembre e ottobre 1997 ed
 * epicentri del catalogo CPTI15 (INGV, CC BY 4.0), preparati da scripts/build-umbriamarche1997-data.mjs.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { dentroRiquadro, LegendaGradi, MappaGradi, TabelleGradi, type Etichetta, type EventoMappa } from './MappaGradi';
import { formatInt } from '../lib/format';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/umbriamarche1997.json';

type Chiave = '26set-notte' | '26set-mattina' | '3ott' | '7ott' | '14ott';
type Evento = EventoMappa & { massimo: string; epicentro: { mw: number; luogo: number[] } | null };

const EVENTI = dati.eventi as unknown as Evento[];
/** Ore italiane: a settembre e ottobre 1997 era in vigore l'ora legale (UTC+2). */
const BREVI: Record<Chiave, string> = {
  '26set-notte': '26 set, 2.33',
  '26set-mattina': '26 set, 11.40',
  '3ott': '3 ott',
  '7ott': '7 ott',
  '14ott': '14 ott',
};
const LUNGHE: Record<Chiave, string> = {
  '26set-notte': '26 settembre alle 2.33',
  '26set-mattina': '26 settembre alle 11.40',
  '3ott': '3 ottobre',
  '7ott': '7 ottobre',
  '14ott': '14 ottobre',
};

/** Dove scrivere il nome di ogni luogo. */
const NOMI: Record<string, Etichetta> = {
  Assisi: { testo: 'Assisi', dx: -6, dy: -5, ancora: 'end' },
  Foligno: { testo: 'Foligno', dx: -7, dy: 8, ancora: 'end' },
  'Nocera Umbra': { testo: 'Nocera', dx: -7, dy: -4, ancora: 'end' },
  Colfiorito: { testo: 'Colfiorito', dx: 7, dy: 12, ancora: 'start' },
  Sellano: { testo: 'Sellano', dx: -7, dy: 10, ancora: 'end' },
  'Serravalle di Chienti': { testo: 'Serravalle', dx: 7, dy: -5, ancora: 'start' },
  Camerino: { testo: 'Camerino', dx: 0, dy: -9, ancora: 'middle' },
  Fabriano: { testo: 'Fabriano', dx: 7, dy: 8, ancora: 'start' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 2 });

export function UmbriaMarche1997Section() {
  const [vista, setVista] = useState<Chiave>('26set-notte');
  const evento = EVENTI.find((e) => e.chiave === vista)!;
  const visibili = dentroRiquadro(evento.punti, dati.riquadro).length;

  return (
    <Figure
      title={`Cinque scosse, una alla volta: ${LUNGHE[vista]}`}
      caption={
        <>
          <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti della scossa del{' '}
          {LUNGHE[vista]} 1997: {formatInt(evento.osservazioni)} in tutto, di cui {formatInt(visibili)} in questa mappa.{' '}
          <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
          grande, effetti più forti. {evento.epicentro ? <><strong>La croce</strong> è l’epicentro del catalogo CPTI15. </> : ''}
          Le scosse furono ravvicinate: il grado di una può comprendere danni fatti dalle precedenti.
        </>
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <TabelleGradi classi={dati.classi} eventi={EVENTI} intestazioni={EVENTI.map((e) => BREVI[e.chiave as Chiave])} luoghi={dati.luoghi} />
          <p>
            Ore italiane (nel database sono in tempo universale: la scossa del «7 ottobre» è registrata alle 23.24 del 6).
            Magnitudo momento nel catalogo CPTI15:{' '}
            {EVENTI.filter((e) => e.epicentro)
              .map((e) => `${BREVI[e.chiave as Chiave]}: ${italiano(e.epicentro!.mw)}`)
              .join('; ')}
            .
          </p>
          <p>
            Dati scaricati il {dati.scaricato}: <ExternalLink href={dati.dbmiDoi}>DBMI15</ExternalLink>. Citazione:{' '}
            {DBMI_CITATION}
          </p>
        </>
      }
    >
      <Segmented<Chiave>
        legend="Quale scossa"
        options={EVENTI.map((e) => ({ value: e.chiave as Chiave, label: BREVI[e.chiave as Chiave] }))}
        value={vista}
        onChange={setVista}
      />
      <MappaGradi
        evento={evento}
        coste={dati.coste}
        riquadro={dati.riquadro}
        luoghi={dati.luoghi}
        etichette={NOMI}
        epicentro={evento.epicentro?.luogo}
        kmBarra={20}
        raggio={0.85}
        ariaLabel={`Mappa tra Umbria e Marche: ${visibili} luoghi con il loro grado d’intensità del ${LUNGHE[vista]} 1997, fino a ${evento.massimo}.`}
      />
      <LegendaGradi classi={dati.classi} epicentro={Boolean(evento.epicentro)} />
    </Figure>
  );
}
