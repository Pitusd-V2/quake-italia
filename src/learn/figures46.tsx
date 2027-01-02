/**
 * Figura dell'articolo sull'assicurazione contro i terremoti: uno schema nostro su chi è obbligato, chi no e da quando.
 * Non sono dati: è un riassunto delle norme, verificato il 23 dicembre 2026 (e aggiornato il 2 gennaio 2027) sugli atti e sulle pagine ufficiali
 * collegati nella tabella. Se le norme cambiano, va aggiornato qui e nell'articolo.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'chi' | 'quando';

const MIMIT = 'https://www.mimit.gov.it/it/mercato-e-consumatori/tutela-del-consumatore/assicurazioni/polizze-per-rischi-catastrofali';
const DL39 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2025-03-31;39';
const DL212 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2023-12-29;212~art2';
const DL244 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2026-12-31;244~art14';
const LB2027 = 'https://www.gazzettaufficiale.it/eli/id/2026/12/30/26G00262/sg';

const CHI: { esito: string; nome: string; testo: string }[] = [
  {
    esito: 'Obbligo',
    nome: 'Imprese iscritte al Registro delle imprese',
    testo:
      'Con sede in Italia, o con una sede stabile qui. Devono assicurare terreni, fabbricati, impianti, macchinari e attrezzature usati per l’attività, anche se in affitto e non già assicurati da altri.',
  },
  {
    esito: 'Escluse',
    nome: 'Imprese agricole',
    testo: 'La legge le lascia fuori da questo obbligo.',
  },
  {
    esito: 'Nessun obbligo generale',
    nome: 'Famiglie, per la casa in cui abitano',
    testo:
      'Oggi nessuna legge obbliga in generale ad assicurare la casa. Se in casa c’è anche un’impresa, l’obbligo riguarda la parte usata per l’impresa.',
  },
  {
    esito: 'Eccezione',
    nome: 'Superbonus 110% nei comuni colpiti da terremoti',
    testo:
      'Chi ha avuto il 110% riservato alle zone terremotate, per lavori iniziati dopo il 30 dicembre 2023, deve assicurare quegli immobili entro un anno dalla fine dei lavori.',
  },
  {
    esito: 'Eccezione',
    nome: 'Vecchie domande di condono in zona sismica 1 o 2',
    testo:
      'Chi usa la nuova procedura del 2027 per chiudere una domanda di condono del 1985, 1994 o 2003, per un edificio in zona sismica 1 o 2, deve assicurarlo contro il terremoto, all’inizio per almeno un anno.',
  },
];

const QUANDO: { chi: string; data: string; nota?: string }[] = [
  { chi: 'Grandi imprese', data: '31 marzo 2025', nota: 'Con 90 giorni in più prima degli effetti sui contributi pubblici.' },
  { chi: 'Medie imprese', data: '1º ottobre 2025' },
  { chi: 'Piccole e microimprese', data: '31 dicembre 2025' },
  { chi: 'Piccole e micro tra bar, ristoranti e strutture ricettive', data: '31 marzo 2026' },
  {
    chi: 'Pesca e acquacoltura',
    data: '31 dicembre 2027',
    nota: 'Rinviata dal 31 dicembre 2026 con il decreto-legge 244/2026, che il Parlamento deve convertire in legge.',
  },
];

export function AssicurazioneSchemaSection() {
  const [vista, setVista] = useState<Vista>('chi');

  return (
    <Figure
      title={vista === 'chi' ? 'Chi deve assicurarsi, e chi no' : 'Le imprese: da quando vale l’obbligo'}
      caption={
        <>
          <strong>Schema nostro</strong>, aggiornato il 2 gennaio 2027. Le norme su questo cambiano spesso:{' '}
          <strong>vale il testo di legge in vigore</strong>. Non è un consiglio su quale polizza scegliere.
        </>
      }
      source="Ministero delle Imprese e del Made in Italy, «Polizze per rischi catastrofali»; Normattiva"
      sourceHref={MIMIT}
      table={
        <>
          <table>
            <caption>Da dove viene ogni riga</caption>
            <thead>
              <tr>
                <th scope="col">Cosa</th>
                <th scope="col">Atto</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Obbligo delle imprese, beni, esclusioni</th>
                <td>
                  <ExternalLink href={MIMIT}>Legge 213/2023, art. 1, commi 101 e seguenti (pagina del Ministero)</ExternalLink>
                </td>
              </tr>
              <tr>
                <th scope="row">Scadenze per grandi, medie, piccole imprese</th>
                <td>
                  <ExternalLink href={DL39}>Decreto-legge 39/2025, art. 1</ExternalLink>
                </td>
              </tr>
              <tr>
                <th scope="row">Bar, ristoranti, strutture ricettive; pesca</th>
                <td>
                  <ExternalLink href={MIMIT}>Decreto-legge 200/2025 e decreto-legge 25/2026</ExternalLink>
                </td>
              </tr>
              <tr>
                <th scope="row">Rinvio per pesca e acquacoltura a fine 2027</th>
                <td>
                  <ExternalLink href={DL244}>Decreto-legge 244/2026, art. 14, comma 2</ExternalLink>
                </td>
              </tr>
              <tr>
                <th scope="row">Superbonus nei comuni terremotati</th>
                <td>
                  <ExternalLink href={DL212}>Decreto-legge 212/2023, art. 2, comma 2</ExternalLink>
                </td>
              </tr>
              <tr>
                <th scope="row">Condono in zona sismica 1 o 2</th>
                <td>
                  <ExternalLink href={LB2027}>Legge 242/2026 (bilancio 2027), comma 779</ExternalLink>
                </td>
              </tr>
            </tbody>
          </table>
        </>
      }
    >
      <Segmented<Vista>
        legend="Cosa vuoi vedere"
        options={[
          { value: 'chi', label: 'Chi sì, chi no' },
          { value: 'quando', label: 'Da quando' },
        ]}
        value={vista}
        onChange={setVista}
      />
      {vista === 'chi' ? (
        <ul className="stack-sm">
          {CHI.map((r) => (
            <li key={r.nome}>
              <span className="strong">
                {r.esito}: {r.nome}.
              </span>{' '}
              {r.testo}
            </li>
          ))}
        </ul>
      ) : (
        <ol className="stack-sm">
          {QUANDO.map((r) => (
            <li key={r.chi}>
              <span className="strong">
                {r.data} — {r.chi}.
              </span>
              {r.nota ? ` ${r.nota}` : ''}
            </li>
          ))}
        </ol>
      )}
    </Figure>
  );
}
