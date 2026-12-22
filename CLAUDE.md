# Quake Italia — regole per Claude

Sito gratuito e open source sui terremoti in Italia, con i dati ufficiali dell'INGV spiegati a chi non li studia di
mestiere. Online in Beta su quakeitalia.it: **ogni push su `main` va online subito**.

**Regola n. 1: scientifico, ma capibile.** Non sostituiamo nessuno (l'INGV resta la fonte ufficiale) e non facciamo
disinformazione. Ogni numero ha una fonte. Si distingue il consenso dal dibattito.

**All'inizio di un lavoro nuovo** leggi [docs/stato-del-progetto.md](docs/stato-del-progetto.md) invece di esplorare il
codice. Lo stato di ogni articolo è in [docs/piano-editoriale.md](docs/piano-editoriale.md).

## Regole fisse

- **Commit e push li fa il titolare.** Mai eseguirli. Dai i comandi PowerShell pronti, con l'elenco esplicito dei file.
- **Prima un parere onesto, poi il lavoro.** Se qualcosa non convince, dillo subito. Per i cambi grandi, prima
  un'anteprima.
- **Chiedi prima di lanciare agenti o workflow.** Consumano molto del limite d'uso: lotti piccoli, niente doppioni.
- **Escluse:** le funzioni per mandare messaggi. Le notifiche push sono in sospeso (`docs/proposte/`): non riproporle.
- Rispondi in italiano, in parole semplici.

## Come nasce un articolo di «Capire» (obbligatorio)

Un articolo alla volta. Costa circa 0,6–0,9 milioni di token.

1. **Prima di partire, una proposta, e si aspetta il via.** Prendi numero, titolo e domanda dal piano editoriale.
   Proponi:
   - la figura con dati veri (quali dati, da dove, con che licenza);
   - i punti delicati;
   - cosa non ripetere degli altri articoli;
   - il modello per la ricerca.
2. **Se serve una figura, la prepari tu prima del workflow:**
   - lo script dei dati in `scripts/build-*.mjs`;
   - il componente in `src/learn/figures*.tsx`;
   - la voce in `src/data/openData.ts`;
   - `npm run dati`.
3. **Il workflow `articolo`** (`.claude/workflows/articolo.js`, solo sul computer del titolare, non è nella repo; gli args sono descritti in cima al file):
   - **ricerca**, con un dossier che riporta la frase esatta di ogni fonte;
   - **scrittura**, sempre con Opus;
   - **verifica delle fonti ed esperto**, sempre con Opus;
   - **prova del lettore**, con Sonnet.

   Il modello della ricerca dipende dal tema. Sonnet solo per storia, miti e basi senza consigli pratici. Opus per
   «Case e sicurezza», per tutto ciò che dice cosa fare, per gli articoli con dati o analisi nostre e per i temi
   delicati. **Non saltare fasi e non scrivere l'articolo al posto del workflow.**
4. **Dopo il workflow, i passi fissi:**
   - applica le correzioni delle due verifiche;
   - aggiungi i siti nuovi in `src/lib/sanitize.ts`;
   - aggiungi i collegamenti da e verso gli articoli esistenti;
   - aggiorna la riga del piano editoriale («Scritto: `slug` (data), da leggere»);
   - lancia `npm run crediti`, `npx vitest run`, `npm run build` e `npm run check:fonti`;
   - prova la pagina nel browser a 375 px di larghezza.
5. **La lettura del titolare si fa sul sito in locale, mai sul file .mdx.**
   - Metti l'articolo in `contenuti/articoli/`: resta fuori da git finché il titolare non fa il commit.
   - Apri `localhost:5173/capire/<slug>`.
   - Correggi quello che chiede.
   - **Nessun articolo va online senza la sua approvazione.**
6. Dopo l'approvazione: i comandi git, poi aggiorna il piano editoriale e il documento sullo stato del progetto.

Livello e stile: [contenuti/COME-SCRIVERE.md](contenuti/COME-SCRIVERE.md), cioè rigore da studio scientifico per
lettori curiosi, mai banalizzare, e le due prove del lettore e dell'esperto. Gli articoli dicono che sono scritti
insieme a un'IA e approvati da una persona; non chiamarli «certificati» né «rivisti da esperti».

## Da sapere prima di toccare il codice

- **Servizi esterni** in `security/headers.ts` (CSP): un test obbliga a descrivere ogni servizio nella Privacy
  (`src/legal/`).
- **Dati aperti:** se i file cambiano e la versione resta la stessa, un test blocca la build. Prima si pubblica una
  nuova versione su Zenodo (`docs/zenodo.md`), poi si lancia `npm run dati:pubblicato`.
- **Crediti nel README:** sono generati da `npm run crediti` e non si toccano a mano. Le fonti delle pagine stanno in
  `src/data/pageSources.ts`.
- **Le stime di intensità** sono stime con un margine di circa un grado: il sito lo dichiara ovunque le usa.
- **La privacy** è parte del progetto: nessun account, nessun cookie, niente statistiche. Verso l'esterno escono solo
  coordinate arrotondate.
