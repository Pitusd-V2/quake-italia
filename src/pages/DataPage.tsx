import { Link } from 'react-router';
import { Code, Download, Landmark, Quote, Scale } from 'lucide-react';
import { ExternalLink, PageHeader } from '../components/ui';
import { LEGAL } from '../legal/config';
import { findCard } from '../learn/catalog';
import { ANALYSES, citationOf, EXTRACTS, latestYear, OPEN_DATA, type Analysis, type Downloaded } from '../data/openData';
import files from '../data/openDataFiles.json';

/** Scritto da `npm run dati`: date di download, richieste e pesi dei file. */
interface Manifest {
  analisi: Record<string, { scaricato: Downloaded; file: { nome: string; byte: number; righe?: number }[] }>;
  estratti: Record<string, { scaricato: Downloaded; richiesta: string | null; byte?: number }>;
}
const MANIFEST = files as Manifest;

const longDate = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dateText = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));
const SOURCE_NAMES: Record<string, string> = { fdsn: 'catalogo INGV', horus: 'HORUS' };
function downloadedText(d: Downloaded): string | null {
  if (!d) return null;
  if (typeof d === 'string') return dateText(d);
  return Object.entries(d).map(([k, v]) => `${SOURCE_NAMES[k] ?? k} il ${dateText(v)}`).join(', ');
}
const sizeText = (byte: number) => `${Math.max(1, Math.round(byte / 1024)).toLocaleString('it-IT')} kB`;
const rowsText = (n: number) => `${n.toLocaleString('it-IT')} ${n === 1 ? 'riga' : 'righe'}`;
const scriptUrl = (s: string) => `${OPEN_DATA.repo}/blob/main/${s}`;

function ArticleLink({ slug }: { slug: string }) {
  const card = findCard(slug);
  return <Link to={`/capire/${slug}`}>{card?.titolo ?? slug}</Link>;
}

