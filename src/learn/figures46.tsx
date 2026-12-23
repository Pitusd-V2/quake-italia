/**
 * Figura dell'articolo sull'assicurazione contro i terremoti: uno schema nostro su chi è obbligato, chi no e da quando.
 * Non sono dati: è un riassunto delle norme, verificato il 23 dicembre 2026 sugli atti e sulle pagine ufficiali
 * collegati nella tabella. Se le norme cambiano, va aggiornato qui e nell'articolo.
 */
import { useState } from 'react';
import { ExternalLink, Segmented } from '../components/ui';
import { Figure } from './figures';

type Vista = 'chi' | 'quando';

const MIMIT = 'https://www.mimit.gov.it/it/mercato-e-consumatori/tutela-del-consumatore/assicurazioni/polizze-per-rischi-catastrofali';
const DL39 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2025-03-31;39';
const DL212 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2023-12-29;212~art2';
const CDM = 'https://www.governo.it/it/articolo/comunicato-stampa-del-consiglio-dei-ministri-n-203/33353';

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
];

const QUANDO: { chi: string; data: string; nota?: string }[] = [
  { chi: 'Grandi imprese', data: '31 marzo 2025', nota: 'Con 90 giorni in più prima degli effetti sui contributi pubblici.' },
  { chi: 'Medie imprese', data: '1º ottobre 2025' },
  { chi: 'Piccole e microimprese', data: '31 dicembre 2025' },
  { chi: 'Piccole e micro tra bar, ristoranti e strutture ricettive', data: '31 marzo 2026' },
  {
    chi: 'Pesca e acquacoltura',
    data: '31 dicembre 2026',
    nota: 'Il Governo ha approvato il 22 dicembre 2026 il rinvio al 31 dicembre 2027: vale con la pubblicazione in Gazzetta Ufficiale.',
  },
];

export function AssicurazioneSchemaSection() {
  const [vista, setVista] = useState<Vista>('chi');

  return (
    <Figure
      title={vista === 'chi' ? 'Chi deve assicurarsi, e chi no' : 'Le imprese: da quando vale l’obbligo'}
      caption={
        <>
          <strong>Schema nostro</strong>, fatto il 23 dicembre 2026. Le norme su questo cambiano spesso:{' '}
          <strong>vale il testo di legge in vigore</strong>. Non è un consiglio su quale polizza scegliere.
        </>
      }
      source="Ministero delle Imprese e del Made in Italy, «Polizze per rischi catastrofali»; Normattiva; Presidenza del Consiglio dei Ministri"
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
                <th scope="row">Rinvio per pesca e acquacoltura al 2027</th>
                <td>
                  <ExternalLink href={CDM}>Comunicato del Consiglio dei Ministri n. 203 del 22 dicembre 2026</ExternalLink>
                </td>
              </tr>
              <tr>
                <th scope="row">Superbonus nei comuni terremotati</th>
                <td>
                  <ExternalLink href={DL212}>Decreto-legge 212/2023, art. 2, comma 2</ExternalLink>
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
