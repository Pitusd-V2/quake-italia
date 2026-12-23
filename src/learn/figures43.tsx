/**
 * Figura dell'articolo «1783, la Calabria».
 * Dati: osservazioni del Database Macrosismico Italiano DBMI15 v4.0 per cinque scosse del 1783 ed epicentri del
 * catalogo CPTI15 (INGV, CC BY 4.0), preparati da scripts/build-calabria1783-data.mjs; coste di Natural Earth.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';
import { dentroRiquadro, LegendaGradi, MappaGradi, TabelleGradi, type Etichetta, type EventoMappa } from './MappaGradi';
import { formatInt } from '../lib/format';
import { DBMI_CITATION } from '../data/pageSources';
import dati from '../data/learn/calabria1783.json';

type Chiave = '5feb' | '6feb' | '7feb' | '1mar' | '28mar';
type Evento = EventoMappa & { massimo: string; epicentro: { mw: number; luogo: number[] } | null };

const EVENTI = dati.eventi as unknown as Evento[];
const BREVI: Record<Chiave, string> = { '5feb': '5 feb', '6feb': '6 feb', '7feb': '7 feb', '1mar': '1º mar', '28mar': '28 mar' };
const LUNGHE: Record<Chiave, string> = {
  '5feb': '5 febbraio 1783',
  '6feb': '6 febbraio 1783',
  '7feb': '7 febbraio 1783',
  '1mar': '1º marzo 1783',
  '28mar': '28 marzo 1783',
};

/** Dove scrivere il nome di ogni luogo. */
const NOMI: Record<string, Etichetta> = {
  'Reggio di Calabria': { testo: 'Reggio', dx: 5, dy: 14, ancora: 'start' },
  Messina: { testo: 'Messina', dx: -4, dy: -8, ancora: 'middle' },
  Scilla: { testo: 'Scilla', dx: -6, dy: -5, ancora: 'end' },
  'Oppido Mamertina': { testo: 'Oppido', dx: 7, dy: 12, ancora: 'start' },
  'Soriano Calabro': { testo: 'Soriano', dx: 7, dy: -4, ancora: 'start' },
  Borgia: { testo: 'Borgia', dx: 4, dy: 15, ancora: 'start' },
  Catanzaro: { testo: 'Catanzaro', dx: 0, dy: -9, ancora: 'middle' },
  'Vibo Valentia': { testo: 'Vibo', dx: -7, dy: -3, ancora: 'end' },
};

const italiano = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 2 });

export function Calabria1783Section() {
  const [vista, setVista] = useState<Chiave>('5feb');
  const evento = EVENTI.find((e) => e.chiave === vista)!;
  const visibili = dentroRiquadro(evento.punti, dati.riquadro).length;

  return (
    <Figure
      title={`Le scosse del 1783, una alla volta: ${LUNGHE[vista]}`}
      caption={
        <>
          <strong>Ogni cerchio</strong> è un luogo di cui il database DBMI15 registra gli effetti della scossa del{' '}
          {LUNGHE[vista]}: {formatInt(evento.osservazioni)} in tutto
          {visibili < evento.osservazioni ? `, di cui ${formatInt(visibili)} in questa mappa` : ''}.{' '}
          <strong>Il colore e la grandezza</strong> dicono il grado sulla scala Mercalli-Cancani-Sieberg: più scuro e più
          grande, effetti più forti.{' '}
          {evento.epicentro ? (
            <>
              <strong>La croce</strong> è l’epicentro del catalogo CPTI15, calcolato dai danni.
            </>
          ) : (
            'Per questa scossa i luoghi registrati sono pochi: non vuol dire che fu cosa da poco.'
          )}{' '}
          Le scosse furono ravvicinate: il grado di una può comprendere danni fatti dalle precedenti.
        </>
      }
      source="DBMI15 v4.0 (Locati e altri, 2022) e CPTI15 v4.0 (Rovida e altri, 2022), INGV, licenza CC BY 4.0; coste Natural Earth"
      sourceHref={dati.dbmiDoi}
      table={
        <>
          <TabelleGradi classi={dati.classi} eventi={EVENTI} intestazioni={EVENTI.map((e) => BREVI[e.chiave as Chiave])} luoghi={dati.luoghi} />
          <p>
            Magnitudo momento nel catalogo CPTI15:{' '}
            {EVENTI.filter((e) => e.epicentro)
              .map((e) => `${BREVI[e.chiave as Chiave]} ${italiano(e.epicentro!.mw)}`)
              .join(', ')}
            . «Vibo Valentia» è il nome di oggi: nel 1783 la città si chiamava Monteleone.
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
        kmBarra={25}
        ariaLabel={`Mappa della Calabria meridionale e di Messina: ${visibili} luoghi con il loro grado d’intensità del ${LUNGHE[vista]}, fino a ${evento.massimo}.`}
      />
      <LegendaGradi classi={dati.classi} epicentro={Boolean(evento.epicentro)} />
    </Figure>
  );
}