function AnalysisCard({ a }: { a: Analysis }) {
  const m = MANIFEST.analisi[a.id];
  const json = m.file.find((f) => f.nome === `${a.id}.json`);
  const csv = (name: string) => m.file.find((f) => f.nome === name);
  return (
    <article className="card stack data-card" id={a.id} tabIndex={-1} aria-labelledby={`dati-${a.id}`}>
      <h3 id={`dati-${a.id}`}>{a.titolo}</h3>
      <p>{a.contenuto}</p>
      <p className="small muted">
        Usati nell’articolo <ArticleLink slug={a.articolo} />. Dati scaricati: {downloadedText(m.scaricato)}.
      </p>

      <div className="data-card__sources stack-sm">
        <p className="strong">Fonti dei dati grezzi: da citare per prime</p>
        <ul>
          {a.fonti.map((f) => (
            <li key={f.nome}>
              <ExternalLink href={f.url}>{f.nome}</ExternalLink> <span className="small muted">— licenza {f.licenza}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="stack-sm">
        <p className="strong">Cosa abbiamo fatto noi</p>
        <ul className="advice">
          {a.elaborazione.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>

      <div className="stack-sm">
        <p className="strong">Limiti da conoscere</p>
        <ul className="advice">
          {a.limiti.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>

      <div className="stack-sm">
        <p className="strong">File da scaricare</p>
        <ul className="data-files">
          {a.tabelle.map((t) => {
            const f = csv(t.file);
            return (
              <li key={t.file}>
                <a href={`/dati/${t.file}`} download>
                  <Download aria-hidden="true" className="inline-icon" /> {t.titolo}
                </a>{' '}
                <span className="small muted">
                  CSV{f ? ` · ${sizeText(f.byte)}${f.righe ? ` · ${rowsText(f.righe)}` : ''}` : ''}
                </span>
              </li>
            );
          })}
          <li>
            <a href={`/dati/${a.id}.json`} download>
              <Download aria-hidden="true" className="inline-icon" /> Tutto in un file, con le richieste esatte alle fonti
            </a>{' '}
            <span className="small muted">JSON{json ? ` · ${sizeText(json.byte)}` : ''}</span>
          </li>
        </ul>
      </div>

      <details className="details data-card__columns">
        <summary>Cosa c’è in ogni colonna</summary>
        <div className="stack">
          {a.tabelle.map((t) => (
            <div key={t.file} className="stack-sm">
              <p className="strong">
                <code>{t.file}</code>
              </p>
              {t.nota && <p className="small">{t.nota}</p>}
              <dl className="data-columns">
                {t.colonne.map((c) => (
                  <div key={c.nome}>
                    <dt>
                      <code>{c.nome}</code>
                    </dt>
                    <dd>{c.descrizione}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </details>

      <p className="small">
        <ExternalLink href={scriptUrl(a.script)}>Lo script che scarica i dati e rifà i conti</ExternalLink> (
        <code>{a.script}</code>)
      </p>
    </article>
  );
}

/** La citazione del pacchetto, con il DOI cliccabile quando c'è. */
function Citation({ year }: { year: number }) {
  const text = citationOf(year, LEGAL.siteUrl);
  const doi = OPEN_DATA.doi;
  if (!doi || !text.endsWith(doi)) return <p className="data-citation">{text}</p>;
  return (
    <p className="data-citation">
      {text.slice(0, -doi.length)}
      <ExternalLink href={doi}>{doi}</ExternalLink>
    </p>
  );
}

/** «Dati aperti»: le elaborazioni nostre da scaricare e citare, e gli estratti con la fonte originale in primo piano. */
export function DataPage() {
  const year = latestYear(ANALYSES.map((a) => MANIFEST.analisi[a.id].scaricato));
  return (
    <div className="container stack-lg">
      <PageHeader
        title="Dati aperti"
        intro="I numeri dei grafici di «Capire», da scaricare e riusare. Vengono da enti pubblici, prima di tutto l’INGV: per i dati grezzi, cita loro."
      />

      <section className="card stack" aria-labelledby="dati-fonti">
        <h2 id="dati-fonti" className="icon-title">
          <Landmark aria-hidden="true" /> Prima di tutto: le fonti
        </h2>
        <p>
          Questi non sono dati nuovi. Le scosse le registra l’INGV, le zone sismiche le decidono le Regioni e le pubblica la
          Protezione Civile, gli abitanti e gli edifici li conta l’ISTAT. Noi abbiamo preso questi dati pubblici e li abbiamo
          contati, filtrati e messi insieme per gli articoli.
        </p>
        <p>
          Per questo la pagina ha due parti. Le <a href="#dati-nostri">nostre elaborazioni</a> sono le raccolte in cui c’è un
          lavoro nostro (per esempio togliere le repliche o unire due elenchi): si possono citare, insieme alle fonti. Gli{' '}
          <a href="#dati-estratti">estratti</a> sono dati presi quasi così come sono: per quelli conta solo la fonte originale.
        </p>
      </section>

      <section className="stack" aria-labelledby="dati-nostri">
        <h2 id="dati-nostri" tabIndex={-1}>
          Le nostre elaborazioni
        </h2>
        <p>
          {ANALYSES.length} raccolte, ognuna con le tabelle in formato CSV (si aprono con un foglio di calcolo), il file
          completo in JSON e lo script per rifare tutto da zero. La{' '}
          <a href="/dati/LEGGIMI.md" download>
            scheda completa (LEGGIMI.md)
          </a>{' '}
          le descrive tutte in un solo file.
        </p>
        {ANALYSES.map((a) => (
          <AnalysisCard key={a.id} a={a} />
        ))}
      </section>

      <section className="card stack" aria-labelledby="dati-citare">
        <h2 id="dati-citare" className="icon-title">
          <Quote aria-hidden="true" /> Come citarle
        </h2>
        <Citation year={year} />
        <p>
          Sempre insieme alle fonti originali della raccolta che usi, scritte su ogni scheda. Se usi solo i dati grezzi (per
          esempio l’elenco delle scosse), cita solo la fonte: il merito è suo.
        </p>
        {OPEN_DATA.doi && (
          <p>
            Le stesse raccolte sono archiviate su <ExternalLink href={OPEN_DATA.doi}>Zenodo</ExternalLink>, l’archivio aperto
            della ricerca del CERN: lì ogni versione resta com’era, anche quando qui aggiorniamo i file. Archiviate vuol dire
            conservate e citabili, non controllate da altri: per questo contano le fonti e gli script, che chiunque può
            verificare.
          </p>
        )}
      </section>

      <section className="stack" aria-labelledby="dati-estratti">
        <h2 id="dati-estratti" tabIndex={-1}>
          Estratti delle fonti
        </h2>
        <p>
          Questi dati sono presi dalle fonti quasi così come sono, al massimo con un calcolo da manuale. La cosa migliore è
          rifare la richiesta alla fonte, che ha anche i dati più aggiornati. La nostra copia è quella usata nei grafici: se la
          usi, cita la fonte, non Quake Italia.
        </p>
        <ul className="data-extracts">
          {EXTRACTS.map((e) => {
            const m = MANIFEST.estratti[e.id];
            const when = downloadedText(m.scaricato);
            return (
              <li key={e.id} id={e.id} tabIndex={-1} className="card stack-sm">
                <p className="strong">{e.titolo}</p>
                <p className="small">
                  Fonte: <ExternalLink href={e.fonte.url}>{e.fonte.nome}</ExternalLink> — licenza {e.fonte.licenza}.
                </p>
                {e.calcolo && <p className="small">{e.calcolo}</p>}
                <p className="small muted">
                  Usati nell’articolo <ArticleLink slug={e.articolo} />
                  {when ? `. Scaricati il ${when}` : ''}.
                </p>
                <p className="small data-extracts__links">
                  {m.richiesta && <ExternalLink href={m.richiesta}>La richiesta alla fonte</ExternalLink>}
                  {e.copia && m.byte !== undefined && (
                    <a href={`/dati/copie/${e.id}.json`} download>
                      <Download aria-hidden="true" className="inline-icon" /> La nostra copia (JSON, {sizeText(m.byte)})
                    </a>
                  )}
                  <ExternalLink href={scriptUrl(e.script)}>Lo script</ExternalLink>
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card stack" aria-labelledby="dati-licenza">
        <h2 id="dati-licenza" className="icon-title">
          <Scale aria-hidden="true" /> Licenza e limiti
        </h2>
        <ul className="advice">
          <li>
            Le nostre elaborazioni hanno licenza{' '}
            <ExternalLink href={OPEN_DATA.licenza.url}>{OPEN_DATA.licenza.nome}</ExternalLink>: puoi usarle anche per lavori
            tuoi, citando Quake Italia e le fonti originali. Quasi tutte le fonti hanno la stessa licenza; dove è diversa, è
            scritto sulla scheda.
          </li>
          <li>
            Dati meteo della raccolta sul «tempo da terremoto»: contengono dati modificati del Copernicus Climate Change Service.
            Né la Commissione europea né l’ECMWF sono responsabili dell’uso che se ne fa.
          </li>
          <li>
            Non sono dati ufficiali e non servono a prevedere niente: per sapere cosa succede e cosa fare valgono l’INGV, la
            Protezione Civile e il tuo Comune.
          </li>
          <li>
            I cataloghi delle fonti vengono rivisti nel tempo: rifacendo le richieste oggi, qualche numero può cambiare. Conta la
            data di download scritta su ogni scheda.
          </li>
        </ul>
        <p className="icon-title small">
          <Code aria-hidden="true" />
          <span>
            Hai trovato un errore? <ExternalLink href={`${OPEN_DATA.repo}/issues`}>Segnalalo su GitHub</ExternalLink> oppure
            scrivi a <a href={`mailto:${LEGAL.owner.email}`}>{LEGAL.owner.email}</a>.
          </span>
        </p>
      </section>
    </div>
  );
}
