# Stato del progetto — 2 gennaio 2027

Una fotografia di Quake Italia, da leggere prima di riprendere il lavoro. Va aggiornata a ogni tappa importante:
un nuovo lotto di articoli, una nuova versione dei dati aperti, una decisione che cambia il modo di lavorare.
I dettagli restano dove sono già: la storia delle modifiche in `git log`, lo stato degli articoli nel
[piano editoriale](piano-editoriale.md), la descrizione completa del sito nel [README](../README.md).

## In breve

Quake Italia è un sito gratuito e a codice aperto che mostra i terremoti in Italia con i dati ufficiali dell'INGV e li
spiega a chi non li studia di mestiere. Non è un sito ufficiale, non prevede i terremoti e non è un sistema di allerta.
Regola n. 1: **scientifico, ma capibile**. Ogni numero ha la sua fonte.

## I numeri al 2 gennaio 2027

| Cosa | Stato |
|---|---|
| Sito | Online in **Beta** dal 22 novembre 2026 su quakeitalia.it. Ogni push su `main` va online subito. |
| Articoli di «Capire» | **79**, tutti al livello «a strati», tutti letti e approvati. Le riscritture dei vecchi articoli sono finite il 5 dicembre. |
| Base dei primi 50 (★) | **Completa: 50 scritti.** |
| Temi del piano editoriale | 83 in 8 percorsi: 79 scritti, 3 confluiti in un altro, 1 rimandato (n. 60). |
| Test | **323** in 36 file, tutti verdi (2 gennaio 2027). |
| Dati aperti | 8 raccolte e 62 estratti su `/dati` (gli estratti nuovi stanno in `copie/` e non cambiano i file su Zenodo). Su Zenodo la **versione 1.1** (8 dicembre 2026): DOI di tutte le versioni [10.5281/zenodo.24632929](https://doi.org/10.5281/zenodo.24632929). |
| Storia | 80 commit al 12 dicembre 2026, dal primo del 21 ottobre 2026. |

### Gli articoli scritti e da scrivere, percorso per percorso

| Percorso | ★ scritti | ★ da scrivere | Quelli più scoperti |
|---|---|---|---|
| Le basi | 14 | 0 | Completo per la base |
| L'Italia che trema | 6 | 0 | Completo per la base |
| Terremoti nella storia | 12 | 0 | Completo per la base |
| Vulcani d'Italia | 4 | 0 | Completo per la base |
| Case e sicurezza | 6 | 0 | Completo per la base |
| La scienza di oggi | 2 | 0 | Completo per la base |
| Miti e verità | 4 | 0 | Completo per la base |
| Vivere un terremoto | 3 | 0 | Completo per la base |

## Cosa è stato fatto da ultimo (dicembre 2026 – gennaio 2027)

- **«La classe di rischio della casa e il Sismabonus»** (approvato il 2 gennaio 2027), n. 58 (Case e sicurezza, ordine 2,5), l’ultimo della base: un workflow con ricerca Opus, ~0,8 milioni di token. Regola chiesta dal titolare: **si riporta, non si giudica** (solo atti ed enti ufficiali). La figura (`src/learn/figures66.tsx`) ricopia le tabelle PAM e IS-V del DM 58/2017, senza calcolatore e senza file di dati. Circa 2.170 parole. **Da ricontrollare:** le percentuali valgono per le spese 2027; manca un atto espresso sul rapporto tra le Linee guida 2017 e le nuove regole, e una guida aggiornata dell’Agenzia.
- **«Previsione operativa: probabilità che cambiano ogni giorno»** (approvato il 28 dicembre), n. 17 (Le basi, ordine 17), un workflow con ricerca Opus. La figura (`src/learn/figures65.tsx`) ha le probabilità settimanali del 2016, trascritte dalla relazione INGV (licenza CC BY-ND: niente copia tra i dati aperti). Circa 2.540 parole. **Da ricontrollare quando si può:** se le probabilità italiane siano diventate pubbliche (il testo si ferma ad agosto 2024). Aggiornati «Si possono prevedere?» (le stime vanno alla Protezione Civile e alle Regioni) e «Repliche e sequenze» (l’USGS usa anche modelli più recenti). Il test sulla ricerca di «previsioni» guarda ora i primi cinque risultati.
- **«La placca che sprofonda», «Muratura, cemento armato, edifici storici» e «Radon, animali, luci»** (approvati il 26 dicembre), n. 20, 57 e 70, scritti con tre workflow in parallelo (ricerca Opus): eccezione chiesta dal titolare. Placca (Italia, ordine 3): sezione in profondità dallo Ionio al Tirreno col catalogo INGV (`scripts/build-profondi-data.mjs`, `src/learn/figures62.tsx`, dato aperto «profondi»). Muratura (sicurezza, ordine 1.5): censimento Istat 2011 per materiale ed epoca (`build-case-data.mjs`, `figures64.tsx`, dato «case»); la vista per epoca ripete il grafico di «La casa antisismica». Precursori (miti, ordine 6): quante volte si indovina a caso (`build-indovinare-data.mjs`, `figures63.tsx`, dato «indovinare»). I tre superano le 2.100 parole. Da decidere: in «È vero?» la voce sugli animali è più sicura di quanto dica la commissione ICEF.
- **«1930, il terremoto dell’Irpinia e del Vulture», «La fibra ottica che ascolta i terremoti» e «Il processo “Grandi Rischi”»** (approvati il 26 dicembre), n. 36, 67 e 82, scritti con tre workflow in parallelo (ricerca Opus): eccezione chiesta dal titolare. 1930 (storia, ordine 5,5): intensità DBMI15 (`scripts/build-irpinia1930-data.mjs`, `src/learn/figures59.tsx`, dato aperto «irpinia1930»). Fibra: cavo steso apposta sull’Etna nel 2018, dati GEOFON CC BY 4.0 (`build-fibra-data.mjs`, lettore `scripts/lib/miniseed.mjs`, `figures60.tsx`, dato «fibra»). Processo (storia, ordine 13,5): **tema delicato, da toccare con grande cautela**: nessun nome di imputati o vittime, ogni fatto con la sua sentenza (`build-sequenza2009-data.mjs`, `figures61.tsx`, dato «sequenza2009»); è più lungo del solito (circa 2.580 parole). Corretto di conseguenza il racconto del processo in «Si possono prevedere?».
- **«Lo Stretto di Messina», «1456» e «HAARP»** (approvati il 25 dicembre), n. 23, 29 e 77, scritti con tre workflow in parallelo (ricerca Opus): eccezione chiesta dal titolare. Stretto (Italia, ordine 6): GPS di Serpelloni, faglie del DISS e terremoti CPTI15 (`scripts/build-stretto-data.mjs`, `src/learn/figures56.tsx`, dato aperto «stretto»); la differenza di 1,9 mm/anno tra le sponde **non è** l’allargamento dello Stretto. 1456 (storia, ordine 2.5): intensità DBMI15 (`build-italia1456-data.mjs`, `figures57.tsx`, dato «italia1456»). HAARP (miti, ordine 5): paragone tra energie (`build-haarp-data.mjs`, `figures58.tsx`, dato «haarp»). Toccati anche articoli online: in «1693» la frase sui danni verso la costa ora è attribuita.
- **«2002, le onde di Stromboli»** (approvato il 24 dicembre), n. 52, percorso vulcani, ordine 8: workflow con ricerca Opus, ~0,85 milioni di token. Figura `figures55.tsx` da `scripts/build-stromboli-data.mjs` (database INGV degli effetti dei maremoti, ITED, CC BY 4.0; costa e località da OpenStreetMap), dato aperto «stromboli». La verifica ha trovato che a Stromboli le sirene danno **due allarmi diversi** (maremoto ed esplosione), con regole diverse: se si ritocca l’articolo, tenerli distinti. La frase su IT-alert è stata ricontrollata il 2 gennaio 2027 (nessun nuovo atto).
- **«Friuli e Alpi orientali», «2022, le Marche», «Il Marsili» e «Le scosse nascoste» sull’intelligenza artificiale** (approvati il 24 dicembre), n. 21, 46, 53 e 66, scritti con quattro workflow in parallelo (ricerca Opus): eccezione chiesta dal titolare. Friuli (Italia, ordine 4): velocità GPS di Serpelloni e faglie del DISS (`scripts/build-nordest-data.mjs`, `src/learn/figures54.tsx`, dato aperto «nordest»). Marche (storia, ordine 16): questionari HSIT e scosse (`build-marche2022-data.mjs`, `figures52.tsx`, dato in `src/data/learn/`, senza copia). Marsili (vulcani, ordine 7): profilo del fondale EMODnet (`build-marsili-data.mjs`, `figures53.tsx`, dato aperto «marsili»). IA (scienza, ordine 4): catalogo INGV contro catalogo di Tan e altri (`build-intelligenza-data.mjs`, che vuole il CSV di 106 MB da Zenodo come argomento; `figures51.tsx`, dato aperto «intelligenza»); il titolare ha chiesto molta cautela quando si accosta l’IA alla scienza. Con loro: collegamenti negli articoli vecchi, due precisazioni (il Marsili lungo circa 70 km per l’INGV; il 1976 il più forte delle Alpi orientali «dal 1600») e due link dell’INGV non più attivi portati alla copia archiviata.
- **«La Luna e le maree», «Le trincee che leggono i terremoti del passato» e «I Colli Albani»** (approvati il 24 dicembre), n. 74, 69 e 54, scritti con tre workflow in parallelo (ricerca Opus): eccezione chiesta dal titolare. Luna (miti, ordine 1,5): conto nostro sul catalogo HORUS (`scripts/build-luna-data.mjs`, `src/learn/figures48.tsx`, dato aperto «luna»): con le repliche la Luna nuova spicca per la sequenza di Norcia, senza repliche nessuna fase esce. Trincee (scienza, ordine 3): `scripts/build-trincee-data.mjs` (date trascritte a mano da Galli e altri, senza file aperto), `figures50.tsx`; la figura segue un solo gruppo, e il testo riporta la ricostruzione diversa di Cinti e altri (2019). Colli Albani (vulcani, ordine 6): scosse INGV fino al 30 novembre 2026 e paesi da OpenStreetMap (`scripts/build-collialbani-data.mjs`, `figures49.tsx`, dato aperto «collialbani»). Con loro: la definizione di «vulcano quiescente» ora ha anche il secondo criterio della Protezione Civile nei quattro articoli che la usano, e due frasi sulle maree sono precisate.
- **«Come parlare di terremoti ai bambini»** (approvato il 24 dicembre), n. 80 (percorso «Vivere un terremoto», ordine 4), un solo workflow con ricerca Opus. La figura (`src/learn/figures47.tsx`) ha due viste dallo studio di Forresi e altri (2020) su 682 ragazzi del Modenese; i numeri stanno nel componente, trascritti dal manoscritto accettato, senza file di dati. Lutti e feriti dello studio sono lasciati fuori perché tabella e testo non coincidono. Il primo lancio (23 dicembre) era stato bloccato dalla modalità automatica; il 24 è partito. Non è stata trovata una guida ufficiale italiana per i genitori, e l’articolo lo dice. In «Paura, ansia e sonno» ora c’è il collegamento.
- **«1783, la Calabria», «Ischia», «1997, Umbria e Marche» e «L’assicurazione contro i terremoti»** (approvati il 23 dicembre), n. 31, 51 (con 33 e 45), 40 e 64, scritti con quattro workflow in parallelo in una sessione a parte: ancora un’eccezione chiesta dal titolare. Figure: `figures43.tsx`–`figures46.tsx` e la mappa dei gradi comune `src/learn/MappaGradi.tsx`; dati da `scripts/build-calabria1783-data.mjs`, `build-ischia-data.mjs`, `build-umbriamarche1997-data.mjs` (libreria `scripts/lib/dbmi-mappa.mjs`, vogliono il `.ods` del DBMI15 e la costa di Natural Earth). Lo schema dell’assicurazione ha le norme scritte nel componente. Il percorso di storia va ora da 1 a 15. **Da ricontrollare dopo il 30 dicembre:** Gazzetta Ufficiale (rinvio per pesca e acquacoltura) e legge di bilancio 2027 (comma 779, case con condono in zona 1 e 2): testo e figura dicono «al 23 dicembre». Tre frasi di articoli già online sono corrette (voci in `corrections.ts`). `check-sources.mjs` ora riconosce anche i DOI di registri diversi da Crossref e DataCite.
- **«1915, Avezzano» e «Il piano di protezione civile del tuo Comune»** (approvati il 23 dicembre), n. 35 e n. 63, i primi dopo la base, scritti insieme con due workflow in parallelo. Avezzano (storia, ordine 6: gli articoli dal Belice al Centro Italia sono scalati di un numero): figura (`scripts/build-avezzano1915-data.mjs`, `src/learn/figures41.tsx`, dato aperto «avezzano1915»); lo script vuole il file `.ods` del DBMI15 e la costa di Natural Earth. Piano del Comune (sicurezza, ordine 6): figura (`scripts/build-piani-data.mjs`, `src/learn/figures42.tsx`, dato aperto «piani»). Da ricordare: per i Comuni con un piano si usa la pagina **italiana** della Protezione Civile (settembre 2024); quella inglese è ferma al 2022. Con gli articoli è stata corretta una frase di «Il mio comune» (voce in `corrections.ts`).
- **«Satelliti e GPS», «Terremoti causati dall’uomo», «Paura, ansia e sonno» e «Anziani e persone con disabilità»** (approvati il 23 dicembre), n. 65, 68, 79 e 81, scritti insieme con quattro workflow in parallelo: ancora un’eccezione chiesta dal titolare, la regola resta un articolo alla volta. Satelliti (scienza, ordine 1): figura (`scripts/build-satelliti-data.mjs`, `src/learn/figures37.tsx`, immagine radar in `src/assets/`) con le frecce GPS del 24 agosto 2016 e l’interferogramma Sentinel-1. Uomo (scienza, ordine 2): figura (`scripts/build-indotti-data.mjs`, `figures38.tsx`) con i terremoti dell’Oklahoma e tre modi di disturbare una faglia. Sonno (persone, ordine 2): figura (`scripts/build-sonno-data.mjs`, `figures39.tsx`) dallo studio di Tempesta. Anziani (persone, ordine 3): figura (`scripts/build-anziani-data.mjs`, `figures40.tsx`) dallo studio di Alexander e Magni, con le indicazioni per prepararsi e per aiutare. Con loro è stata corretta una frase di «Il mal da terremoto» su un odds ratio letto come «probabilità tripla» (voce in `corrections.ts`).
- **«2016–2017, Centro Italia», «Il Vesuvio: il piano di emergenza» e «L’Etna: i terremoti dei fianchi»** (approvati il 23 dicembre), n. 44, 49 e 50 della base, scritti insieme con tre workflow in parallelo: un’altra eccezione chiesta dal titolare, la regola resta un articolo alla volta. Centro Italia (storia, ordine 12): perché le scosse forti furono tante e come si sommarono i danni; figura (`scripts/build-centroitalia2016-data.mjs`, `src/learn/figures34.tsx`, dato aperto «centroitalia2016») con i gradi di quattro date e le scosse in tre tempi. Vesuvio (vulcani, ordine 3): zona rossa, livelli di allerta, gemellaggi; figura (`scripts/build-vesuvio-data.mjs`, `src/learn/figures35.tsx`, dato aperto «vesuvio»). Etna (vulcani, ordine 4): faglie corte e superficiali, il creep, i tempi medi, il dopo 2018; figura (`scripts/build-etna-data.mjs`, `src/learn/figures36.tsx`, dato aperto «etna»). Da ricordare: due documenti della Protezione Civile danno tempi d’allarme diversi per il Vesuvio, e l’articolo lo dice.
- **«2009, L’Aquila» e «2012, l’Emilia»** (approvati il 23 dicembre), n. 42 e n. 43 della base (percorso storia, ordine 10 e 11), scritti insieme con due workflow in parallelo: fu un’eccezione chiesta dal titolare, la regola resta un articolo alla volta. L’Aquila: la faglia di Paganica, gli indizi per riconoscerla, i tre motivi dei danni diversi; figura (`scripts/build-aquila2009-data.mjs`, `src/learn/figures32.tsx`, dato aperto «aquila2009») con la mappa e il calendario di 3.277 scosse. Emilia: perché crollarono i capannoni, la seconda scossa, la legge del 2012; figura (`scripts/build-emilia2012-data.mjs`, `src/learn/figures33.tsx`, dato aperto «emilia2012») con le scosse di magnitudo 4 o più e uno schema nostro del capannone.
- **«2002, Molise: la scuola di San Giuliano»** (approvato il 22 dicembre), n. 41 della base (percorso storia, ordine 9): perché San Giuliano ebbe effetti più forti dei paesi vicini, il terreno, la scuola sopraelevata, il processo e le verifiche delle scuole. La figura (`scripts/build-molise2002-data.mjs`, `src/learn/figures31.tsx`, dato aperto «molise2002» in `copie/`) ha due viste: i 51 luoghi del DBMI15 e uno schema del terreno sotto il paese. Con l’articolo è stata corretta una frase di «Le zone sismiche» sui crolli in paese (voce in `corrections.ts`).
- **«1980, l’Irpinia»** (approvato il 22 dicembre), n. 39 della base (percorso storia, ordine 8): perché i soccorsi furono in difficoltà, chi tirò fuori le persone nei sette paesi studiati e come nacque, a tappe, la Protezione Civile. La figura (`scripts/build-irpinia1980-data.mjs`, `src/learn/figures30.tsx`, dato aperto «irpinia1980» in `copie/`) ha due viste: i tempi dei soccorsi dallo studio di de Bruycker e altri (1983, © OMS: i numeri stanno nel componente, non nei dati aperti) e i 1.394 luoghi del DBMI15; lo script vuole il file `.ods` del DBMI15 e `ne_10m_coastline.geojson` di Natural Earth. Non è stata letta la relazione della commissione d’inchiesta del 1991: l’articolo lo dice.
- **«1976, il Friuli»** (approvato il 22 dicembre), n. 38 della base (percorso storia, ordine 7): le due fasi di maggio e settembre, l’inverno sulla costa, le faglie proposte e il «modello Friuli» della ricostruzione. La figura (`scripts/build-friuli1976-data.mjs`, `src/learn/figures29.tsx`, dato aperto «friuli1976» in `copie/`) confronta i gradi del 6 maggio e del 15 settembre con la stessa inquadratura.
- **Paesi spostati in «Il mio comune»** (22 dicembre): in 25 comuni la storia sismica univa solo il paese di oggi e perdeva il vecchio abitato (Gibellina senza il 1968, Noto senza il 1693). Ora `scripts/build-dbmi-data.mjs` (elenco `SPOSTATI`) unisce le due schede del DBMI15 e la pagina dice dove è stato registrato ogni grado.

- **«1968, il Belice»** (approvato il 22 dicembre), n. 37 della base (percorso storia, ordine 6): le scosse dal 14 al 25 gennaio, i danni che si sommano, la carta del 1934, la faglia ancora discussa e una ricostruzione lunga decenni. La figura (`scripts/build-belice1968-data.mjs`, `src/learn/figures28.tsx`) mostra sei scosse in 12 paesi e i tre paesi spostati.
- **«1908, Messina e Reggio Calabria»** (approvato il 21 dicembre), n. 34 della base (percorso storia, ordine 5): la mattina del 28 dicembre, come si misurò il terreno abbassato, e perché sulla faglia ci sono ancora più proposte. La figura (`scripts/build-messina1908-data.mjs`, `src/learn/figures27.tsx`, dato aperto «messina1908» in `copie/`) ha due viste: i 772 luoghi del DBMI15 e i 114 punti di livellazione di Loperfido (1909), dal file supplementare di Meschis e altri (2019, CC BY 4.0). Lo script vuole tre file come argomenti: il `.ods` del DBMI15, il `.xlsx` ESM1 (dalla pagina dello studio su Nature: PubMed Central lo blocca con un controllo antibot) e `ne_10m_coastline.geojson` di Natural Earth, più dettagliato della costa usata altrove.
- **«1857, la Basilicata e Robert Mallet»** (approvato il 20 dicembre), n. 32 della base (percorso storia, ordine 4): come Mallet lesse crepe e colonne cadute come misure, cosa non reggeva del metodo, l’ipotesi di Burrato e Valensise su due faglie. La figura (`scripts/build-basilicata1857-data.mjs`, `src/learn/figures26.tsx`, dato aperto «basilicata1857» in `copie/`) ha tre viste: i 340 luoghi del DBMI15, il centro secondo Mallet e secondo il CPTI15 (38 km, misura nostra) e uno schema del metodo; lo script vuole il file `.ods` del DBMI15 come argomento. Corretta anche una frase di «I grandi terremoti della storia»: le 156 foto attribuite a Bernoud (le fonti INGV non concordano).
- **«1693, il Val di Noto: dal terremoto alle città barocche»** (19 dicembre), n. 30 della base, approvato (percorso storia, ordine 3): il barocco c’era già, il terremoto aprì un enorme cantiere; le due scosse del 9 e dell’11 gennaio, chi guidò la ricostruzione, le città spostate, il maremoto, la faglia ancora discussa. La figura (`scripts/build-valdinoto-data.mjs`, `src/learn/figures25.tsx`, dato aperto «valdinoto» in `copie/`) ha tre viste: i luoghi dell’11 e del 9 gennaio (DBMI15) e le città ricostruite; lo script vuole il file `.ods` del DBMI15 come argomento.
- **«Come si ricostruisce un terremoto di 500 anni fa»** (17 dicembre), n. 27 della base, approvato (percorso storia, ordine 2): segue un solo terremoto vero, l'Asolano del 25 febbraio 1695, dalle carte d'archivio al grado di ogni luogo, alla mappa, al numero del catalogo (Mw 6,4 ± 0,1), poi quanto fidarsi (più osservazioni, incertezza dichiarata più stretta; ±0,46 è un valore fisso della formula; le carte sbagliano, mancano, si copiano; stime diverse nei cataloghi). Non rispiega Boxer, già in «I grandi terremoti della storia». La figura (`scripts/build-ricostruzione-data.mjs`, `src/learn/figures24.tsx`, dato aperto «ricostruzione» in `copie/`) ha due viste: le 107 osservazioni DBMI15 dell'Asolano con l'epicentro CPTI15, e i 173 terremoti di Mw 5,5 o più prima del 1900 con magnitudo dagli effetti, con osservazioni contro incertezza. Per leggere il file `.ods` del DBMI15 c'è `scripts/lib/ods-righe.mjs`; il file (10,7 MB) va scaricato a parte e passato come argomento. Il titolo dice «500 anni» ma il caso è del 1695 (330 anni): l'articolo lo dichiara.
- **«La mappa di pericolosità, spiegata»** (16 dicembre), n. 25 della base, approvato: come si legge la mappa colorata (quanto forte può scuotere, su roccia, con probabilità 1 su 10 in 50 anni; non dove né quando né la tua casa) e cosa cambia tra la mappa del 2004 (MPS04, ancora quella delle norme) e quella del 2019 (MPS19, rifatta da capo). La figura (`scripts/build-pericolosita-data.mjs`, `src/learn/figures23.tsx`) porta le due griglie su celle di 0,1° e le confronta in tre classi: è un’analisi nostra e **non alla pari** (MPS04 dà il valore centrale, MPS19 la media; componente orizzontale massima contro media geometrica; il file MPS04 non ha dati in Sardegna e in 28 celle di confine alpine). Dati MPS19 su Zenodo (CC BY 4.0), MPS04 dal sito INGV; solo in `copie/` (dato aperto `pericolosita`). Da ricontrollare: la nuova mappa INGV annunciata per l’inizio del 2027 (solo fonte di stampa) e, in «Le zone sismiche», la sezione «Una mappa che invecchia» e la voce di glossario su ag. Aggiornato anche Vite alla 8.3.8 (falla critica del server di sviluppo che fermava la CI).
- **«Le faglie attive d’Italia»** (16 dicembre), n. 24 della base, approvato: spiega che non esiste un elenco unico e che DISS (sorgenti sismogenetiche) e ITHACA (faglie capaci) rispondono a domande diverse. La figura (`scripts/build-faglie-attive-data.mjs`) mette le sorgenti DISS 3.3.1 e i 201 terremoti CPTI15 di Mw 5,5 o più (1600–2020) con la distanza dalla sorgente più vicina: è un'analisi nostra, il testo dice che non è una prova (circolarità, nessun confronto con il caso, epicentri incerti). ITHACA è solo nel testo: i suoi dati non sono nella figura perché le condizioni d'uso sono contraddittorie (CC BY 4.0 nell'avviso iniziale, diritto d'autore nel disclaimer).

- **Riscritture finite** (2–5 dicembre): i sette vecchi articoli sono tutti al livello «a strati», Campi Flegrei
  compreso, con il riquadro «La situazione» e il diario.
- **Sei articoli nuovi** (5–8 dicembre): «Quanto dura un terremoto?», «Quando il terreno diventa liquido», «Onde e
  sismografi», «La profondità conta», «Gli sciami sismici», «Frane e terremoti». Ognuno ha una figura costruita
  con dati veri.
- **I nomi delle scosse** («leggera», «forte», …) ora vengono dal grado atteso vicino all'epicentro. La formula di
  Allen, Wald e Worden (2012) è corretta con i questionari «Hai Sentito Il Terremoto?» dell'INGV: tarata sul
  2007–2018 e verificata sul 2019–2024. Il metodo è spiegato in «Magnitudo e intensità», nella sezione «La correzione
  del sito».
- **Le risposte vere dei questionari** sulla scheda di ogni scossa: il riquadro «Cosa hanno risposto le persone»
  legge i dati di e.hsit.it così come li pubblica l'INGV, solo per i comuni con almeno 3 risposte.
- **Dati aperti 1.1 su Zenodo** (8 dicembre), con la nuova raccolta «nomi-scosse».
- **«Le faglie nascoste sotto la Pianura Padana»** (13 dicembre), n. 22 della base: la figura taglia la pianura da sud a
  nord con le sorgenti del DISS 3.3.1 e le scosse del 2012 (`scripts/build-padana-data.mjs`). Le linee sono un modello
  e le due scosse più forti non ci cadono sopra: didascalia e testo lo spiegano.
- **«L’Appennino che si allarga»** (12 dicembre), n. 19 della base: la prima figura del sito con dati GPS. Le velocità delle
  stazioni sono di Serpelloni e altri (2022, INGV), dal file supplementare su FigShare (CC BY 4.0, DOI
  10.3389/feart.2022.907897.s004), portate «con l’Europa ferma» con il polo ITRF2014; lo script controlla il codice md5
  del file e la stazione di Monaco come prova. Il profilo è nostro, il risultato è già noto dagli studi: il testo lo dice.

## Dove sono le cose

| Cosa | Dove |
|---|---|
| Regole per Claude (lette in ogni chat) | `CLAUDE.md` |
| Modello per scrivere un articolo | `.claude/workflows/articolo.js` (workflow `articolo`), solo in locale, non nella repo |
| Articoli pubblicati | `contenuti/articoli/*.mdx` |
| Bozze non ancora approvate | `contenuti/bozze/`: un push le metterebbe online, quindi restano lì finché non sono approvate |
| Regole di scrittura | `contenuti/COME-SCRIVERE.md`, pubbliche su `/come-scriviamo` |
| Stato di ogni articolo | `docs/piano-editoriale.md` (✅ scritto, 🆕 da scrivere, ★ nella base) |
| Numeri usati negli articoli | `src/data/learn/*.json`, letti da `src/learn/facts/*.ts` |
| Figure degli articoli | `src/learn/figures*.tsx` |
| Script che preparano i dati | `scripts/build-*.mjs` (CPTI15 in `scripts/lib/cpti15.mjs`) |
| Stima dell'intensità e nomi delle scosse | `src/lib/intensity.ts`, `src/lib/describe.ts` |
| Risposte ai questionari | `src/lib/hsit.ts`, `src/state/hsit.ts`, `src/components/HsitAnswers.tsx` |
| Dati aperti | `src/data/openData.ts`; come pubblicare su Zenodo: `docs/zenodo.md` |
| Servizi esterni ammessi (CSP) | `security/headers.ts`: un test obbliga a descrivere ogni servizio nella Privacy |
| Privacy e note legali | `src/legal/` |
| Campi Flegrei, «La situazione» | Come aggiornarla: `docs/aggiornare-la-situazione.md` |
| Fonti delle pagine e crediti | `src/data/pageSources.ts`; il README si aggiorna con `npm run crediti` |
| Controlli automatici | `.github/workflows/`: ci, fonti (lunedì), bollettini (mercoledì), zone sismiche |
| Idee messe da parte | `docs/proposte/` (notifiche push: in sospeso) |

## Comandi

| Comando | A cosa serve |
|---|---|
| `npm run dev` | Il sito in locale |
| `npm test` | I test |
| `npm run build` | Typecheck, test e build, come fa GitHub |
| `npm run check:fonti` | Controlla che link e DOI degli articoli rispondano |
| `npm run crediti` | Rigenera i crediti nel README: la build si ferma se manca una fonte |
| `npm run dati` | Rigenera `public/dati` |
| `npm run dati:pubblicato` | Dopo una pubblicazione su Zenodo: registra i file pubblicati |

## Come lavoriamo

- **Regola n. 1.** Scientifico ma capibile, senza sostituire nessuno e senza disinformazione. Si distingue il
  consenso dal dibattito, e un singolo studio non diventa una verità.
- **Un articolo alla volta.** Ogni articolo passa per ricerca, stesura, verifica delle fonti e controllo nel browser,
  e costa circa 0,6–0,9 milioni di token. La ricerca usa Sonnet per storia, miti e basi, Opus per sicurezza, dati e
  temi delicati. Stesura e verifica delle fonti usano sempre Opus.
- **Nessun articolo online senza una lettura e un'approvazione.**
- **Commit e push li fa il titolare del progetto.** Claude prepara i comandi con l'elenco dei file.
- **Prima un parere onesto, poi il lavoro.** Per i cambi grandi si mostra prima un'anteprima.
- **Escluse dal progetto:** le funzioni per mandare messaggi. Le notifiche push sono in sospeso.

## Prossimi passi

0. **Controlli del 2 gennaio 2027 (fatti).** «L’assicurazione contro i terremoti» ha la legge 242/2026 e il decreto-legge 244/2026; **da rifare entro il 1° marzo 2027**, quando il decreto va convertito. Commi 772 e 779 letti nel PDF della Gazzetta Ufficiale. Per il n. 58: il Sismabonus 2027 è nell’art. 360-bis del testo unico imposte (d.lgs. 117/2026), 36% o 50% abitazione principale. IT-alert per maremoto e Stromboli: nessun atto dopo il 31/12/2026; ricontrollare a febbraio 2027.
1. **Il piano è finito:** resta solo il n. 60 «Scuole e ospedali», rimandato perché manca un dato chiaro.
2. **La mappa nuova dell’INGV**, annunciata per il 2027, non ha ancora un comunicato ufficiale.
3. **Lavori ricorrenti:**
   - il bollettino mensile dei Campi Flegrei (avviso il mercoledì);
   - le fonti che non rispondono più (controllo il lunedì);
   - un nuovo elenco delle zone sismiche;
   - una nuova versione dei dati aperti quando cambiano i file (`docs/zenodo.md`).

## Cose da sapere prima di toccare il codice

- **Il push su `main` è una pubblicazione.** Prima della lettura e dell'approvazione, il lavoro resta nelle bozze.
- **Dati aperti e versioni.** Se i file dei dati aperti cambiano e la versione resta la stessa, un test blocca la
  build. Prima si pubblica una nuova versione su Zenodo, poi si lancia `npm run dati:pubblicato`.
- **Le risposte di e.hsit.it sono dati preliminari.** Le condizioni d'uso chiedono uso non commerciale, valori non
  modificati e la citazione di «INGV, Hai Sentito Il Terremoto». Dal grado VI in su servono controlli sul posto.
- **Il README è lungo** (circa 150 KB) perché contiene i crediti generati. Si cambia a mano solo la parte prima dei
  crediti.
- In `package.json` c'è un override di `glob` per `workbox-build`, messo per gli avvisi di Dependabot. Va tolto quando
  workbox si aggiorna.
