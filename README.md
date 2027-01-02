# Quake Italia

**Capire i terremoti, con i dati ufficiali INGV.**

[![CI](https://github.com/Pitusd-V2/quake-italia/actions/workflows/ci.yml/badge.svg)](https://github.com/Pitusd-V2/quake-italia/actions/workflows/ci.yml)
[![Fonti degli articoli](https://github.com/Pitusd-V2/quake-italia/actions/workflows/fonti.yml/badge.svg)](https://github.com/Pitusd-V2/quake-italia/actions/workflows/fonti.yml)
[![Dati su Zenodo](https://zenodo.org/badge/DOI/10.5281/zenodo.24632929.svg)](https://doi.org/10.5281/zenodo.24632929)

Quake Italia è un sito gratuito e a codice aperto che mostra i terremoti in Italia e aiuta a capirli. Usa gli stessi
dati ufficiali dell'[INGV](https://terremoti.ingv.it/) e li spiega in parole che chiunque può capire, con le fonti
accanto.

> Quake Italia **non è un sito ufficiale**, non è collegato all'INGV, **non prevede i terremoti** e **non è un sistema
> di allerta**. In caso di emergenza chiama il 112.

## La missione

Quake Italia è nato pensando a Napoli. Ai Campi Flegrei la terra ha ripreso a muoversi, e a ogni scossa le domande
sono le stesse: cos'era? Era forte? Ne arriverà un'altra? Le risposte esistono, e le danno da una vita i ricercatori
dell'INGV. Ma chi non sa dove cercarle, o non sa leggerle, resta solo con la paura. Il progetto è nato per loro, e poi
è cresciuto con il resto d'Italia, perché quelle domande se le fanno tutti, da Norcia a Catania.

Sui terremoti in Italia si sa moltissimo, e gran parte di questa conoscenza è pubblica. È però sparsa in tanti posti
ed è scritta per chi la studia di mestiere: sigle, tabelle, articoli scientifici in inglese. **Quake Italia prova ad
accorciare questa distanza.** Raccoglie in un solo posto i dati e le conoscenze ufficiali e li traduce, senza
impoverirli: i concetti difficili restano, spiegati bene, e ogni affermazione porta alla sua fonte.

Tre principi guidano ogni scelta:

- **Scientifico, ma capibile.** È l'unica regola del progetto. Niente semplificazioni che diventano errori, niente
  sigle lasciate senza spiegazione.
- **Verificabile.** Su un tema che fa paura non basta dire «fidati»: ogni numero ha una fonte, e i calcoli del sito
  sono nel codice, dove chiunque può controllarli.
- **Di tutti.** La cultura scientifica è un bene comune. Gran parte di questa conoscenza nasce dalla ricerca
  pubblica e deve restare accessibile: senza abbonamenti, senza pubblicità, senza registrazioni.

La versione completa è nella pagina «Informazioni» del sito ([`src/pages/InfoPage.tsx`](src/pages/InfoPage.tsx)).

## Quake Italia e l'INGV

L'INGV è la fonte ufficiale: registra ogni terremoto in Italia e mette i suoi dati a disposizione di tutti. È grazie a
questo lavoro che Quake Italia può esistere. Il sito **non sostituisce l'INGV**: usa gli stessi dati e aggiunge quello
che serve per capirli. Per i dati scientifici completi e per le comunicazioni ufficiali il posto giusto resta l'INGV, e
ogni scheda di una scossa rimanda alla sua pagina ufficiale.

## Cosa c'è nel sito

| Sezione | A cosa serve |
|---|---|
| **Vicino a te** | Cosa è successo nelle ultime 24 ore attorno al tuo comune, in una frase. Il tono dipende da quanto la scossa si è sentita da te (intensità stimata), non dalla sola magnitudo. |
| **Ho sentito una scossa** | Trova il terremoto che probabilmente hai sentito e spiega cos'era. |
| **Terremoti** | Elenco e mappa delle scosse registrate dall'INGV, con filtri semplici. Ogni scossa ha la sua scheda. |
| **Cosa sta succedendo** | Il racconto di una sequenza dopo una scossa forte, con l'andamento delle repliche a parole. |
| **Il mio comune** | Zona sismica ufficiale, zone dei piani per Vesuvio e Campi Flegrei, terremoti più forti dal 1985. |
| **Cosa fare** | I consigli di Protezione Civile e Vigili del Fuoco per dopo, durante e prima di una scossa. Ogni consiglio ha accanto la sua fonte. |
| **Prepara la tua casa** | Gli stessi consigli come missioni da fare una alla volta. |
| **La casa ha dei danni** | Quando preoccuparsi, chi chiamare, come funziona il controllo di agibilità. |
| **Capire** | Articoli sulla scienza dei terremoti, organizzati in percorsi, con ricerca nel testo e glossario. |
| **È vero?** | Le voci più comuni sui terremoti, con la risposta degli scienziati. |
| **Analisi** | Per chi vuole i numeri: ricerca nel catalogo, grafici, sequenze, esportazione CSV e GeoJSON. |

Il sito si installa come app (PWA) e funziona anche senza rete, con gli ultimi dati scaricati.

## Come lavoriamo

**Gli articoli.** Ogni articolo di «Capire» risponde a una domanda che le persone si fanno davvero, usa dati INGV e
cita fonti verificabili (enti ufficiali, studi scientifici, cataloghi). Gli articoli sono scritti insieme a
un'intelligenza artificiale e **letti e approvati da una persona** prima della pubblicazione: lo diciamo all'inizio di
ogni articolo. Le regole sono pubbliche, nella pagina «Come scriviamo gli articoli» e in
[`contenuti/COME-SCRIVERE.md`](contenuti/COME-SCRIVERE.md).

**Le stime.** Frasi come «sentita forte» sono stime indicative, calcolate da magnitudo, profondità e distanza con la
relazione di [Allen, Wald e Worden (2012)](https://doi.org/10.1007/s10950-012-9278-7), con un margine di circa un
grado. Il sito lo dichiara ovunque le usa.

**La privacy.** Nessun account, nessun cookie, nessuna statistica, nessuna pubblicità. Il comune, il punto di casa e
le preferenze restano sul dispositivo. Verso i servizi esterni escono solo coordinate arrotondate (circa 1 km verso
l'INGV), mai il punto esatto.

**I controlli automatici.** A ogni modifica GitHub esegue typecheck, test e build. Ogni lunedì ricontrolla le
dipendenze, verifica che i link e i DOI citati negli articoli rispondano ancora e controlla se la Protezione Civile ha
pubblicato un nuovo elenco delle zone sismiche.

## Per sviluppatori

```bash
npm install        # installa le dipendenze (versioni bloccate)
npm run dev        # sviluppo su http://localhost:5173
npm test           # test
npm run build      # typecheck + test + build in dist/ + pagine HTML per i motori di ricerca
npm run preview    # prova la build con gli stessi header di sicurezza della produzione
```

**Stack.** React 19, TypeScript, Vite, TanStack Query, MapLibre GL, React Router, MDX. Nessun backend: il sito è
statico e parla direttamente con i servizi pubblici elencati sotto.

**Dove sono le cose.**

| Percorso | Contenuto |
|---|---|
| `contenuti/articoli/*.mdx` | Gli articoli di «Capire»: un file per articolo, con i dati in cima (titolo, domanda, fonti, glossario). |
| `plugins/` | Il controllo degli articoli al build e la preparazione di catalogo, glossario e indice per la ricerca. |
| `src/pages/` | Le pagine del sito. |
| `src/learn/` | La sezione «Capire»: pagine, figure, ricerca, dati calcolati degli articoli. |
| `src/lib/` | La logica: dati INGV, stime di intensità, zone sismiche, testi in parole semplici. |
| `src/legal/` | Privacy Policy, Termini d'uso e i loro dati (`config.ts`). |
| `scripts/` | Preparazione dei dati degli articoli, controllo delle fonti, generazione delle pagine HTML. |
| `security/` | Header di sicurezza (Content-Security-Policy) della build. |

**Comandi utili.**

- `node scripts/check-article.mjs <file.mdx>`: controlla un solo articolo, anche una bozza.
- `npm run check:fonti`: verifica link e DOI di tutti gli articoli.
- `npm run crediti`: aggiorna i crediti completi qui sotto (la build si ferma se mancano fonti).
- `npm run check:zone`: controlla se è uscito un nuovo elenco delle zone sismiche (`--update` per aggiornare i dati).
- `http://localhost:5173/?simulazioni`: pannello per simulare scosse in sviluppo (codice in `src/dev/`, mai nel sito pubblicato).

Per aggiungere uno strumento alla sezione Analisi vedi `src/pages/expert/registry.ts`. Titoli e descrizioni delle
pagine per i motori di ricerca sono in `src/seo/pages.ts`.

## Fonti e ringraziamenti

Quake Italia esiste grazie al lavoro di chi raccoglie, studia e rende pubblici i dati sui terremoti: i ricercatori e i
tecnici dell'INGV, la Protezione Civile, i Vigili del Fuoco, gli autori degli studi citati negli articoli e chi
mantiene i dati e i programmi liberi su cui il sito è costruito. Grazie.

### Dati e servizi

- **Terremoti**: © [INGV](https://terremoti.ingv.it/), licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it).
- **Storia sismica dei comuni**: Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV). https://doi.org/10.13127/dbmi/dbmi15.4. Licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it). Il sito ne mostra una scelta, preparata con `scripts/build-dbmi-data.mjs`.
- **Zone sismiche**: [Dipartimento della Protezione Civile](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/) (maggio 2025).
- **Consigli di sicurezza**: Protezione Civile (campagna [Io non rischio](https://iononrischio.protezionecivile.it/)) e Vigili del Fuoco.
- **Mappe**: [OpenFreeMap](https://openfreemap.org/), © OpenMapTiles, dati © [contributori di OpenStreetMap](https://www.openstreetmap.org/copyright).
- **Ricerca dei comuni e delle vie**: [Photon](https://photon.komoot.io/) (komoot).
- **Carattere** Atkinson Hyperlegible Next (SIL OFL), **icone** Lucide (ISC).
- **Sagoma dell'Italia** nel logo: [Natural Earth](https://www.naturalearthdata.com/) (pubblico dominio).

<!-- CREDITI_INIZIO: questa parte la scrive «npm run crediti», non modificarla a mano -->

### Tutte le fonti citate

Ogni fonte citata nel sito, senza eccezioni: anche quelle usate una volta sola. Le fonti degli articoli sono riportate
come sono scritte negli articoli; dove c’è «e altri», l’elenco completo degli autori si trova dal link o dal DOI.
Questa parte si aggiorna da sola con `npm run crediti`, e la build si ferma se manca qualcosa.

<details>
<summary><strong>Fonti degli articoli di «Capire» — 1293 fonti in 79 articoli</strong></summary>

#### Cos’è un terremoto

*Le basi* · [leggi l’articolo](contenuti/articoli/cos-e-un-terremoto.mdx)

- INGV — FAQ, domande frequenti sui terremoti — [link](https://ingvterremoti.com/faq/faq-domande-frequenti-sui-terremoti/)
- INGV — Glossario (terremoto, faglia, ipocentro, epicentro, onde P, onde S) — [link](https://ingvterremoti.com/glossario/)
- INGV — Guida al sito terremoti.ingv.it: localizzazione dell’epicentro e profondità — [link](https://terremoti.ingv.it/en/help)
- INGV, Osservatorio Vesuviano e Regione Molise — Cos’è il terremoto? (quaderno di protezione civile) — [link](https://www.ov.ingv.it/ov/doc/terremoti.pdf)
- INGV — Le reti GPS aiutano a comprendere il potenziale delle faglie dell’Appennino centrale, blog INGVterremoti, 23 settembre 2020 (sullo studio di Carafa, M. M. C. e altri, Journal of Geophysical Research: Solid Earth, 2020) — [link](https://ingvterremoti.com/2020/09/23/le-reti-gps-aiutano-a-comprendere-il-potenziale-delle-faglie-dellappennino-centrale/)
- Gruppo di Lavoro INGV sul terremoto in centro Italia (2016). Rapporto di sintesi sul terremoto in centro Italia Mw 6.5 del 30 ottobre 2016 (preliminare) — [link](https://doi.org/10.5281/zenodo.166019)
- INGV e CNR-IREA — Primi risultati sul terremoto del 30 ottobre 2016 ottenuti dalle immagini radar della costellazione Sentinel-1 (risultati preliminari) — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/note-stampa/primi-risultati-sul-terremoto-del-30-ottobre-2016-ottenuti-dalle-immagini-radar-della-costellazione-sentinel-1)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV. Dati del grafico sulle profondità, elaborazione di Quake Italia — [link](https://doi.org/10.13127/ISIDe)
- USGS — 1906 Marked the Dawn of the Scientific Revolution — [link](https://earthquake.usgs.gov/earthquakes/events/1906calif/18april/revolution.php)
- USGS — At what depth do earthquakes occur? What is the significance of the depth? — [link](https://www.usgs.gov/faqs/what-depth-do-earthquakes-occur-what-significance-depth)
- Reid, H. F. (1910). The Mechanics of the Earthquake. The California Earthquake of April 18, 1906, Report of the State Earthquake Investigation Commission, vol. 2. Carnegie Institution of Washington — [link](https://archive.org/details/californiaearthq0002harr)
- Zoback, M. L. (2006). The 1906 earthquake and a century of progress in understanding earthquakes and their hazards. GSA Today, 16(4/5), 4–11 — [link](https://doi.org/10.1130/GSAT01604.1)
- Civico, R., Pucci, S., Villani, F., Pizzimenti, L., De Martini, P. M., Nappi, R. e Open EMERGEO Working Group (2018). Surface ruptures following the 30 October 2016 Mw 6.5 Norcia earthquake, central Italy. Journal of Maps, 14(2), 151–160 — [link](https://doi.org/10.1080/17445647.2018.1441756)
- Gori, S. e altri (2018). Surface faulting caused by the 2016 central Italy seismic sequence: field mapping and LiDAR/UAV imaging. Earthquake Spectra, 34(4), 1585–1610 — [link](https://doi.org/10.1193/111417EQS236MR)
- D’Agostino, N. (2014). Complete seismic release of tectonic strain and earthquake recurrence in the Apennines (Italy). Geophysical Research Letters, 41(4), 1155–1162 — [link](https://doi.org/10.1002/2014GL059230)
- Anderlini, L., Serpelloni, E. e Belardinelli, M. E. (2016). Creep and locking of a low-angle normal fault: insights from the Altotiberina fault in the Northern Apennines (Italy). Geophysical Research Letters, 43(9), 4321–4329 — [link](https://doi.org/10.1002/2016GL068604)
- Wells, D. L. e Coppersmith, K. J. (1994). New empirical relationships among magnitude, rupture length, rupture width, rupture area, and surface displacement. Bulletin of the Seismological Society of America, 84(4), 974–1002 — [link](https://doi.org/10.1785/BSSA0840040974)
- Kanamori, H. e Brodsky, E. E. (2004). The physics of earthquakes. Reports on Progress in Physics, 67(8), 1429–1496 — [link](https://doi.org/10.1088/0034-4885/67/8/R03)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV (magnitudo dell’Irpinia 1980) — [link](https://doi.org/10.13127/CPTI/CPTI15.4)

#### Quanto dura un terremoto?

*Le basi* · [leggi l’articolo](contenuti/articoli/quanto-dura-un-terremoto.mdx)

- INGV — Perché si comunica la magnitudo Richter e non la durata del terremoto?, blog INGVterremoti, 29 marzo 2023 — [link](https://ingvterremoti.com/2023/03/29/perche-si-comunica-la-magnitudo-richter-e-non-la-durata-del-terremoto/)
- INGV, Osservatorio Vesuviano e Regione Molise — Cos’è il terremoto? (quaderno di protezione civile, circa 2003) — [link](https://www.ov.ingv.it/ov/doc/terremoti.pdf)
- Amato, A. e Selvaggi, G. — TERREMOTO80: la scossa principale e la sequenza sismica, blog INGVterremoti, 22 dicembre 2020 — [link](https://ingvterremoti.com/2020/12/22/terremoto80-la-scossa-principale-e-la-sequenza-sismica/)
- Gruppo di Lavoro INGV sul terremoto in centro Italia (2016). Rapporto di sintesi sul terremoto in centro Italia Mw 6.5 del 30 ottobre 2016 (preliminare) — [link](https://doi.org/10.5281/zenodo.166019)
- Dipartimento della Protezione Civile — In caso di terremoto — [link](https://www.protezionecivile.gov.it/it/approfondimento/in-caso-di-terremoto/)
- USGS — M 7.8 Pazarcik earthquake, Kahramanmaras earthquake sequence (6 febbraio 2023), pagina dell’evento — [link](https://earthquake.usgs.gov/earthquakes/eventpage/us6000jllz)
- Vallée, M. e Douet, V. (2016). A new database of source time functions (STFs) extracted from the SCARDEC method. Physics of the Earth and Planetary Interiors, 257, 149–157. Database SCARDEC (IPGP), dati del grafico: terremoti dal 1992 al 2024, elaborazione di Quake Italia — [link](https://doi.org/10.1016/j.pepi.2016.05.012)
- Vallée, M. (2013). Source time function properties indicate a strain drop independent of earthquake depth and magnitude. Nature Communications, 4, 2606 — [link](https://doi.org/10.1038/ncomms3606)
- Bello, S., de Nardis, R., Scarpa, R., Brozzetti, F., Cirillo, D., Ferrarini, F. e altri (2021). Fault Pattern and Seismotectonic Style of the Campania–Lucania 1980 Earthquake (Mw 6.9, Southern Italy): New Multidisciplinary Constraints. Frontiers in Earth Science, 8, 608063 — [link](https://doi.org/10.3389/feart.2020.608063)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV (magnitudo dell’Irpinia 1980) — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Ishii, M., Shearer, P. M., Houston, H. e Vidale, J. E. (2005). Extent, duration and speed of the 2004 Sumatra–Andaman earthquake imaged by the Hi-Net array. Nature, 435, 933–936 — [link](https://doi.org/10.1038/nature03675)
- Simons, M. e altri (2011). The 2011 Magnitude 9.0 Tohoku-Oki Earthquake: Mosaicking the Megathrust from Seconds to Centuries. Science, 332, 1421–1425 — [link](https://doi.org/10.1126/science.1206731)
- Ammon, C. J., Kanamori, H., Lay, T. e Velasco, A. A. (2006). The 17 July 2006 Java tsunami earthquake. Geophysical Research Letters, 33, L24308 — [link](https://doi.org/10.1029/2006GL028005)
- O’Rourke, M. J., Serna, R. e Johnson, R. U. (1982). Duration of Earthquakes, Comparison Between Ground Motion and Structural Motion. Rapporto CE-82-3, Rensselaer Polytechnic Institute (con le definizioni di Bolt, 1973, e di Trifunac e Brady, 1975) — [link](https://nehrpsearch.nist.gov/static/files/NSF/PB82233834.pdf)
- Cruz-Atienza, V. M., Tago, J., Sanabria-Gómez, J. D., Chaljub, E., Etienne, V., Virieux, J. e Quintanar, L. (2016). Long Duration of Ground Motion in the Paradigmatic Valley of Mexico. Scientific Reports, 6, 38807 — [link](https://doi.org/10.1038/srep38807)
- Klin, P., Laurenzano, G., Romano, M. A., Priolo, E. e Martelli, L. (2019). ER3D: a structural and geophysical 3-D model of central Emilia-Romagna (northern Italy) for numerical simulation of earthquake ground motion. Solid Earth, 10, 931–949 — [link](https://doi.org/10.5194/se-10-931-2019)
- Hancock, J. e Bommer, J. J. (2006). A State-of-Knowledge Review of the Influence of Strong-Motion Duration on Structural Damage. Earthquake Spectra, 22(3), 827–845 — [link](https://doi.org/10.1193/1.2220576)
- Obara, K. e Kato, A. (2016). Connecting slow earthquakes to huge earthquakes. Science, 353(6296), 253–257 — [link](https://doi.org/10.1126/science.aaf1512)

#### Magnitudo e intensità: perché la stessa scossa fa effetti diversi

*Le basi* · [leggi l’articolo](contenuti/articoli/magnitudo-e-intensita.mdx)

- INGV — «Cinque anni dal terremoto di Casamicciola del 21 agosto 2017», blog INGVterremoti, 21 agosto 2022 — [link](https://ingvterremoti.com/2022/08/21/cinque-anni-dal-terremoto-di-casamicciola-del-21-agosto-2017/)
- Azzaro, R., Del Mese, S., Graziani, L., Maramai, A., Martini, G., Paolini, S., Screpanti, A., Verrubbi, V., Arcoraci, L. & Tertulliani, A. (2017). QUEST – Rilievo macrosismico per il terremoto dell’isola di Ischia del 21 agosto 2017. Rapporto finale. INGV — [link](https://doi.org/10.5281/zenodo.886047)
- INGV — «Evento sismico Mw 6.1 al largo della Costa Calabra nord occidentale, 2 giugno 2026», blog INGVterremoti, 2 giugno 2026 — [link](https://ingvterremoti.com/2026/06/02/evento-sismico-mw-6-1-al-largo-della-costa-calabra-nord-occidentale-2-giugno-2026/)
- INGV — «Il terremoto del 2 giugno 2026 (Mw 6.1 ML 6.2) e l’attenuazione delle onde sismiche nelle zone di subduzione», blog INGVterremoti, 17 giugno 2026 — [link](https://ingvterremoti.com/2026/06/17/il-terremoto-del-2-giugno-2026-mw-6-1-ml-6-2-e-lattenuazione-delle-onde-sismiche-nelle-zone-di-subduzione/)
- INGV — «Hai Sentito Il Terremoto?»: intensità per comune della scossa del 2 giugno 2026 (evento 46107472) — [link](https://e.hsit.it/46107472/index.html)
- INGV — «Terremoto del 20 maggio 2012 in Pianura Padana: il contributo dei cittadini per la stima degli effetti», blog INGVterremoti, 20 maggio 2026 — [link](https://ingvterremoti.com/2026/05/20/terremoto-del-20-maggio-2012-in-pianura-padana-il-contributo-dei-cittadini-per-la-stima-degli-effetti/)
- INGV — La scala MCS (Database Fotografico Macrosismico) — [link](https://dfm.ingv.it/?page=scale.mcs)
- INGV — «Hai Sentito Il Terremoto?»: informazioni sul sito e sui dati — [link](https://www.hsit.it/explain.html)
- Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV — [link](https://doi.org/10.13127/HSIT/I.4)
- ISPRA — Annuario dei dati ambientali 2017, capitolo 15 «Pericolosità geologiche», indicatore «Effetti ambientali dei terremoti» (scala ESI 2007) — [link](https://www.isprambiente.gov.it/files2018/pubblicazioni/stato-ambiente/annuario/15_Pericolositgeologiche_2017_finale.pdf)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/cpti/cpti15.4)
- Grünthal, G. (a cura di) (2019). Scala Macrosismica Europea 1998 (EMS-98). Edizione italiana a cura di Tertulliani, A., Azzaro, R. & Buffarini, G. Cahiers du Centre Européen de Géodynamique et de Séismologie, 32 (originale: vol. 15, 1998) — [link](https://doi.org/10.2312/EMS-98.full.it)
- Musson, R. M. W., Grünthal, G. & Stucchi, M. (2010). The comparison of macroseismic intensity scales. Journal of Seismology, 14(2), 413–428 — [link](https://doi.org/10.1007/s10950-009-9172-0)
- Sbarra, P., Tosi, P., De Rubeis, V. & Sorrentino, D. (2025). The importance of on-request reports for the correct assessment of low macroseismic intensities: the experience of «Hai Sentito Il Terremoto». Natural Hazards, 121(2), 1489–1504 — [link](https://doi.org/10.1007/s11069-024-06869-7)
- Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3) — [link](https://doi.org/10.1007/s10950-012-9278-7)
- Faenza, L. & Michelini, A. (2010). Regression analysis of MCS intensity and ground motion parameters in Italy and its application in ShakeMap. Geophysical Journal International, 180(3) — [link](https://doi.org/10.1111/j.1365-246X.2009.04467.x)
- Hanks, T. C. & Kanamori, H. (1979). A moment magnitude scale. Journal of Geophysical Research, 84(B5) — [link](https://doi.org/10.1029/JB084iB05p02348)

#### Tante piccole, poche grandi

*Le basi* · [leggi l’articolo](contenuti/articoli/tante-piccole-poche-grandi.mdx)

- INGV — Nel 2025 localizzati in Italia oltre 15.000 eventi, comunicato stampa, 12 gennaio 2026 — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/terremoti-nel-2025-localizzati-in-italia-oltre-15-000-eventi)
- INGV — La sequenza sismica in Umbria e lo “scarico” di energia, blog INGVterremoti, 1 aprile 2014 — [link](https://ingvterremoti.com/2014/04/01/la-sequenza-sismica-in-umbria-e-lo-scarico-di-energia/)
- A. Amato (INGV), Alcune riflessioni in caso di una sequenza sismica, blog INGVterremoti, 11 novembre 2019 — [link](https://ingvterremoti.com/2019/11/11/alcune-riflessioni-in-caso-di-una-sequenza-sismica-come-quella-di-sora-balsorano-del-7-novembre-2019/)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV. Dati del grafico sul 2025, elaborazione di Quake Italia — [link](https://doi.org/10.13127/ISIDe)
- Lolli, B., Randazzo, D., Vannucci, G. e Gasperini, P. (2020). Catalogo HORUS (Homogenized instRUmental Seismic catalog). INGV. Dati del grafico «Quanto spesso, in Italia», elaborazione di Quake Italia — [link](https://doi.org/10.13127/HORUS)
- Lolli, B., Randazzo, D., Vannucci, G. e Gasperini, P. (2020). The Homogenized Instrumental Seismic Catalog (HORUS) of Italy from 1960 to Present. Seismological Research Letters, 91(6), 3208–3222 — [link](https://doi.org/10.1785/0220200148)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Gardner, J. K. e Knopoff, L. (1974). Is the sequence of earthquakes in Southern California, with aftershocks removed, Poissonian? Bulletin of the Seismological Society of America, 64(5) — [link](https://doi.org/10.1785/BSSA0640051363)
- Meletti, C., Marzocchi, W., D’Amico, V., Lanzano, G., Luzi, L., Martinelli, F., Pace, B., Rovida, A., Taroni, M., Visini, F. e MPS19 Working Group (2021). The new Italian Seismic Hazard Model (MPS19). Annals of Geophysics, 64(1), SE112 — [link](https://doi.org/10.4401/ag-8579)
- USGS — Earthquake Facts & Earthquake Fantasy — [link](https://www.usgs.gov/programs/earthquake-hazards/earthquake-facts-earthquake-fantasy)
- Gutenberg, B. e Richter, C. F. (1944). Frequency of earthquakes in California. Bulletin of the Seismological Society of America, 34(4), 185–188 — [link](https://doi.org/10.1785/BSSA0340040185)
- Utsu, T. (1972). Aftershocks and Earthquake Statistics (III). Journal of the Faculty of Science, Hokkaido University, Series VII (Geophysics), 3(5), 379–441 — [link](https://hdl.handle.net/2115/8688)
- Marzocchi, W. e Sandri, L. (2003). A review and new insights on the estimation of the b-value and its uncertainty. Annals of Geophysics, 46(6), 1271–1282 — [link](https://doi.org/10.4401/ag-3472)
- Mirwald, A., Schmid, N., Mizrahi, L., Han, M., Rohnacher, A., Ritz, V. A. e Wiemer, S. (2026). SeismoStats: A Python Package for Statistical Seismology. Seismological Research Letters — [link](https://doi.org/10.1785/0220250266)
- Petruccelli, A., Gasperini, P., Tormann, T., Schorlemmer, D., Rinaldi, A. P., Vannucci, G. e Wiemer, S. (2019). Simultaneous dependence of the earthquake-size distribution on faulting style and depth. Geophysical Research Letters, 46(20), 11044–11053 — [link](https://doi.org/10.1029/2019GL083997)
- Gulia, L. e Wiemer, S. (2010). The influence of tectonic regimes on the earthquake size distribution: A case study for Italy. Geophysical Research Letters, 37, L10305 — [link](https://doi.org/10.1029/2010GL043066)
- Tramelli, A., Godano, C., Ricciolino, P., Giudicepietro, F. e altri (2021). Statistics of seismicity to investigate the Campi Flegrei caldera unrest. Scientific Reports, 11, 7211 — [link](https://doi.org/10.1038/s41598-021-86506-6)
- Godano, C., Tramelli, A., Petrillo, G. e Convertito, V. (2024). Testing the Predictive Power of b Value for Italian Seismicity. Seismica, 3(1) — [link](https://doi.org/10.26443/seismica.v3i1.1084)

#### Repliche e sequenze

*Le basi* · [leggi l’articolo](contenuti/articoli/repliche-e-sequenze.mdx)

- INGV — Catalogo dei terremoti (servizio FDSN), richiesta usata per il grafico di Norcia: terremoti di magnitudo 2,5 o più entro 40 km, 20 agosto 2016 – 28 febbraio 2017 — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&orderby=time-asc&limit=20000&starttime=2016-08-20&endtime=2017-03-01&minmag=2.5&lat=42.8&lon=13.2&maxradiuskm=40)
- INGV — Una story map per raccontare la lunga sequenza sismica in Italia centrale del 2016-17 e la risposta dell’INGV, blog INGVterremoti, 20 agosto 2026 — [link](https://ingvterremoti.com/2026/08/20/una-story-map-per-raccontare-la-lunga-sequenza-sismica-in-italia-centrale-del-2016-17-e-la-risposta-dellingv/)
- INGV — Dieci anni dalla sequenza in Italia centrale: cosa abbiamo imparato dalla scienza, blog INGVterremoti, 24 agosto 2026 — [link](https://ingvterremoti.com/2026/08/24/dieci-anni-dalla-sequenza-in-italia-centrale-cosa-abbiamo-imparato-dalla-scienza/)
- INGV — Speciale 2025, un anno di terremoti, blog INGVterremoti, 12 gennaio 2026 — [link](https://ingvterremoti.com/2026/01/12/speciale-2025-un-anno-di-terremoti/)
- F. Mele e A. Amato (INGV), L’inizio e la fine della sequenza sismica dell’Aquila, blog INGVterremoti, 9 novembre 2014 — [link](https://ingvterremoti.com/2014/11/09/linizio-e-la-fine-della-sequenza-sismica-dellaquila/)
- INGVterremoti — Speciale 2014, un anno di terremoti, 9 febbraio 2015 (la sequenza del Pollino nel 2014) — [link](https://ingvterremoti.com/2015/02/09/speciale-2014-un-anno-di-terremoti/)
- INGV — Terremoti in Pianura Padana, 10 anni dopo: i numeri della sequenza e la dashboard, blog INGVterremoti, 21 maggio 2022 — [link](https://ingvterremoti.com/2022/05/21/terremoti-in-pianura-padana-10-anni-dopo-i-numeri-della-sequenza-e-la-dashboard/)
- Gruppo di Lavoro INGV sul Terremoto in centro Italia (2017). Relazione sullo stato delle conoscenze sulla sequenza sismica in centro Italia 2016-2017 (aggiornamento al 2 febbraio 2017) — [link](https://doi.org/10.5281/zenodo.267984)
- Dipartimento della Protezione Civile — Manuale per la compilazione della scheda di 1° livello di rilevamento danno, pronto intervento e agibilità per edifici ordinari nell’emergenza post-sismica (AeDES) — [link](https://www.protezionecivile.gov.it/static/bc2c874ed1793dfb858d876377d291db/manualeglaedes.pdf)
- USGS — Aftershock Forecast Overview — [link](https://earthquake.usgs.gov/data/oaf/overview.php)
- USGS — Aftershock Forecast Scientific Background — [link](https://earthquake.usgs.gov/data/oaf/background.php)
- Utsu, T., Ogata, Y. e Matsu’ura, R. S. (1995). The centenary of the Omori formula for a decay law of aftershock activity. Journal of Physics of the Earth, 43(1), 1–33 — [link](https://doi.org/10.4294/jpe1952.43.1)
- Lolli, B., Randazzo, D., Vannucci, G. e Gasperini, P. (2020). Catalogo HORUS (Homogenized instRUmental Seismic catalog). INGV. Dati del grafico «La replica più forte, in Italia», elaborazione di Quake Italia — [link](https://doi.org/10.13127/HORUS)
- Lolli, B., Randazzo, D., Vannucci, G. e Gasperini, P. (2020). The Homogenized Instrumental Seismic Catalog (HORUS) of Italy from 1960 to Present. Seismological Research Letters, 91(6), 3208–3222 — [link](https://doi.org/10.1785/0220200148)
- Gardner, J. K. e Knopoff, L. (1974). Is the sequence of earthquakes in Southern California, with aftershocks removed, Poissonian? Bulletin of the Seismological Society of America, 64(5), 1363–1367 — [link](https://doi.org/10.1785/BSSA0640051363)
- King, G. C. P., Stein, R. S. e Lin, J. (1994). Static stress changes and the triggering of earthquakes. Bulletin of the Seismological Society of America, 84(3), 935–953 — [link](https://doi.org/10.1785/BSSA0840030935)
- Lolli, B. e Gasperini, P. (2003). Aftershocks hazard in Italy part I: estimation of time-magnitude distribution model parameters and computation of probabilities of occurrence. Journal of Seismology, 7(2), 235–257 — [link](https://doi.org/10.1023/A:1023588007122)
- Reasenberg, P. A. e Jones, L. M. (1989). Earthquake hazard after a mainshock in California. Science, 243(4895), 1173–1176 — [link](https://doi.org/10.1126/science.243.4895.1173)
- Console, R., Lombardi, A. M., Murru, M. e Rhoades, D. (2003). Båth’s law and the self-similarity of earthquakes. Journal of Geophysical Research, 108(B2), 2128 — [link](https://doi.org/10.1029/2001JB001651)
- Helmstetter, A. e Sornette, D. (2003). Båth’s law derived from the Gutenberg-Richter law and from aftershock properties. Geophysical Research Letters, 30(20), 2069 — [link](https://doi.org/10.1029/2003GL018186)
- Passarelli, L., Hainzl, S., Cesca, S. e altri (2015). Aseismic transient driving the swarm-like seismic sequence in the Pollino range, Southern Italy. Geophysical Journal International, 201(3) — [link](https://doi.org/10.1093/gji/ggv111)
- Dieterich, J. (1994). A constitutive law for rate of earthquake production and its application to earthquake clustering. Journal of Geophysical Research, 99(B2), 2601–2618 — [link](https://doi.org/10.1029/93JB02581)

#### Si possono prevedere i terremoti?

*Le basi* · [leggi l’articolo](contenuti/articoli/si-possono-prevedere.mdx)

- INGV — FAQ, domande frequenti sui terremoti — [link](https://ingvterremoti.com/faq/faq-domande-frequenti-sui-terremoti/)
- Dipartimento della Protezione Civile — Descrizione del rischio sismico — [link](https://rischi.protezionecivile.gov.it/it/sismico/descrizione-del-rischio/)
- Dipartimento della Protezione Civile — Commissione internazionale sulla previsione dei terremoti (ICEF): prefazione e riassunto del rapporto finale in italiano, 30 maggio 2011 — [link](https://rischi.protezionecivile.gov.it/static/e74687ef8ed552217a628020a31a5e80/ICEF_Final_Report_IT_prefazione_e_riassunto_DLC.pdf)
- Dipartimento della Protezione Civile — Short-term seismic hazard: meeting with INGV and regions, 15 febbraio 2023 — [link](https://www.protezionecivile.gov.it/en/notizia/short-term-seismic-hazard-meeting-ingv-and-regions/)
- INGV — Comunicato sulla sentenza della Corte di Cassazione (20 novembre 2015) sul processo alla Commissione Grandi Rischi, 23 novembre 2015 (copia dell’Internet Archive: la pagina dell’INGV non è più raggiungibile) — [link](https://web.archive.org/web/20260814192754/https://www.ingv.it/en/urp-press/Press-office/News/verdict-of-the-supreme-court)
- Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 (Ordinanza PCM 3519 del 28 aprile 2006, All. 1b). INGV — [link](https://doi.org/10.13127/sh/mps04/ag)
- USGS — Can you predict earthquakes? — [link](https://www.usgs.gov/faqs/can-you-predict-earthquakes)
- USGS — Can the position of the moon or the planets affect seismicity? — [link](https://www.usgs.gov/faqs/can-position-moon-or-planets-affect-seismicity-are-there-more-earthquakes-morningin-eveningat)
- Jordan, T. H., Chen, Y.-T., Gasparini, P., Madariaga, R., Main, I., Marzocchi, W., Papadopoulos, G., Sobolev, G., Yamaoka, K. e Zschau, J. (ICEF, 2011). Operational Earthquake Forecasting. State of Knowledge and Guidelines for Utilization. Rapporto della commissione internazionale nominata dalla Protezione Civile; pubblicato su Annals of Geophysics, 54(4), doi 10.4401/ag-5350 — [link](https://rischi.protezionecivile.gov.it/static/b263aeefdd6803efac719b5a4131b912/ICEF_FinalReport_enpdf.pdf)
- Spassiani, I., Falcone, G., Murru, M. e Marzocchi, W. (2023). Operational Earthquake Forecasting in Italy: validation after 10 yr of operativity. Geophysical Journal International, 234(3), 2501–2518 — [link](https://doi.org/10.1093/gji/ggad256)
- Woith, H., Petersen, G. M., Hainzl, S. e Dahm, T. (2018). Review: Can Animals Predict Earthquakes? Bulletin of the Seismological Society of America, 108(3A), 1031–1045 (letto attraverso il comunicato del GFZ, 18 aprile 2018) — [link](https://doi.org/10.1785/0120170313)
- Ide, S., Yabe, S. e Tanaka, Y. (2016). Earthquake potential revealed by tidal influence on earthquake size–frequency statistics. Nature Geoscience, 9(11), 834–837 — [link](https://doi.org/10.1038/ngeo2796)
- Beroza, G. C., Segou, M. e Mousavi, S. M. (2021). Machine learning and earthquake forecasting—next steps. Nature Communications, 12, 4761 — [link](https://doi.org/10.1038/s41467-021-24952-6)
- AAAS — Quake experts convicted in Italy, 22 ottobre 2012 — [link](https://www.aaas.org/news/quake-experts-convicted-italy)
- Rosen, J. — Six of the L’Aquila Seven Acquitted in Appeal. Eos (AGU), 18 novembre 2014 — [link](https://eos.org/articles/six-laquila-seven-acquitted-appeal)
- Physics Today (AIP) — Italian scientists acquitted in L’Aquila earthquake case, 24 novembre 2015 — [link](https://physicstoday.aip.org/news/italian-scientists-acquitted-in-laquila-earthquake-case)
- University of Texas at Austin — AI-Driven Earthquake Forecasting Shows Promise in Trials, 5 ottobre 2023 (sullo studio di Saad, O. M. e altri, Bulletin of the Seismological Society of America, 113(6), 2023) — [link](https://news.utexas.edu/2023/10/05/ai-driven-earthquake-forecasting-shows-promise-in-trials/)
- Mizrahi, L., Dallo, I., van der Elst, N. J. e altri (2024). Developing, Testing, and Communicating Earthquake Forecasts: Current Practices and Future Directions. Reviews of Geophysics, 62, e2023RG000823 — [link](https://doi.org/10.1029/2023RG000823)

#### Le faglie: tre modi di rompersi, e quali si muovono in Italia

*Le basi* · [leggi l’articolo](contenuti/articoli/le-faglie.mdx)

- INGV — «I meccanismi focali e le faglie», blog INGVterremoti, 18 giugno 2012 — [link](https://ingvterremoti.com/2012/06/18/approfondimento-i-meccanismi-focali-e-le-faglie-2/)
- INGV — «I meccanismi focali dei terremoti M≥4.0 della sequenza sismica di Amatrice-Visso-Norcia», blog INGVterremoti, 16 settembre 2026 — [link](https://ingvterremoti.com/2026/09/16/i-meccanismi-focali-dei-terremoti-m%E2%89%A54-0-della-sequenza-sismica-di-amatrice-visso-norcia/)
- INGV — «24 agosto 2016, sei anni dopo», blog INGVterremoti, 24 agosto 2022 — [link](https://ingvterremoti.com/2022/08/24/24-agosto-2016-sei-anni-dopo/)
- INGV — «Le reti GPS aiutano a comprendere il potenziale delle faglie dell’Appennino centrale», blog INGVterremoti, 23 settembre 2020 — [link](https://ingvterremoti.com/2020/09/23/le-reti-gps-aiutano-a-comprendere-il-potenziale-delle-faglie-dellappennino-centrale/)
- INGV — «I terremoti dell’Emilia 2012, l’effetto della liquefazione e le conoscenze sismiche pregresse», blog INGVterremoti, 6 giugno 2014 — [link](https://ingvterremoti.com/2014/06/06/i-terremoti-dellemilia-2012-leffetto-della-liquefazione-e-le-conoscenze-sismiche-pregresse/)
- ISPRA, Servizio Geologico d’Italia — ITHACA, catalogo delle faglie capaci — [link](https://www.isprambiente.gov.it/it/progetti/cartella-progetti-in-corso/suolo-e-territorio-1/ithaca-catalogo-delle-faglie-capaci)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), version 3.3.1: a compilation of potential sources for earthquakes larger than M 5.5 in Italy and surrounding areas. INGV — [link](https://doi.org/10.13127/diss3.3.1)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — [link](https://doi.org/10.13127/ISIDE)
- D’Agostino, N., Giuliani, R., Mattone, M. & Bonci, L. (2001). Active crustal extension in the Central Apennines (Italy) inferred from GPS measurements in the interval 1994–1999. Geophysical Research Letters, 28(10) — [link](https://doi.org/10.1029/2000GL012462)
- Scognamiglio, L., Tinti, E. & Michelini, A. (2009). Real-time determination of seismic moment tensor for the Italian region. Bulletin of the Seismological Society of America, 99(4) — [link](https://doi.org/10.1785/0120080104)
- Civico, R. e altri (2018). Surface ruptures following the 30 October 2016 Mw 6.5 Norcia earthquake, central Italy. Journal of Maps, 14(2) — [link](https://doi.org/10.1080/17445647.2018.1441756)
- Ciaccio, M. G. e altri (2021). First-motion focal mechanism solutions for 2015–2019 M ≥ 4.0 Italian earthquakes. Frontiers in Earth Science, 9 — [link](https://doi.org/10.3389/feart.2021.630116)

#### Onde e sismografi: come si «ascolta» la Terra

*Le basi* · [leggi l’articolo](contenuti/articoli/onde-e-sismografi.mdx)

- INGV — Rete Sismica Nazionale (RNS), pagina «L’INGV e le sue reti» — [link](https://www.ingv.it/monitoraggio-e-infrastrutture/reti-di-monitoraggio/l-ingv-e-le-sue-reti/rns)
- INGV (2005). Rete Sismica Nazionale (RSN), rete con codice IV. Insieme di dati, licenza CC BY 4.0 — [link](https://doi.org/10.13127/SD/X0FXNH7QFY)
- INGV — servizio web FDSN delle stazioni, rete IV, canali attivi al 5 dicembre 2026 (dati della mappa, elaborazione di Quake Italia) — [link](https://webservices.ingv.it/fdsnws/station/1/query?network=IV&level=channel&format=text&endafter=2026-12-05)
- INGV — 1985-2025: 40 anni del Bollettino Sismico Italiano, blog INGVterremoti, 16 giugno 2025 — [link](https://ingvterremoti.com/2025/06/16/1985-2025-40-anni-del-bollettino-sismico-italiano/)
- Michelini, A., Margheriti, L., Cattaneo, M. e altri (2016). The Italian National Seismic Network and the earthquake and tsunami monitoring and surveillance systems. Advances in Geosciences, 43, 31–38 — [link](https://doi.org/10.5194/adgeo-43-31-2016)
- Dipartimento della Protezione Civile — Ran, Rete Accelerometrica Nazionale — [link](https://rischi.protezionecivile.gov.it/it/approfondimento/ran-rete-accelerometrica-nazionale/)
- Catalogo generale dei Beni culturali (ICCD) — Sismografo a carte affumicate scorrevoli Cecchi, schede ICCD15497674 e ICCD15497633 (secondo modello) — [link](https://sigecweb.beniculturali.it/sigec/item/print/ICCD15497674)
- Schweitzer, J. e Lay, T. (2019). IASPEI: its origins and the promotion of global seismology. History of Geo- and Space Sciences, 10, 173–180 — [link](https://doi.org/10.5194/hgss-10-173-2019)
- Wielandt, E. (2012). Seismic Sensors and their Calibration. In Bormann, P. (a cura di), New Manual of Seismological Observatory Practice 2 (NMSOP-2), capitolo 5. GFZ Potsdam — [link](https://doi.org/10.2312/GFZ.NMSOP-2_ch5)
- IRIS (oggi EarthScope) — What is a seismograph and how does it work? — [link](https://www.iris.edu/hq/programs/epo/life_of_a_seismologist/its_instrumental/what_is_a_seismograph_and_how_does_it_work)
- USGS — Seismometers, seismographs, seismograms: what’s the difference? How do they work? — [link](https://www.usgs.gov/faqs/seismometers-seismographs-seismograms-whats-difference-how-do-they-work)
- Alaska Earthquake Center (University of Alaska Fairbanks) — Not all ground-motion sensors are created equal, 29 ottobre 2019 — [link](https://earthquake.alaska.edu/not-all-ground-motion-sensors-are-created-equal)
- Lecocq, T. e altri (2020). Global quieting of high-frequency seismic noise due to COVID-19 pandemic lockdown measures. Science, 369, 1338–1343 — [link](https://doi.org/10.1126/science.abd2438)
- Poli, P., Boaga, J., Molinari, I., Cascone, V. e Boschi, L. (2020). The 2020 coronavirus lockdown and seismic monitoring of anthropic activities in Northern Italy. Scientific Reports, 10, 9404 — [link](https://doi.org/10.1038/s41598-020-66368-0)
- Pondrelli, S., Di Luccio, F., Scognamiglio, L., Molinari, I., Salimbeni, S., D’Alessandro, A. e Danecek, P. (2020). The First Very Broadband Mediterranean Network: 30 Yr of Data and Seismological Research. Seismological Research Letters, 91(2A) — [link](https://doi.org/10.1785/0220190195)
- American Physical Society, APS News (2023) — September 1936: Seismologist Inge Lehmann Concludes That Earth Has an Inner Core — [link](https://www.aps.org/apsnews/2023/08/seismologist-lehmann-earth-inner-core)
- Jousset, P., Currenti, G., Schwarz, B., Chalari, A., Tilmann, F., Reinsch, T., Zuccarello, L., Privitera, E. e Krawczyk, C. M. (2022). Fibre optic distributed acoustic sensing of volcanic events. Nature Communications, 13, 1753 — [link](https://doi.org/10.1038/s41467-022-29184-w)
- Favali, P., Chierici, F., Marinaro, G. e altri (2013). NEMO-SN1 Abyssal Cabled Observatory in the Western Ionian Sea. IEEE Journal of Oceanic Engineering, 38(2), 358–374 — [link](https://doi.org/10.1109/JOE.2012.2224536)

#### Una scossa, tante magnitudo: perché i numeri cambiano

*Le basi* · [leggi l’articolo](contenuti/articoli/perche-la-magnitudo-cambia.mdx)

- INGV — «La magnitudo del terremoto del 30 ottobre 2016», blog INGVterremoti, 31 ottobre 2016 — [link](https://ingvterremoti.com/2016/10/31/la-magnitudo-del-terremoto-del-30-ottobre-2016/)
- INGV — «Campi Flegrei: aggiornamento della magnitudo Md del terremoto del 13 marzo 2025», blog INGVterremoti, 19 marzo 2025 — [link](https://ingvterremoti.com/2025/03/19/campi-flegrei-aggiornamento-della-magnitudo-md-del-terremoto-del-13-marzo-2025/)
- INGV — Domande frequenti sui terremoti (FAQ) — [link](https://ingvterremoti.com/faq/faq-domande-frequenti-sui-terremoti/)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — [link](https://doi.org/10.13127/ISIDE)
- USGS — Earthquake Magnitude, Energy Release, and Shaking Intensity — [link](https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity)
- USGS — Moment magnitude, Richter scale: what are the different magnitude scales, and why are there so many? — [link](https://www.usgs.gov/faqs/moment-magnitude-richter-scale-what-are-different-magnitude-scales-and-why-are-there-so-many)
- Il Post — «La bufala sul governo che avrebbe abbassato la magnitudo del terremoto», 26 agosto 2016 — [link](https://www.ilpost.it/2016/08/26/magnitudo-terremoto-bufala/)
- Richter, C. F. (1935). An instrumental earthquake magnitude scale. Bulletin of the Seismological Society of America, 25(1) — [link](https://doi.org/10.1785/BSSA0250010001)
- Gutenberg, B. & Richter, C. F. (1956). Magnitude and energy of earthquakes. Annali di Geofisica, 9 — [link](https://doi.org/10.4401/ag-5590)
- Kanamori, H. (1977). The energy release in great earthquakes. Journal of Geophysical Research, 82(20) — [link](https://doi.org/10.1029/JB082i020p02981)
- Hanks, T. C. & Kanamori, H. (1979). A moment magnitude scale. Journal of Geophysical Research, 84(B5) — [link](https://doi.org/10.1029/JB084iB05p02348)
- Scognamiglio, L., Tinti, E. & Michelini, A. (2009). Real-time determination of seismic moment tensor for the Italian region. Bulletin of the Seismological Society of America, 99(4) — [link](https://doi.org/10.1785/0120080104)
- Gasperini, P., Lolli, B. & Vannucci, G. (2013). Empirical calibration of local magnitude data sets versus moment magnitude in Italy. Bulletin of the Seismological Society of America, 103(4) — [link](https://doi.org/10.1785/0120120356)
- Di Bona, M. (2016). A local magnitude scale for crustal earthquakes in Italy. Bulletin of the Seismological Society of America, 106(1) — [link](https://doi.org/10.1785/0120150155)
- Munafò, I., Malagnini, L. & Chiaraluce, L. (2016). On the relationship between Mw and ML for small earthquakes. Bulletin of the Seismological Society of America, 106(5) — [link](https://doi.org/10.1785/0120160130)
- Deichmann, N. (2017). Theoretical basis for the observed break in ML/Mw scaling between small and large earthquakes. Bulletin of the Seismological Society of America, 107(2) — [link](https://doi.org/10.1785/0120160318)
- Scognamiglio, L. e altri (2018). Complex fault geometry and rupture dynamics of the Mw 6.5, 30 October 2016, Central Italy earthquake. Journal of Geophysical Research: Solid Earth, 123(4) — [link](https://doi.org/10.1002/2018JB015603)
- Lolli, B., Gasperini, P., Biondini, E. & Vannucci, G. (2020). The relationship between ML and Mw for small earthquakes (ML \< 2-4) in Italy. EGU General Assembly 2020 (riassunto) — [link](https://doi.org/10.5194/egusphere-egu2020-18821)
- Mele, F. M. & Quintiliani, M. (2020). Correzioni di stazione per il calcolo della Magnitudo Locale in Italia. Rapporti Tecnici INGV, 413 — [link](https://doi.org/10.13127/rpt/413)

#### Come l’INGV trova un terremoto, in pochi minuti

*Le basi* · [leggi l’articolo](contenuti/articoli/come-si-trova-un-terremoto.mdx)

- INGV — «La localizzazione automatica degli eventi sismici sbarca anche sul web», blog INGVterremoti, 11 giugno 2019 — [link](https://ingvterremoti.com/2019/06/11/la-localizzazione-automatica-sbarca-anche-sul-web/)
- INGV — «Notifica errata del sistema di localizzazione automatica di un evento nel basso Lazio, 17 febbraio 2025», blog INGVterremoti — [link](https://ingvterremoti.com/2025/02/17/notifica-errata-del-sistema-di-localizzazione-automatica-di-un-evento-nel-basso-lazio-17-febbraio-2025/)
- INGV — «1985-2025: 40 anni del Bollettino Sismico Italiano», blog INGVterremoti, 16 giugno 2025 — [link](https://ingvterremoti.com/2025/06/16/1985-2025-40-anni-del-bollettino-sismico-italiano/)
- INGV, Sezione di Pisa (2019). I numeri del terremoto, a cura di S. Cianetti e altri (determinazione dell’epicentro) — [link](https://www.pi.ingv.it/flipbook/Terremoti/files/basic-html/page10.html)
- BSI Working Group (2015). Bollettino Sismico Italiano (BSI). INGV — [link](https://doi.org/10.13127/bsi)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — [link](https://doi.org/10.13127/ISIDE)
- USGS — At what depth do earthquakes occur? What is the significance of the depth? — [link](https://www.usgs.gov/faqs/what-depth-do-earthquakes-occur-what-significance-depth)
- USGS — Why do so many earthquakes occur at a depth of 10km? — [link](https://www.usgs.gov/faqs/why-do-so-many-earthquakes-occur-a-depth-10km)
- Mazza, S. e altri (2012). AIDA – Seismic data acquisition, processing, storage and distribution at the National Earthquake Center, INGV. Annals of Geophysics, 55(4) — [link](https://doi.org/10.4401/ag-6145)
- Michelini, A. e altri (2016). The Italian National Seismic Network and the earthquake and tsunami monitoring and surveillance systems. Advances in Geosciences, 43 — [link](https://doi.org/10.5194/adgeo-43-31-2016)
- Marchetti, A. e altri (2016). The Italian Seismic Bulletin: strategies, revised pickings and locations of the central Italy seismic sequence. Annals of Geophysics, 59 — [link](https://doi.org/10.4401/ag-7169)

#### La profondità conta

*Le basi* · [leggi l’articolo](contenuti/articoli/la-profondita-conta.mdx)

- INGV, Osservatorio Vesuviano — Bollettino di sorveglianza Campi Flegrei, marzo 2025 — [link](https://www.ov.ingv.it/index.php/monitoraggio-e-infrastrutture/bollettini-tutti/bollett-mensili-cf/anno-2025-3/1754-bollettino-mensile-campi-flegrei-2025-03/file)
- INGV — Campi Flegrei: il terremoto del 13 marzo 2025 (Md 4.4) e il punto sul bradisismo, blog INGVterremoti, 14 marzo 2025 — [link](https://ingvterremoti.com/2025/03/14/campi-flegrei-il-terremoto-del-13-marzo-2025-md-4-4-e-il-punto-sul-bradisismo/)
- Dipartimento della Protezione Civile — Decreto del Ministro del 13 marzo 2025, mobilitazione del Servizio nazionale per i Campi Flegrei — [link](https://www.protezionecivile.gov.it/static/d5fcd92d365ec2605106c80e0b191e17/dm-del-13-marzo-2025-mobilitazione-snpc-campi-flegrei.pdf)
- INGV — Hai Sentito Il Terremoto, evento 41908352 (Campi Flegrei, 13 marzo 2025): intensità per comune — [link](https://e.hsit.it/41908352/index.html)
- INGV — Evento sismico di magnitudo ML 4.2 (Mw 4.2) in provincia di Cosenza, 29 novembre 2024, blog INGVterremoti — [link](https://ingvterremoti.com/2024/11/29/mangone42/)
- INGV — Terremoto Mw 4.1, 2 km E Mangone (CS), 29 novembre 2024: pagina dell’evento (Bollettino Sismico Italiano) — [link](https://terremoti.ingv.it/event/40949681)
- INGV — Hai Sentito Il Terremoto, evento 40949681 (Mangone, 29 novembre 2024): intensità per comune — [link](https://e.hsit.it/40949681/index.html)
- INGV — Il terremoto del 2 giugno 2026 (Mw 6.1, ML 6.2) e l’attenuazione delle onde sismiche nelle zone di subduzione, blog INGVterremoti, 17 giugno 2026 — [link](https://ingvterremoti.com/2026/06/17/il-terremoto-del-2-giugno-2026-mw-6-1-ml-6-2-e-lattenuazione-delle-onde-sismiche-nelle-zone-di-subduzione/)
- INGV, Osservatorio Vesuviano e Regione Molise — Cos’è il terremoto? (quaderno divulgativo) — [link](https://www.ov.ingv.it/ov/doc/terremoti.pdf)
- USGS — At what depth do earthquakes occur? What is the significance of the depth? — [link](https://www.usgs.gov/faqs/what-depth-do-earthquakes-occur-what-significance-depth)
- USGS — Determining the Depth of an Earthquake — [link](https://www.usgs.gov/programs/earthquake-hazards/determining-depth-earthquake)
- INGV — Terremoti profondi nel Mar Tirreno: caratteristiche e risentimento, blog INGVterremoti, 10 marzo 2026 — [link](https://ingvterremoti.com/2026/03/10/terremoti-profondi-nel-mar-tirreno-caratteristiche-e-risentimento/)
- USGS — Earthquake Magnitude, Energy Release, and Shaking Intensity — [link](https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity)
- Allen, T. I., Wald, D. J. e Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3), 409–433 — [link](https://doi.org/10.1007/s10950-012-9278-7)
- Pasolini, C., Albarello, D., Gasperini, P., D’Amico, V. e Lolli, B. (2008). The Attenuation of Seismic Intensity in Italy, Part II: Modeling and Validation. Bulletin of the Seismological Society of America, 98(2), 692–708 — [link](https://doi.org/10.1785/0120070021)
- Gomez-Capera, A. A., Santulin, M., D’Amico, M., D’Amico, V., Locati, M., Meletti, C. e Varini, E. (2024). Macroseismic intensity attenuation models calibrated in Mw for Italy. Bulletin of Earthquake Engineering, 22(3), 795–843 — [link](https://doi.org/10.1007/s10518-023-01822-8)
- Carletti, F. e Gasperini, P. (2003). Lateral variations of seismic intensity attenuation in Italy. Geophysical Journal International, 155(3), 839–856 — [link](https://doi.org/10.1111/j.1365-246X.2003.02073.x)
- Sbarra, P., Burrato, P., Tosi, P., Vannoli, P., De Rubeis, V. e Valensise, G. (2019). Inferring the depth of pre-instrumental earthquakes from macroseismic intensity data: a case-history from Northern Italy. Scientific Reports, 9, 15583 — [link](https://doi.org/10.1038/s41598-019-51966-4)

#### Effetti di sito: perché due case vicine tremano in modo diverso

*Le basi* · [leggi l’articolo](contenuti/articoli/effetti-di-sito.mdx)

- Dipartimento della Protezione Civile — «Microzonazione sismica», rischio sismico, attività — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/microzonazione-sismica/)
- Gruppo di lavoro MS (2008). Indirizzi e criteri per la microzonazione sismica. Conferenza delle Regioni e delle Province autonome e Dipartimento della Protezione Civile, Roma — [link](https://www.protezionecivile.gov.it/en/pubblicazione/indirizzi-e-criteri-la-microzonazione-sismica-0/)
- Ministero delle Infrastrutture e dei Trasporti — D.M. 17 gennaio 2018, «Aggiornamento delle Norme tecniche per le costruzioni», Gazzetta Ufficiale n. 42 del 20 febbraio 2018, S.O. n. 8, §3.2.2 e §3.2.3 — [link](https://www.gazzettaufficiale.it/eli/id/2018/02/20/18A00716/sg)
- Regio decreto 18 aprile 1909, n. 193, norme tecniche e igieniche per le costruzioni nei Comuni colpiti dal terremoto del 28 dicembre 1908 (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1909-04-18;193)
- Commissario straordinario per la ricostruzione sisma 2016 — Ordinanza n. 24 del 12 maggio 2017, studi di microzonazione sismica di III livello — [link](https://sisma2016.gov.it/wp-content/uploads/2017/05/Ordinanza-24-del-12-maggio-2017.pdf)
- EMERSITO Working Group (2016). Rapporto preliminare sulle attività svolte dal gruppo operativo EMERSITO a seguito del terremoto di Amatrice Mw 6.0 (24 agosto 2016, Italia centrale). INGV — [link](https://doi.org/10.5281/zenodo.151655)
- Lanzano, G., Luzi, L., Russo, E., Felicetta, C., D’Amico, M. C., Sgobba, S. & Pacor, F. (2018). Engineering Strong Motion Database (ESM) flatfile. INGV — [link](https://doi.org/10.13127/esm/flatfile.1.0)
- Luzi, L., Lanzano, G., Felicetta, C., D’Amico, M. C., Russo, E., Sgobba, S., Pacor, F. & ORFEUS Working Group 5 (2020). Engineering Strong Motion Database (ESM), version 2.0. INGV — [link](https://doi.org/10.13127/esm.2)
- Galli, P. e altri (2009). Il terremoto aquilano del 6 aprile 2009: rilievo macrosismico, effetti di superficie ed implicazioni sismotettoniche. Il Quaternario, 22(2) — [link](https://amq.aiqua.it/index.php/amq/article/view/303)
- Di Giulio, G. e altri (2011). Local variability of the ground shaking during the 2009 L’Aquila earthquake (April 6, 2009 — Mw 6.3): the case study of Onna and Monticchio villages. Bulletin of Earthquake Engineering, 9(3) — [link](https://doi.org/10.1007/s10518-011-9243-9)
- Cantore, L., Rovelli, A. & Calderoni, G. (2017). Separation of source and site effects in ground motions recorded in the village of Onna during aftershocks of the 2009 April 6, Mw 6.1 L’Aquila earthquake. Geophysical Journal International, 210(1). Testo integrale ad accesso aperto su Earth-prints (INGV), handle 2122/11553 — [link](https://doi.org/10.1093/gji/ggx135)
- Mele, G., Rovelli, A., Fodarella, A. & Mancini, M. (2020). Site effects of Onna during the 2009 L’Aquila (Central Italy) seismic sequence: constraints on bedrock depth and 1D local velocity structure from aftershock seismograms. Bulletin of the Seismological Society of America, 110(2) — [link](https://doi.org/10.1785/0120180344)
- Bindi, D., Pacor, F., Luzi, L., Puglia, R., Massa, M., Ameri, G. & Paolucci, R. (2011). Ground motion prediction equations derived from the Italian strong motion database. Bulletin of Earthquake Engineering, 9(6). Versione dell’autore ad accesso aperto su Earth-prints (INGV), handle 2122/7515 — [link](https://doi.org/10.1007/s10518-011-9313-z)
- Priolo, E. e altri (2020). Seismological analyses of the seismic microzonation of 138 municipalities damaged by the 2016–2017 seismic sequence in Central Italy. Bulletin of Earthquake Engineering, 18(12) — [link](https://doi.org/10.1007/s10518-019-00652-x)
- Zhu, C., Cotton, F., Kawase, H., Haendel, A., Pilz, M. & Nakano, K. (2022). How well can we predict earthquake site response so far? Site-specific approaches. Earthquake Spectra, 38(2) — [link](https://doi.org/10.1177/87552930211060859)

#### Foreshock: le scosse che si riconoscono solo dopo

*Le basi* · [leggi l’articolo](contenuti/articoli/foreshock.mdx)

- Amato, A. (INGV) — Alcune riflessioni in caso di una sequenza sismica come quella di Sora-Balsorano del 7 novembre 2019. Blog INGVterremoti, 11 novembre 2019 — [link](https://ingvterremoti.com/2019/11/11/alcune-riflessioni-in-caso-di-una-sequenza-sismica-come-quella-di-sora-balsorano-del-7-novembre-2019/)
- INGVterremoti — L’inizio e la fine della sequenza sismica dell’Aquila, 9 novembre 2014 — [link](https://ingvterremoti.com/2014/11/09/linizio-e-la-fine-della-sequenza-sismica-dellaquila/)
- INGVterremoti — Speciale 2014, un anno di terremoti, 9 febbraio 2015 (la sequenza del Pollino nel 2014) — [link](https://ingvterremoti.com/2015/02/09/speciale-2014-un-anno-di-terremoti/)
- INGV — Catalogo dei terremoti, servizio FDSN: scosse di magnitudo 3 o più entro 25 km dall’Aquila, ottobre 2008 – 6 aprile 2009 (consultato il 28 novembre 2026) — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&orderby=time-asc&starttime=2008-10-01&endtime=2009-04-06T02:00:00&minmag=3.0&lat=42.35&lon=13.38&maxradiuskm=25)
- INGV — Catalogo dei terremoti, servizio FDSN: scosse di magnitudo 5,4 o più in Italia centrale, agosto–ottobre 2016 (consultato il 28 novembre 2026) — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&orderby=time-asc&starttime=2016-08-01&endtime=2016-10-31&minmag=5.4&lat=42.8&lon=13.2&maxradiuskm=40)
- INGV — Catalogo dei terremoti, servizio FDSN: scosse di magnitudo 2 o più entro 20 km dall’epicentro di Amatrice, 1–24 agosto 2016 (consultato il 28 novembre 2026) — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&orderby=time-asc&starttime=2016-08-01&endtime=2016-08-24T01:36:00&minmag=2.0&lat=42.6983&lon=13.2335&maxradiuskm=20)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto: cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- USGS — What is the probability that an earthquake is a foreshock to a larger earthquake? — [link](https://www.usgs.gov/faqs/what-probability-earthquake-a-foreshock-a-larger-earthquake)
- USGS — Catalogo ComCat, servizio FDSN: terremoti di magnitudo 6,5 o più al largo del Giappone, 1–12 marzo 2011 (consultato il 28 novembre 2026) — [link](https://earthquake.usgs.gov/fdsnws/event/1/query?format=csv&starttime=2011-03-01&endtime=2011-03-12&minmagnitude=6.5&minlatitude=35&maxlatitude=41&minlongitude=140&maxlongitude=146)
- Jordan, T. H., Chen, Y.-T., Gasparini, P., Madariaga, R., Main, I., Marzocchi, W., Papadopoulos, G., Sobolev, G., Yamaoka, K. e Zschau, J. (ICEF, 2011). Operational Earthquake Forecasting. State of Knowledge and Guidelines for Utilization. Rapporto della commissione internazionale nominata dalla Protezione Civile; pubblicato su Annals of Geophysics, 54(4), doi 10.4401/ag-5350 — [link](https://rischi.protezionecivile.gov.it/static/b263aeefdd6803efac719b5a4131b912/ICEF_FinalReport_enpdf.pdf)
- Marzocchi, W. e Zhuang, J. (2011). Statistics between mainshocks and foreshocks in Italy and Southern California. Geophysical Research Letters, 38(9), L09310 — [link](https://doi.org/10.1029/2011GL047165)
- Trugman, D. T. e Ross, Z. E. (2019). Pervasive Foreshock Activity Across Southern California. Geophysical Research Letters, 46(15), 8772–8781 — [link](https://doi.org/10.1029/2019GL083725)
- van den Ende, M. P. A. e Ampuero, J.-P. (2020). On the Statistical Significance of Foreshock Sequences in Southern California. Geophysical Research Letters, 47(3), e2019GL086224 — [link](https://doi.org/10.1029/2019GL086224)
- Mignan, A. (2014). The debate on the prognostic value of earthquake foreshocks: A meta-analysis. Scientific Reports, 4, 4099 — [link](https://doi.org/10.1038/srep04099)
- McLaskey, G. C. (2019). Earthquake Initiation From Laboratory Observations and Implications for Foreshocks. Journal of Geophysical Research: Solid Earth, 124(12), 12882–12904 — [link](https://doi.org/10.1029/2019JB018363)
- Kato, A., Obara, K., Igarashi, T., Tsuruoka, H., Nakagawa, S. e Hirata, N. (2012). Propagation of Slow Slip Leading Up to the 2011 Mw 9.0 Tohoku-Oki Earthquake. Science, 335(6069), 705–708 — [link](https://doi.org/10.1126/science.1215141)
- Gulia, L. e Wiemer, S. (2019). Real-time discrimination of earthquake foreshocks and aftershocks. Nature, 574, 193–199 — [link](https://doi.org/10.1038/s41586-019-1606-4)
- Gulia, L., Wiemer, S. e Vannucci, G. (2020). Pseudoprospective Evaluation of the Foreshock Traffic-Light System in Ridgecrest and Implications for Aftershock Hazard Assessment. Seismological Research Letters, 91(5), 2828–2842 — [link](https://doi.org/10.1785/0220190307)
- Dascher-Cousineau, K., Lay, T. e Brodsky, E. E. (2020). Two Foreshock Sequences Post Gulia and Wiemer (2019). Seismological Research Letters, 91(5), 2843–2850 — [link](https://doi.org/10.1785/0220200082)
- Gulia, L. e Wiemer, S. (2021). Comment on “Two Foreshock Sequences Post Gulia and Wiemer (2019)”. Seismological Research Letters, 92(5), 3251–3258 — [link](https://doi.org/10.1785/0220200428)
- Dascher-Cousineau, K., Lay, T. e Brodsky, E. E. (2021). Reply to “Comment on ‘Two Foreshock Sequences Post Gulia and Wiemer (2019)’”. Seismological Research Letters, 92(5), 3259–3264 — [link](https://doi.org/10.1785/0220210059)
- van der Elst, N. J. (2021). B-Positive: A Robust Estimator of Aftershock Magnitude Distribution in Transiently Incomplete Catalogs. Journal of Geophysical Research: Solid Earth, 126(2), e2020JB021027 — [link](https://doi.org/10.1029/2020JB021027)
- Gulia, L., Wiemer, S., Biondini, E., Enescu, B. e Vannucci, G. (2024). Improving the Foreshock Traffic Light Systems for Real-Time Discrimination Between Foreshocks and Aftershocks. Seismological Research Letters, 95(6), 3579–3592 — [link](https://doi.org/10.1785/0220240163)
- Spassiani, I., Falcone, G., Murru, M. e Marzocchi, W. (2023). Operational Earthquake Forecasting in Italy: validation after 10 yr of operativity. Geophysical Journal International, 234(3), 2501–2518 — [link](https://doi.org/10.1093/gji/ggad256)

#### Gli sciami sismici

*Le basi* · [leggi l’articolo](contenuti/articoli/gli-sciami-sismici.mdx)

- INGV — Glossario del blog INGVterremoti, voci «Sciame sismico» e «Sequenza sismica» — [link](https://ingvterremoti.com/glossario/)
- INGV — Sequenza nel Pollino: aggiornamento e approfondimento, blog INGVterremoti, 28 agosto 2012 — [link](https://ingvterremoti.com/2012/08/28/sequenza-nel-pollino-aggiornamento-e-approfondimento/)
- INGV — Speciale terremoti Pollino: storia e attualità, blog INGVterremoti, 4 ottobre 2012 — [link](https://ingvterremoti.com/2012/10/04/speciale-terremoti-pollino-storia-e-attualita/)
- Passarelli, L., Faenza, L., Todesco, M. e Zaccarelli, L. (INGV) — Terremoti in sciame: viaggio nel cuore del Pollino per svelare i misteri della Terra, blog INGVterremoti, 29 luglio 2025 — [link](https://ingvterremoti.com/2025/07/29/terremoti-in-sciame-viaggio-nel-cuore-del-pollino-per-svelare-i-misteri-della-terra/)
- INGV — Evento sismico del 9 novembre 2022 Ml 5.7 (Mw 5.5) al largo della costa marchigiana pesarese, blog INGVterremoti — [link](https://ingvterremoti.com/2022/11/09/evento-sismico-del-09-novembre-2022-ml-5-7-mw-5-5-al-largo-della-costa-marchigiana-pesarese/)
- Amato, A. (INGV) — Alcune riflessioni in caso di una sequenza sismica come quella di Sora-Balsorano del 7 novembre 2019. Blog INGVterremoti, 11 novembre 2019 — [link](https://ingvterremoti.com/2019/11/11/alcune-riflessioni-in-caso-di-una-sequenza-sismica-come-quella-di-sora-balsorano-del-7-novembre-2019/)
- Amato, A. (INGV) — Sequenza sismica in provincia di Fermo, 4-10 maggio 2020. Blog INGVterremoti, 10 maggio 2020 — [link](https://ingvterremoti.com/2020/05/10/sequenza-sismica-in-provincia-di-fermo-4-10-maggio-2020/)
- INGV — Catalogo dei terremoti, servizio web FDSN (scosse di magnitudo 2 o più nelle due aree del grafico; consultato il 6 dicembre 2026) — [link](https://webservices.ingv.it/fdsnws/event/1/)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto: cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Masi, A., Mucciarelli, M., Chiauzzi, L., Camassi, R., Loperte, G. e Santarsiero, G. (2014). Emergency preparedness activities performed during an evolving seismic swarm: the experience of the Pollino (southern Italy) sequence. Bollettino di Geofisica Teorica ed Applicata, 55(3), 665–682, doi 10.4430/bgta0115 — [link](https://bgo.ogs.it/provapage.php?id_articolo=635)
- Passarelli, L., Hainzl, S., Cesca, S. e altri (2015). Aseismic transient driving the swarm-like seismic sequence in the Pollino range, Southern Italy. Geophysical Journal International, 201(3), 1553–1567 — [link](https://doi.org/10.1093/gji/ggv111)
- Cheloni, D., D’Agostino, N., Selvaggi, G. e altri (2017). Aseismic transient during the 2010–2014 seismic swarm: evidence for longer recurrence of M ≥ 6.5 earthquakes in the Pollino gap (Southern Italy)? Scientific Reports, 7, 576 — [link](https://doi.org/10.1038/s41598-017-00649-z)
- Vidale, J. E. e Shearer, P. M. (2006). A survey of 71 earthquake bursts across southern California: Exploring the role of pore fluid pressure fluctuations and aseismic slip as drivers. Journal of Geophysical Research: Solid Earth, 111(B5) — [link](https://doi.org/10.1029/2005JB004034)
- Hainzl, S. e Ogata, Y. (2005). Detecting fluid signals in seismicity data through statistical earthquake modeling. Journal of Geophysical Research: Solid Earth, 110(B5) — [link](https://doi.org/10.1029/2004JB003247)
- Shapiro, S. A., Huenges, E. e Borm, G. (1997). Estimating the crust permeability from fluid-injection-induced seismic emission at the KTB site. Geophysical Journal International, 131(2), F15–F18 — [link](https://doi.org/10.1111/j.1365-246X.1997.tb01215.x)
- Ross, Z. E., Cochran, E. S., Trugman, D. T. e Smith, J. D. (2020). 3D fault architecture controls the dynamism of earthquake swarms. Science, 368(6497), 1357–1361 — [link](https://doi.org/10.1126/science.abb0779)

#### Quando il terreno diventa liquido

*Le basi* · [leggi l’articolo](contenuti/articoli/quando-il-terreno-diventa-liquido.mdx)

- Cinti, F. R. e De Martini, P. M. (INGV) — I terremoti dell’Emilia 2012, l’effetto della liquefazione e le conoscenze sismiche pregresse, blog INGVterremoti, 6 giugno 2014 — [link](https://ingvterremoti.com/2014/06/06/i-terremoti-dellemilia-2012-leffetto-della-liquefazione-e-le-conoscenze-sismiche-pregresse/)
- INGV — Catalogo dei Forti Terremoti in Italia, versione 4 (CFTI4Med, Guidoboni e altri, 2007; la versione attuale è CFTI5Med), scheda del terremoto del 17 novembre 1570, Ferrara — [link](https://storing.ingv.it/cfti/cfti4/quakes/00755.html)
- Regione Emilia-Romagna e Dipartimento della Protezione Civile, gruppo di lavoro sugli effetti di liquefazione dei terremoti del 20 e 29 maggio 2012 — Primo rapporto sugli effetti della liquefazione osservati a S. Carlo, frazione di S. Agostino (Provincia di Ferrara), Bologna, 25 giugno 2012 — [link](https://ambiente.regione.emilia-romagna.it/it/geologia/sismica/liquefazione-gruppo-di-lavoro/rapporto_sancarlo.pdf/@@download/file)
- Commissione tecnica per la microzonazione sismica — Microzonazione sismica. Linee guida per la gestione del territorio in aree interessate da liquefazione (LQ), versione 1.0, Roma, 2017 (Dipartimento della Protezione Civile) — [link](https://rischi.protezionecivile.gov.it/static/2d6aec4cd40798596dc0ffd9cb06a293/linee-guida-la-gestione-del-territorio-aree-interessate-da-fenomeni-di-liquefazione.pdf)
- Dipartimento della Protezione Civile — Microzonazione sismica — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/microzonazione-sismica/)
- Decreto ministeriale 17 gennaio 2018, Aggiornamento delle «Norme tecniche per le costruzioni», Gazzetta Ufficiale n. 42 del 20 febbraio 2018, paragrafo 7.11.3.4 (stabilità nei confronti della liquefazione) — [link](https://www.gazzettaufficiale.it/eli/id/2018/02/20/18A00716/sg)
- USGS Earthquake Hazards Program — What are the Effects of Earthquakes? (sezione sulla liquefazione, da Hays, W. W., a cura di, 1981, USGS Professional Paper 1240-B) — [link](https://www.usgs.gov/programs/earthquake-hazards/what-are-effects-earthquakes)
- Emergeo Working Group (2013). Liquefaction phenomena associated with the Emilia earthquake sequence of May–June 2012 (Northern Italy). Natural Hazards and Earth System Sciences, 13, 935–947 — [link](https://doi.org/10.5194/nhess-13-935-2013)
- Papathanassiou, G., Caputo, R. e Rapti-Caputo, D. (2012). Liquefaction phenomena along the paleo-Reno River caused by the May 20, 2012, Emilia (northern Italy) earthquake. Annals of Geophysics, 55(4) — [link](https://doi.org/10.4401/ag-6147)
- Caputo, R., Poli, M. E., Minarelli, L., Rapti, D., Sboras, S., Stefani, M. e Zanferrari, A. (2016). Palaeoseismological evidence for the 1570 Ferrara earthquake, Italy. Tectonics, 35, 1423–1445 — [link](https://doi.org/10.1002/2016TC004238)
- Martino, S., Prestininzi, A. e Romeo, R. W. (2014). Earthquake-induced ground failures in Italy from a reviewed database. Natural Hazards and Earth System Sciences, 14, 799–814 — [link](https://doi.org/10.5194/nhess-14-799-2014)
- Martino, S. (2017). Earthquake-induced landslides in Italy: from the distribution of effects to the hazard mapping. Italian Journal of Engineering Geology and Environment, Special Issue 1, 53–67, doi 10.4408/IJEGE.2017-01.O-04 — [link](https://rosa.uniroma1.it/engineering_geology_environment/article/view/908)
- Quigley, M. C., Bastin, S. e Bradley, B. A. (2013). Recurrent liquefaction in Christchurch, New Zealand, during the Canterbury earthquake sequence. Geology, 41(4), 419–422 — [link](https://doi.org/10.1130/G33944.1)
- Fasano, G., De Sarno, D., Bilotta, E. e Flora, A. (2019). Design of horizontal drains for the mitigation of liquefaction risk. Soils and Foundations, 59(5), 1537–1551 — [link](https://doi.org/10.1016/j.sandf.2019.07.004)

#### Frane e terremoti

*Le basi* · [leggi l’articolo](contenuti/articoli/frane-e-terremoti.mdx)

- INGV — Terremoto Mw 6,5 del 30 ottobre 2016, ore 07:40 italiane, 4 km a nord-est di Norcia (PG), catalogo dei terremoti (altre scosse della sequenza dal servizio web FDSN, consultato l’8 dicembre 2026) — [link](https://terremoti.ingv.it/event/8863681)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Epicentri e magnitudo della mappa — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- ISPRA — Annuario dei dati ambientali 2017, capitolo 15 «Pericolosità geologiche», indicatore «Effetti ambientali dei terremoti» — [link](https://www.isprambiente.gov.it/files2018/pubblicazioni/stato-ambiente/annuario/15_Pericolositgeologiche_2017_finale.pdf)
- ISPRA — IFFI, Inventario dei Fenomeni Franosi in Italia (pagina del progetto) — [link](https://www.isprambiente.gov.it/it/progetti/cartella-progetti-in-corso/suolo-e-territorio-1/iffi-inventario-dei-fenomeni-franosi-in-italia)
- ISPRA — IdroGEO, piattaforma sul dissesto idrogeologico in Italia (frane dell’IFFI e mappe di pericolosità dei PAI) — [link](https://idrogeo.isprambiente.it/app/)
- CNR-IRPI — Il terremoto di magnitudo Mw 6,0 del 24 agosto 2016 e la sequenza sismica in atto (pagina web, 2016) — [link](https://www.irpi.cnr.it/en/terremoto-centro-italia-magnitudo-6-del-24-agosto-2016/)
- Dipartimento della Protezione Civile — In caso di terremoto — [link](https://www.protezionecivile.gov.it/it/approfondimento/in-caso-di-terremoto/)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto: cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Dipartimento della Protezione Civile — Rischio meteo-idro: sei preparato? (sezione «In caso di frana») — [link](https://rischi.protezionecivile.it/it/meteo-idro/sei-preparato/)
- Martino, S., Prestininzi, A. e Romeo, R. W. (2014). Earthquake-induced ground failures in Italy from a reviewed database. Natural Hazards and Earth System Sciences, 14, 799–814 (catalogo CEDIT; dati della mappa) — [link](https://doi.org/10.5194/nhess-14-799-2014)
- Martino, S. (2017). Earthquake-induced landslides in Italy: from the distribution of effects to the hazard mapping. Italian Journal of Engineering Geology and Environment, Special Issue 1, 53–67, doi 10.4408/IJEGE.2017-01.O-04 — [link](https://rosa.uniroma1.it/engineering_geology_environment/article/view/908)
- Romeo, S., Di Matteo, L., Melelli, L., Cencetti, C., Dragoni, W., Fredduzzi, A. e De Rosa, P. (2017). The Sasso Pizzuto landslide dam and seismically induced rockfalls along the Nera River gorge (Central Italy). Geophysical Research Abstracts, 19, EGU2017-18831 — [link](https://meetingorganizer.copernicus.org/EGU2017/EGU2017-18831.pdf)
- Song, C., Yu, C., Li, Z., Utili, S., Frattini, P., Crosta, G. e Peng, J. (2022). Triggering and recovery of earthquake accelerated landslides in Central Italy revealed by satellite radar observations. Nature Communications, 13, 7278 — [link](https://doi.org/10.1038/s41467-022-35035-5)
- Famiglietti, N. A. e altri (2024). Landslide Mapping in Calitri (Southern Italy) Using New Multi-Temporal InSAR Algorithms Based on Permanent and Distributed Scatterers. Remote Sensing, 16(9), 1610 — [link](https://doi.org/10.3390/rs16091610)
- Keefer, D. K. (1984). Landslides caused by earthquakes. Geological Society of America Bulletin, 95(4), 406–421 — [link](https://doi.org/10.1130/0016-7606%281984%2995%3C406:LCBE%3E2.0.CO;2)
- Jibson, R. W. (1994). Using landslides for paleoseismic analysis. In Obermeier, S. F. e Jibson, R. W. (a cura di), Using ground-failure features for paleoseismic analysis. USGS Open-File Report 94-663 — [link](https://doi.org/10.3133/ofr94663)
- Jibson, R. W., Harp, E. L. e Michael, J. A. (1998). A method for producing digital probabilistic seismic landslide hazard maps: an example from the Los Angeles, California, area. USGS Open-File Report 98-113 — [link](https://doi.org/10.3133/ofr98113)
- Jibson, R. W. (1987). Summary of research on the effects of topographic amplification of earthquake shaking on slope stability. USGS Open-File Report 87-268 — [link](https://doi.org/10.3133/ofr87268)
- Graziani, L., Maramai, A. e Tinti, S. (2006). A revision of the 1783–1784 Calabrian (southern Italy) tsunamis. Natural Hazards and Earth System Sciences, 6, 1053–1060 — [link](https://doi.org/10.5194/nhess-6-1053-2006)

#### Tsunami nel Mediterraneo

*Le basi* · [leggi l’articolo](contenuti/articoli/tsunami-nel-mediterraneo.mdx)

- INGV — ASMI, Archivio Storico Macrosismico Italiano: terremoto del 28 dicembre 1908, Stretto di Messina (parametri dal CPTI15, effetti dal CFTI5Med e da altri studi) — [link](https://emidius.mi.ingv.it/ASMI/event/19081228_0420_000)
- Maramai, A., Graziani, L. e Brizuela, B. (2019). Italian Tsunami Effects Database (ITED), versione 1.0. INGV (dati della mappa) — [link](https://doi.org/10.13127/tsunami/ited.1.0)
- Maramai, A., Graziani, L. e Brizuela, B. (2021). Italian Tsunami Effects Database (ITED): The First Database of Tsunami Effects Observed Along the Italian Coasts. Frontiers in Earth Science, 9, 596044 — [link](https://doi.org/10.3389/feart.2021.596044)
- Maramai, A., Graziani, L. e Brizuela, B. (2019). Euro-Mediterranean Tsunami Catalogue (EMTC), versione 2.0. INGV — [link](https://doi.org/10.13127/tsunami/emtc.2.0)
- CAT-INGV, Centro Allerta Tsunami — Tsunamis in Italy — [link](https://cat.ingv.it/en/tsunami-hazard/tsunamis-in-italy)
- INGVterremoti — Il maremoto del 28 dicembre 1908 in Calabria e Sicilia (28 dicembre 2020) — [link](https://ingvterremoti.com/2020/12/28/il-maremoto-del-28-dicembre-1908-in-calabria-e-sicilia/)
- INGV (2020). Terremoti e Maremoti. Come conoscerli e ridurre i rischi, 3ª edizione, pp. 29–43 — [link](https://ingvterremoti.com/wp-content/uploads/2021/06/LibroTerremotiMaremoti-INGV-1.pdf)
- CAT-INGV — Che cos’è lo tsunami? — [link](https://cat.ingv.it/it/capire-e-difendersi/capire-gli-tsunami/che-cos-e-lo-tsunami)
- CAT-INGV — La dinamica degli tsunami — [link](https://cat.ingv.it/it/capire-e-difendersi/capire-gli-tsunami/la-dinamica-degli-tsunami)
- USGS, Pacific Coastal and Marine Science Center — Life of a Tsunami — [link](https://www.usgs.gov/centers/pcmsc/life-tsunami)
- Direttiva del Presidente del Consiglio dei Ministri 17 febbraio 2017, Istituzione del Sistema d’Allertamento nazionale per i Maremoti generati da sisma (SiAM), Gazzetta Ufficiale n. 128 del 5 giugno 2017 — [link](https://www.gazzettaufficiale.it/eli/id/2017/06/05/17A03755/sg)
- Dipartimento della Protezione Civile — Indicazioni per l’aggiornamento delle pianificazioni di protezione civile per il rischio maremoto (decreto del Capo Dipartimento del 2 ottobre 2018), §§ 1–3 — [link](https://www.protezionecivile.gov.it/static/0d78a388122669d46d9a7df0a09cc562/Indicazioni_per_l_aggiornamento_pianificazione.pdf)
- Dipartimento della Protezione Civile — Indicazioni per il rischio maremoto, Allegato 1: metodo per le zone di allertamento — [link](https://www.protezionecivile.gov.it/static/ad979b18c9e104b6d3aea330a6cf1b4f/Allegato_1_alle_Indicazioni_operative.pdf)
- Dipartimento della Protezione Civile — Indicazioni per il rischio maremoto, Allegato 4: segnaletica di emergenza — [link](https://www.protezionecivile.gov.it/static/e775a3f0fb570b8b2bf4a73a61d8de60/Allegato_4___Segnaletica_di_emergenza_per_il_rischio_Maremoto.pdf)
- Dipartimento della Protezione Civile, Io non rischio — Maremoto, cosa fare — [link](https://iononrischio.protezionecivile.gov.it/it/preparati/maremoto/cosa-fare/)
- CAT-INGV — Cosa fare in caso di tsunami: durante l’evento — [link](https://cat.ingv.it/it/capire-e-difendersi/cosa-fare-in-caso-di-tsunami/durante-l-evento)
- CAT-INGV — I livelli d’allerta — [link](https://cat.ingv.it/it/l-allerta-tsunami/messaggi-d-allerta/livelli-di-allerta)
- CAT-INGV — Advisory (allerta arancione) — [link](https://cat.ingv.it/it/l-allerta-tsunami/messaggi-d-allerta/advisory-allerta-arancione)
- CAT-INGV — 06.02.2023 - Turchia e Siria (in aggiornamento), allerta tsunami WATCH per terremoto M 7.9 — [link](https://cat.ingv.it/it/media-e-documenti/news-it/379-06-02-2023-turchia-allerta-tsunami-watch-per-terremoto-m-7-9)
- INGVterremoti — Nuovi sviluppi del Centro Allerta Tsunami a tre anni dal terremoto in Turchia del 6 febbraio 2023 (6 febbraio 2026) — [link](https://ingvterremoti.com/2026/02/06/nuovi-sviluppi-del-centro-allerta-tsunami-a-tre-anni-dal-terremoto-in-turchia-del-6-febbraio-2023/)
- INGVterremoti — Premiato il sistema INGV per la previsione probabilistica degli tsunami (25 novembre 2026) — [link](https://ingvterremoti.com/2026/11/25/premiato-il-sistema-ingv-per-la-previsione-probabilistica-degli-tsunami/)
- CAT-INGV — Tsunami alert: Watch level (red) in Greece and Turkey, no alert for Italy (30 ottobre 2020) — [link](https://cat.ingv.it/en/media-and-documents/news-en/218-tsunami-alert-watch-level-red-in-greece-and-turkey-no-alert-for-italy)
- Dogan, G. G. e altri (2021). The 30 October 2020 Aegean Sea Tsunami: Post-Event Field Survey Along Turkish Coast. Pure and Applied Geophysics, 178, 785–812 — [link](https://doi.org/10.1007/s00024-021-02693-3)
- CAT-INGV — Stromboli, 4 dicembre 2022: tsunami sì o tsunami no? — [link](https://cat.ingv.it/it/media-e-documenti/news-it/371-stromboli-4-dicembre-2022-tsunami-si-o-tsunami-no)
- Direttiva del Ministro per la Protezione civile e le Politiche del mare del 12 febbraio 2026 (proroga della sperimentazione di IT-alert per maremoto e Stromboli al 31 dicembre 2026) — [link](https://www.protezionecivile.gov.it/en/normativa/direttiva-ministro-pcpm-12-febbraio-2026-0/)
- ISPRA — Sistema nazionale di allerta maremoti - SiAM — [link](https://www.isprambiente.gov.it/it/servizi/sistema-nazionale-di-allerta-maremoti-1)
- INGV — TSUNAMI \| Installate le prime boe in grado di monitorare i maremoti nel Mediterraneo (nota stampa, settembre 2025) — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/note-stampa/tsunami-installate-prime-boe)
- ISPRA — Consegnato al Comune di Minturno il riconoscimento Tsunami Ready (25 ottobre 2024) — [link](https://www.isprambiente.gov.it/it/archivio/notizie-e-novita-normative/notizie-ispra/2024/10/consegnato-al-comune-di-minturno-il-riconoscimento-tsunami-ready)
- CAT-INGV — Palmi è Tsunami Ready! (settembre 2026) — [link](https://cat.ingv.it/it/media-e-documenti/news-it/529-palmi-e-tsunami-ready)
- IOC-UNESCO, Tsunami Programme — North-Eastern Atlantic and Mediterranean (NEAM) — [link](https://tsunami.ioc.unesco.org/en/neam?Itemid=497&id=246&option=com_content&view=article)
- Basili, R., Brizuela, B., Herrero, A. e altri (2021). The Making of the NEAM Tsunami Hazard Model 2018 (NEAMTHM18). Frontiers in Earth Science, 8, 616594 — [link](https://doi.org/10.3389/feart.2020.616594)
- Tonini, R., Di Manna, P., Lorito, S. e altri (2021). Testing Tsunami Inundation Maps for Evacuation Planning in Italy. Frontiers in Earth Science, 9, 628061 — [link](https://doi.org/10.3389/feart.2021.628061)
- Tinti, S., Graziani, L., Brizuela, B., Maramai, A. e Gallazzi, S. (2012). Applicability of the Decision Matrix of North Eastern Atlantic, Mediterranean and connected seas Tsunami Warning System to the Italian tsunamis. Natural Hazards and Earth System Sciences, 12, 843–857 — [link](https://doi.org/10.5194/nhess-12-843-2012)
- Behrens, J., Løvholt, F., Jalayer, F. e altri (2021). Probabilistic Tsunami Hazard and Risk Analysis: A Review of Research Gaps. Frontiers in Earth Science, 9, 628772 — [link](https://doi.org/10.3389/feart.2021.628772)
- George, J., Ketcheson, D. I. e LeVeque, R. J. (2020). Shoaling on Steep Continental Slopes: Relating Transmission and Reflection Coefficients to Green’s Law. Pure and Applied Geophysics, 177, 1659–1674 — [link](https://doi.org/10.1007/s00024-019-02316-y)
- Graziani, L., Maramai, A. e Tinti, S. (2006). A revision of the 1783–1784 Calabrian (southern Italy) tsunamis. Natural Hazards and Earth System Sciences, 6, 1053–1060 — [link](https://doi.org/10.5194/nhess-6-1053-2006)
- Tinti, S., Manucci, A., Pagnoni, G., Armigliato, A. e Zaniboni, F. (2005). The 30 December 2002 landslide-induced tsunamis in Stromboli: sequence of the events reconstructed from the eyewitness accounts. Natural Hazards and Earth System Sciences, 5, 763–775 — [link](https://doi.org/10.5194/nhess-5-763-2005)
- Billi, A., Funiciello, R., Minelli, L. e altri (2008). On the cause of the 1908 Messina tsunami, southern Italy. Geophysical Research Letters, 35, L06301 — [link](https://doi.org/10.1029/2008GL033251)
- Favalli, M., Boschi, E., Mazzarini, F. e Pareschi, M. T. (2009). Seismic and landslide source of the 1908 Straits of Messina tsunami (Sicily, Italy). Geophysical Research Letters, 36, L16304 — [link](https://doi.org/10.1029/2009GL039135)
- Schambach, L., Grilli, S. T., Tappin, D. R., Gangemi, M. D. e Barbaro, G. (2020). New simulations and understanding of the 1908 Messina tsunami for a dual seismic and deep submarine mass failure source. Marine Geology, 421, 106093 — [link](https://doi.org/10.1016/j.margeo.2019.106093)
- Argnani, A. e Pino, N. A. (2023). The 1908 Messina Straits Earthquake: Cornerstones and the Need to Step Forward. Seismological Research Letters, 94, 557–561 — [link](https://doi.org/10.1785/0220220355)
- Pino, N. A. (2022). Brief communication: The crucial assessment of possible significant vertical movements preceding the 28 December 1908, Mw = 7.1, Messina Straits earthquake. Natural Hazards and Earth System Sciences, 22, 3787–3792 — [link](https://doi.org/10.5194/nhess-22-3787-2022)

#### Previsione operativa: probabilità che cambiano ogni giorno

*Le basi* · [leggi l’articolo](contenuti/articoli/la-previsione-operativa.mdx)

- INGV, Centro Pericolosità Sismica — Pericolosità sismica a breve termine (pagina web, letta il 28 dicembre 2026) — [link](https://cps.ingv.it/it/pericolosita-sismica/pericolosita-sismica-a-breve-termine)
- Gruppo di Lavoro INGV sul terremoto in centro Italia (2017). Relazione sullo stato delle conoscenze sulla sequenza sismica in centro Italia 2016-2017 (aggiornamento al 2 febbraio 2017), pp. 48-50. Numeri della figura — [link](https://doi.org/10.5281/zenodo.267984)
- INGV — Terremoto Mw 6,5 del 30 ottobre 2016, catalogo dei terremoti (altre scosse della sequenza dal servizio web FDSN, consultato il 28 dicembre 2026) — [link](https://terremoti.ingv.it/event/8863681)
- Dipartimento della Protezione Civile — Pericolosità sismica a breve termine: riunione con INGV e Regioni (15 febbraio 2023) — [link](https://www.protezionecivile.gov.it/it/notizia/pericolosita-sismica-breve-termine-riunione-con-ingv-e-regioni/)
- Jordan, T. H. e altri, commissione ICEF (2011). Operational Earthquake Forecasting. State of Knowledge and Guidelines for Utilization. Annals of Geophysics, 54(4), doi 10.4401/ag-5350 (letto nella versione sul sito della Protezione Civile) — [link](https://rischi.protezionecivile.gov.it/static/b263aeefdd6803efac719b5a4131b912/ICEF_FinalReport_enpdf.pdf)
- USGS — Aftershock Forecast Overview (pagina web, letta il 28 dicembre 2026) — [link](https://earthquake.usgs.gov/data/oaf/overview.php)
- GeoNet, Earth Sciences New Zealand — Earthquake forecasts (pagina web, letta il 28 dicembre 2026) — [link](https://www.geonet.org.nz/earthquake/forecast/)
- Spassiani, I., Falcone, G., Murru, M. e Marzocchi, W. (2023). Operational Earthquake Forecasting in Italy: validation after 10 yr of operativity. Geophysical Journal International, 234(3), 2501–2518 — [link](https://doi.org/10.1093/gji/ggad256)
- Marzocchi, W., Taroni, M. e Falcone, G. (2017). Earthquake forecasting during the complex Amatrice-Norcia seismic sequence. Science Advances, 3(9), e1701239 — [link](https://doi.org/10.1126/sciadv.1701239)
- Mizrahi, L., Dallo, I., van der Elst, N. J. e altri (2024). Developing, Testing, and Communicating Earthquake Forecasts: Current Practices and Future Directions. Reviews of Geophysics, 62, e2023RG000823 — [link](https://doi.org/10.1029/2023RG000823)
- Savadori, L., Ronzani, P., Sillari, G., Di Bucci, D. e Dolce, M. (2022). Communicating Seismic Risk Information: The Effect of Risk Comparisons on Risk Perception Sensitivity. Frontiers in Communication, 7, 743172 — [link](https://doi.org/10.3389/fcomm.2022.743172)
- Crescimbene, M. e altri (2026). Managing scientific uncertainty in operational earthquake forecasting: A Delphi-mix approach to expert consensus and risk governance in Italy. International Journal of Disaster Risk Reduction, 143, 106300 (letto solo il riassunto) — [link](https://doi.org/10.1016/j.ijdrr.2026.106300)
- Wang, K. e Rogers, G. C. (2014). Earthquake Preparedness Should Not Fluctuate on a Daily or Weekly Basis. Seismological Research Letters, 85(3), 569–571 (letta solo la parte iniziale) — [link](https://doi.org/10.1785/0220130195)
- Jordan, T. H., Marzocchi, W., Michael, A. J. e Gerstenberger, M. C. (2014). Operational Earthquake Forecasting Can Enhance Earthquake Preparedness. Seismological Research Letters, 85(5), 955–959 (letta solo la parte iniziale) — [link](https://doi.org/10.1785/0220140143)
- Sabelli, C. (2026). Capire se sappiamo prevedere i terremoti è difficile. Scienza in rete, 5 gennaio 2026 (per la dichiarazione della direttrice del Centro Pericolosità Sismica) — [link](https://www.scienzainrete.it/articoli/capire-sappiamo-prevedere-terremoti-difficile/)

#### Perché l’Italia trema

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/perche-l-italia-trema.mdx)

- INGV — Catalogo dei terremoti (servizio FDSN), richiesta usata per il grafico della sezione Ionio-Tirreno: terremoti di magnitudo 2,5 o più, 2005-2025 (licenza CC BY 4.0) — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&orderby=time-asc&limit=20000&starttime=2005-01-01&endtime=2026-01-01&minmag=2.5&minlat=37&maxlat=41.5&minlon=13&maxlon=18)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Dati della mappa dei terremoti forti, elaborazione di Quake Italia — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Rovida, A., Locati, M., Camassi, R., Lolli, B. e Gasperini, P. (2020). The Italian earthquake catalogue CPTI15. Bulletin of Earthquake Engineering, 18(7) — [link](https://doi.org/10.1007/s10518-020-00818-y)
- INGV — FAQ, domande frequenti sui terremoti (sezioni «Dove avvengono i terremoti in Italia?» e mappa di pericolosità), blog INGVterremoti — [link](https://ingvterremoti.com/faq/faq-domande-frequenti-sui-terremoti/)
- INGV — Evento sismico del 2 giugno 2026 (ML 6.2, Mw 6.1) e i terremoti profondi nel mar Tirreno, blog INGVterremoti, 2 giugno 2026 — [link](https://ingvterremoti.com/2026/06/02/evento-sismico-del-2-giugno-2026-ml-6-2-mw-6-1-e-i-terremoti-profondi-nel-mar-tirreno/)
- INGV — Terremoti profondi nel Mar Tirreno: caratteristiche e risentimento, blog INGVterremoti, 10 marzo 2026 — [link](https://ingvterremoti.com/2026/03/10/terremoti-profondi-nel-mar-tirreno-caratteristiche-e-risentimento/)
- INGV — Terremoto profondo nel Mar Tirreno nella notte tra 26 e 27 ottobre 2023, blog INGVterremoti, 27 ottobre 2023 — [link](https://ingvterremoti.com/2023/10/27/terremoto-profondo-nel-mar-tirreno-nella-notte-tra-26-e-27-ottobre-2023/)
- P. Vannoli e M. Tiberti (INGV), Il terremoto del 7 ottobre 2019, Mw 4.0 in provincia di Catanzaro: approfondimento geologico, blog INGVterremoti, 9 ottobre 2019 — [link](https://ingvterremoti.com/2019/10/09/il-terremoto-del-7-ottobre-2019-mw-4-0-in-provincia-di-catanzaro-approfondimento-geologico/)
- INGV — GPS e faglie attive: Daniele Cheloni premiato dall’Associazione per la Geofisica «Licio Cernobori», blog INGVterremoti, 6 dicembre 2014 — [link](https://ingvterremoti.com/2014/12/06/gps-e-faglie-attive-daniele-cheloni-premiato-dallassociazione-per-la-geofisica-licio-cernobori/)
- C. Piromallo e N. A. Pino (INGV), L’età della subduzione e la condizione di sforzo controllano la sismicità intermedia e profonda, blog INGVterremoti, 16 dicembre 2022 — [link](https://ingvterremoti.com/2022/12/16/leta-della-subduzione-e-la-condizione-di-sforzo-controllano-la-sismicita-intermedia-e-profonda/)
- Cimini, G. B., Marchetti, A. e Silvestri, M. (2016). L’esperimento Sardinia Passive Array (SPA). INGV, Rapporti tecnici n. 334 — [link](https://collane-editoriali.ingv.it/index.php/rt/article/view/368)
- Danciu, L., Giardini, D., Weatherill, G. e altri (2024). The 2020 European Seismic Hazard Model: overview and results. Natural Hazards and Earth System Sciences, 24, 3049–3073 (modello ESHM20 dell’EFEHR) — [link](https://doi.org/10.5194/nhess-24-3049-2024)
- Frohlich, C. (1987). Kiyoo Wadati and early research on deep focus earthquakes: Introduction to Special Section on Deep and Intermediate Focus Earthquakes. Journal of Geophysical Research, 92(B13), 13777–13788 — [link](https://doi.org/10.1029/JB092iB13p13777)
- Caputo, M., Panza, G. F. e Postpischl, D. (1970). Deep structure of the Mediterranean Basin. Journal of Geophysical Research, 75(26), 4919–4923 — [link](https://doi.org/10.1029/JB075i026p04919)
- Selvaggi, G. e Chiarabba, C. (1995). Seismicity and P-wave velocity image of the southern Tyrrhenian subduction zone. Geophysical Journal International, 121(3), 818–826 — [link](https://doi.org/10.1111/j.1365-246X.1995.tb06441.x)
- D’Agostino, N., Giuliani, R., Mattone, M. e Bonci, L. (2001). Active crustal extension in the central Apennines (Italy) inferred from GPS measurements in the interval 1994–1999. Geophysical Research Letters, 28(10), 2121–2124 — [link](https://doi.org/10.1029/2000GL012462)
- Devoti, R., D’Agostino, N., Serpelloni, E. e altri (2017). A combined velocity field of the Mediterranean region. Annals of Geophysics, 60(2), S0215 — [link](https://doi.org/10.4401/ag-7059)
- Nocquet, J.-M. (2012). Present-day kinematics of the Mediterranean: a comprehensive overview of GPS results. Tectonophysics, 579, 220–242 — [link](https://doi.org/10.1016/j.tecto.2012.03.037)
- Le Breton, E., Handy, M. R., Molli, G. e Ustaszewski, K. (2017). Post-20 Ma motion of the Adriatic plate: new constraints from surrounding orogens and implications for crust-mantle decoupling. Tectonics, 36(12), 3135–3154 — [link](https://doi.org/10.1002/2016TC004443)
- Malinverno, A. e Ryan, W. B. F. (1986). Extension in the Tyrrhenian Sea and shortening in the Apennines as result of arc migration driven by sinking of the lithosphere. Tectonics, 5(2), 227–245 — [link](https://doi.org/10.1029/TC005i002p00227)
- Chiarabba, C. e Palano, M. (2017). Progressive migration of slab break-off along the southern Tyrrhenian plate boundary: constraints for the present day kinematics. Journal of Geodynamics, 105, 51–61 — [link](https://doi.org/10.1016/j.jog.2017.01.006)
- Maesano, F. E., Tiberti, M. M. e Basili, R. (2017). The Calabrian Arc: three-dimensional modelling of the subduction interface. Scientific Reports, 7, 8887 — [link](https://doi.org/10.1038/s41598-017-09074-8)
- Cheloni, D., D’Agostino, N. e Selvaggi, G. (2014). Interseismic coupling, seismic potential, and earthquake recurrence on the southern front of the Eastern Alps (NE Italy). Journal of Geophysical Research: Solid Earth, 119, 4448–4468 — [link](https://doi.org/10.1002/2014JB010954)
- Nappi, R., Gaudiosi, G., Alessio, G., De Lucia, M. e Porfido, S. (2017). The environmental effects of the 1743 Salento earthquake (Apulia, southern Italy): a contribution to seismic hazard assessment of the Salento Peninsula. Natural Hazards, 86, 295–324 — [link](https://doi.org/10.1007/s11069-016-2548-x)

#### L’Appennino che si allarga

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/appennino-che-si-allarga.mdx)

- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo dei terremoti del 1703, del 1915, del 1997 e del 2009 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Scheda della sequenza 1702-1703 — [link](https://doi.org/10.6092/ingv.it-cfti5)
- INGV — Terremoto Mw 6,5 del 30 ottobre 2016, 4 km a nord-est di Norcia (PG), catalogo dei terremoti (altre scosse della sequenza dal servizio web FDSN, consultato il 12 dicembre 2026) — [link](https://terremoti.ingv.it/event/8863681)
- Dipartimento della Protezione Civile — Terremoto Abruzzo 2009 — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-abruzzo-2009/)
- Dipartimento della Protezione Civile — Terremoto Centro Italia 2016 — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-centro-italia-2016/)
- INGV, DISS — Estimating Earthquake Magnitude of Seismogenic Sources (come il DISS stima la magnitudo massima di una sorgente) — [link](https://diss.ingv.it/behind-the-scenes/magnitude-estimation)
- Serpelloni, E., Cavaliere, A., Martelli, L. e altri (2022). Surface Velocities and Strain-Rates in the Euro-Mediterranean Region From Massive GPS Data Processing. Frontiers in Earth Science, 10, 907897 (velocità GPS della figura, licenza CC BY 4.0) — [link](https://doi.org/10.3389/feart.2022.907897)
- Devoti, R., D’Agostino, N., Serpelloni, E. e altri (2017). A combined velocity field of the Mediterranean region. Annals of Geophysics, 60(2), S0215 — [link](https://doi.org/10.4401/ag-7059)
- D’Agostino, N., Giuliani, R., Mattone, M. e Bonci, L. (2001). Active crustal extension in the central Apennines (Italy) inferred from GPS measurements in the interval 1994–1999. Geophysical Research Letters, 28(10), 2121–2124 — [link](https://doi.org/10.1029/2000GL012462)
- D’Agostino, N., Mantenuto, S., D’Anastasio, E. e altri (2011). Evidence for localized active extension in the central Apennines (Italy) from global positioning system observations. Geology, 39(4), 291–294 — [link](https://doi.org/10.1130/G31796.1)
- D’Agostino, N. (2014). Complete seismic release of tectonic strain and earthquake recurrence in the Apennines (Italy). Geophysical Research Letters, 41, 1155–1162 — [link](https://doi.org/10.1002/2014GL059230)
- Roberts, G. P. e Michetti, A. M. (2004). Spatial and temporal variations in growth rates along active normal fault systems: an example from The Lazio–Abruzzo Apennines, central Italy. Journal of Structural Geology, 26, 339–376 — [link](https://doi.org/10.1016/S0191-8141%2803%2900103-2)
- Carafa, M. M. C., Galvani, A., Di Naccio, D. e altri (2020). Partitioning the Ongoing Extension of the Central Apennines (Italy): Fault Slip Rates and Bulk Deformation Rates From Geodetic and Stress Data. Journal of Geophysical Research: Solid Earth, 125, e2019JB018956 — [link](https://doi.org/10.1029/2019JB018956)
- Cinti, F. R., Pantosti, D., De Martini, P. M. e altri (2011). Evidence for surface faulting events along the Paganica fault prior to the 6 April 2009 L’Aquila earthquake (central Italy). Journal of Geophysical Research, 116, B07308 — [link](https://doi.org/10.1029/2010JB007988)
- Galli, P., Messina, P., Peronace, E. e altri (2023). Paleoseismic evidence of five magnitude 7 earthquakes on the Norcia fault system in the past 8,000 years (Central Italy). Frontiers in Earth Science, 11, 1188602 — [link](https://doi.org/10.3389/feart.2023.1188602)
- Silvani, F., Di Rita, F., Magri, D., Uda, L. e altri (2026). Late Pleistocene sedimentary, paleoenvironmental and tectonic evolution of the Colfiorito basin (central Italy). Quaternary Science Reviews, 392, 110276 — [link](https://doi.org/10.1016/j.quascirev.2026.110276)
- Cucci, L. e Tertulliani, A. (2015). The hydrological signature of a seismogenic source: coseismic hydrological changes in response to the 1915 Fucino (Central Italy) earthquake. Geophysical Journal International, 200, 1374–1388 — [link](https://doi.org/10.1093/gji/ggu448)
- Chiarabba, C. e Chiodini, G. (2013). Continental delamination and mantle dynamics drive topography, extension and fluid discharge in the Apennines. Geology, 41(6), 715–718 — [link](https://doi.org/10.1130/G33992.1)
- Chiaraluce, L., Di Stefano, R., Tinti, E. e altri (2017). The 2016 Central Italy Seismic Sequence: A First Look at the Mainshocks, Aftershocks, and Source Models. Seismological Research Letters, 88(3), 757–771 — [link](https://doi.org/10.1785/0220160221)
- Chiodini, G., Cardellini, C., Di Luccio, F. e altri (2020). Correlation between tectonic CO2 Earth degassing and seismicity is revealed by a 10-year record in the Apennines, Italy. Science Advances, 6, eabc2938 — [link](https://doi.org/10.1126/sciadv.abc2938)

#### Calabria e Sicilia: la placca che sprofonda

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/la-placca-che-sprofonda.mdx)

- INGV — Il terremoto del 2 giugno 2026 (Mw 6.1, ML 6.2) e l’attenuazione delle onde sismiche nelle zone di subduzione, blog INGVterremoti, 17 giugno 2026 — [link](https://ingvterremoti.com/2026/06/17/il-terremoto-del-2-giugno-2026-mw-6-1-ml-6-2-e-lattenuazione-delle-onde-sismiche-nelle-zone-di-subduzione/)
- INGV — Terremoto profondo nel Mar Tirreno nella notte tra 26 e 27 ottobre 2023, blog INGVterremoti, 27 ottobre 2023 — [link](https://ingvterremoti.com/2023/10/27/terremoto-profondo-nel-mar-tirreno-nella-notte-tra-26-e-27-ottobre-2023/)
- INGV — Esplorare il mantello terrestre mediante le sue discontinuità: nuove evidenze nel Mediterraneo centrale, blog INGVterremoti, 6 ottobre 2026 — [link](https://ingvterremoti.com/2026/10/06/esplorare-il-mantello-terrestre-mediante-le-sue-discontinuita-nuove-evidenze-nel-mediterraneo-centrale/)
- Amato, A. (INGV) — Il terremoto in Romania del 18 novembre 2026, M 5.4, e la sismicità profonda della Vrancea, blog INGVterremoti, 19 novembre 2026 — [link](https://ingvterremoti.com/2026/11/19/il-terremoto-in-romania-del-18-novembre-2026-m-5-4-e-la-sismicita-profonda-della-vrancea/)
- Piromallo, C. e Pino, N. A. (INGV) — L’età della subduzione e la condizione di sforzo controllano la sismicità intermedia e profonda, blog INGVterremoti, 16 dicembre 2022 — [link](https://ingvterremoti.com/2022/12/16/leta-della-subduzione-e-la-condizione-di-sforzo-controllano-la-sismicita-intermedia-e-profonda/)
- INGV — Catalogo dei terremoti (dati della figura, 2006-2025, licenza CC BY 4.0) — [link](https://terremoti.ingv.it/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- USGS — At what depth do earthquakes occur? What is the significance of the depth? — [link](https://www.usgs.gov/faqs/what-depth-do-earthquakes-occur-what-significance-depth)
- Caracciolo, C. H. (2021). Revisione della sismicità italiana degli anni ’30 del XX secolo. I parte. Casi particolari e una incursione negli anni precedenti. Quaderni di Geofisica, 168 (capitolo 7, sul terremoto del 1938, con le citazioni di Agamennone, di Caloi e dei giornali) — [link](https://doi.org/10.13127/qdg/168)
- Caloi, P. e Giorgi, M. (1951). Studio del terremoto delle isole Lipari del 13 aprile 1938. Annali di Geofisica, 4(1), 9–26 (letto il riassunto) — [link](https://doi.org/10.4401/ag-5888)
- Zhan, Z. (2020). Mechanisms and Implications of Deep Earthquakes. Annual Review of Earth and Planetary Sciences, 48, 147–174 (letto il riassunto) — [link](https://doi.org/10.1146/annurev-earth-053018-060314)
- Scarfì, L., Barberi, G., Barreca, G., Cannavò, F., Koulakov, I. e Patanè, D. (2018). Slab narrowing in the Central Mediterranean: the Calabro-Ionian subduction zone as imaged by high resolution seismic tomography. Scientific Reports, 8, 5178 — [link](https://doi.org/10.1038/s41598-018-23543-8)
- Neri, G., Orecchio, B., Scolaro, S. e Totaro, C. (2020). Major Earthquakes of Southern Calabria, Italy, Into the Regional Geodynamic Context. Frontiers in Earth Science, 8, 579846 — [link](https://doi.org/10.3389/feart.2020.579846)
- Faccenna, C., Molin, P., Orecchio, B. e altri (2011). Topography of the Calabria subduction zone (southern Italy): Clues for the origin of Mt. Etna. Tectonics, 30, TC1003 — [link](https://doi.org/10.1029/2010TC002694)
- Chiarabba, C. e Palano, M. (2017). Progressive migration of slab break-off along the southern Tyrrhenian plate boundary: constraints for the present day kinematics. Journal of Geodynamics, 105, 51–61 — [link](https://doi.org/10.1016/j.jog.2017.01.006)
- D’Agostino, N., D’Anastasio, E., Gervasi, A. e altri (2011). Forearc extension and slow rollback of the Calabrian Arc from GPS measurements. Geophysical Research Letters, 38, L17304 (letto il riassunto) — [link](https://doi.org/10.1029/2011GL048270)
- Peccerillo, A., De Astis, G., Faraone, D., Forni, F. e Frezzotti, M. L. (2013). Compositional variations of magmas in the Aeolian arc: implications for petrogenesis and geodynamics. Geological Society, London, Memoirs, 37, 491–510 — [link](https://doi.org/10.1144/M37.15)

#### Friuli e Alpi orientali: perché trema il Nord-Est

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/friuli-e-alpi-orientali.mdx)

- INGV — GPS e faglie attive: Daniele Cheloni premiato dall’Associazione per la Geofisica «Licio Cernobori», blog INGVterremoti, 6 dicembre 2014 — [link](https://ingvterremoti.com/2014/12/06/gps-e-faglie-attive-daniele-cheloni-premiato-dallassociazione-per-la-geofisica-licio-cernobori/)
- INGV — Il terremoto delle Alpi orientali del 25 gennaio 1348, blog INGVterremoti, 25 gennaio 2026 — [link](https://ingvterremoti.com/2026/01/25/il-terremoto-delle-alpi-orientali-del-25-gennaio-1348/)
- INGV — Il terremoto del 26 marzo 1511 al confine tra Italia e la Slovenia, di P. Burrato, V. Kastelic e P. Vannoli, blog INGVterremoti, 9 aprile 2014 — [link](https://ingvterremoti.com/2014/04/09/speciale-la-geologia-dei-terremoti-il-terremoto-del-26-marzo-1511-al-confine-tra-italia-e-la-slovenia/)
- INGV — FAQ, domande frequenti sui terremoti (mappa di pericolosità), blog INGVterremoti — [link](https://ingvterremoti.com/faq/faq-domande-frequenti-sui-terremoti/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo della tabella e della figura — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- INGV (2004). Modello di pericolosità sismica MPS04, la mappa di riferimento — [link](https://doi.org/10.13127/sh/mps04/ag)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1. INGV — [link](https://doi.org/10.13127/diss3.3.1)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia. INGV. Schede del 26 marzo 1511, 29 giugno 1873 e 18 ottobre 1936 — [link](https://storing.ingv.it/cfti/cfti5/quake.php?09858IT)
- OGS — Sistema di monitoraggio terrestre dell’Italia Nord Orientale, SMINO (consultato il 24 dicembre 2026) — [link](https://www.ogs.it/it/sistema-di-monitoraggio-terrestre-dellitalia-nord-orientale-smino)
- Cheloni, D., D’Agostino, N. e Selvaggi, G. (2014). Interseismic coupling, seismic potential, and earthquake recurrence on the southern front of the Eastern Alps (NE Italy). Journal of Geophysical Research: Solid Earth, 119, 4448-4468 (letto il riassunto) — [link](https://doi.org/10.1002/2014JB010954)
- D’Agostino, N., Cheloni, D., Mantenuto, S., Selvaggi, G., Michelini, A. e Zuliani, D. (2005). Strain accumulation in the southern Alps (NE Italy) and deformation at the northeastern boundary of Adria observed by CGPS measurements. Geophysical Research Letters, 32(19) (letto il riassunto) — [link](https://doi.org/10.1029/2005GL024266)
- Serpelloni, E. e altri (2022). Surface Velocities and Strain-Rates in the Euro-Mediterranean Region From Massive GPS Data Processing. Frontiers in Earth Science, 10, 907897 (anche per i dati della figura) — [link](https://doi.org/10.3389/feart.2022.907897)
- Anderlini, L. e altri (2020). New insights into active tectonics and seismogenic potential of the Italian Southern Alps from vertical geodetic velocities. Solid Earth, 11, 1681-1698 — [link](https://doi.org/10.5194/se-11-1681-2020)
- Peruzza, L. e altri (2022). An unusually productive microearthquake sequence brings new insights to the buried active thrust system of Montello (Southeastern Alps, Northern Italy). Frontiers in Earth Science, 10, 1044296 — [link](https://doi.org/10.3389/feart.2022.1044296)
- Grützner, C. e altri (2021). Holocene surface-rupturing earthquakes on the Dinaric Fault System, western Slovenia. Solid Earth, 12, 2211-2234 (anche per lo studio di Bavec e altri, 2013) — [link](https://doi.org/10.5194/se-12-2211-2021)
- Camassi, R., Castelli, V., Serpelloni, E. e Pondrelli, S. (2023). Reappraising the 25 February 1695 Asolano Earthquake. Seismological Research Letters, 95(1), 526-538 (letto il riassunto) — [link](https://doi.org/10.1785/0220230238)
- Slejko, D. (2019). Cosa abbiamo capito del terremoto del 1976 in Friuli? Bollettino di Geofisica Teorica ed Applicata, 60, supplemento 1, s57-s76 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0282_Slejko.pdf)

#### Le faglie nascoste sotto la Pianura Padana

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/faglie-nascoste-pianura-padana.mdx)

- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1. INGV. Sorgenti della figura e date di inserimento delle voci (dati letti dal servizio web ufficiale il 13 dicembre 2026) — [link](https://doi.org/10.13127/diss3.3.1)
- INGV, DISS — Composite Seismogenic Sources (definizione di sorgente composita) — [link](https://diss.ingv.it/basic-definitions/composite-seismogenic-sources)
- INGV, DISS — Estimating Earthquake Magnitude of Seismogenic Sources (come il DISS stima la magnitudo massima di una sorgente) — [link](https://diss.ingv.it/behind-the-scenes/magnitude-estimation)
- INGV — Terremoto Mw 5,8 del 20 maggio 2012, 7 km a nord-ovest di Finale Emilia (MO), catalogo dei terremoti (scossa del 29 maggio dal servizio web FDSN, consultato il 13 dicembre 2026) — [link](https://terremoti.ingv.it/event/772691)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo dei terremoti storici della pianura — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Cinti, F. R. e De Martini, P. M. (INGV) — I terremoti dell’Emilia 2012, l’effetto della liquefazione e le conoscenze sismiche pregresse, blog INGVterremoti, 6 giugno 2014 — [link](https://ingvterremoti.com/2014/06/06/i-terremoti-dellemilia-2012-leffetto-della-liquefazione-e-le-conoscenze-sismiche-pregresse/)
- Martelli, L. e Marziali, G. (2012). Terremoto 2012: geologia, rilievi agibilità, analisi dei danni. Regione Emilia-Romagna, Servizio Geologico, Sismico e dei Suoli (capitolo «Perché la pianura ha tremato») — [link](https://ambiente.regione.emilia-romagna.it/it/geologia/divulgazione/pubblicazioni/pdf/terremoto2012_WEB.pdf)
- ICHESE, Commissione internazionale sulla ricerca di idrocarburi e sismicità in Emilia (2014). Report on the Hydrocarbon Exploration and Seismicity in Emilia Region (copia della Regione Emilia-Romagna; conclusioni anche in italiano) — [link](https://mappegis.regione.emilia-romagna.it/gstatico/documenti/ICHESE/ICHESE_Report.pdf)
- Zaccarelli, L., Anselmi, M. e altri (INGV, 2021). Sperimentazione degli ILG nella concessione di «Mirandola»: relazione finale, anni di esercizio 2018-2019 (con la storia del Laboratorio Cavone) — [link](https://cms.ingv.it/images/Report_Cavone_finale_corretto.pdf)
- Burrato, P., Ciucci, F. e Valensise, G. (2003). An inventory of river anomalies in the Po Plain, Northern Italy: evidence for active blind thrust faulting. Annals of Geophysics, 46(5), 865–882 — [link](https://doi.org/10.4401/ag-3459)
- Burrato, P., Vannoli, P., Fracassi, U., Basili, R. e Valensise, G. (2012). Is blind faulting truly invisible? Tectonic-controlled drainage evolution in the epicentral area of the May 2012, Emilia-Romagna earthquake sequence (northern Italy). Annals of Geophysics, 55(4) — [link](https://doi.org/10.4401/ag-6182)
- Bignami, C., Burrato, P., Cannelli, V. e altri (2012). Coseismic deformation pattern of the Emilia 2012 seismic sequence imaged by Radarsat-1 interferometry. Annals of Geophysics, 55(4), 789–795 — [link](https://doi.org/10.4401/ag-6157)
- Govoni, A., Marchetti, A., De Gori, P. e altri (2014). The 2012 Emilia seismic sequence (Northern Italy): Imaging the thrust fault system by accurate aftershock location. Tectonophysics, 622, 44–55 — [link](https://doi.org/10.1016/j.tecto.2014.02.013)
- Lavecchia, G., de Nardis, R., Costa, G. e altri (2015). Was the Mirandola thrust really involved in the Emilia 2012 seismic sequence (northern Italy)? Implications on the likelihood of triggered seismicity effects. Bollettino di Geofisica Teorica ed Applicata, 56(4), 461–488 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0162_LAVECCHIA.pdf)
- Vannoli, P., Burrato, P. e Valensise, G. (2015). The Seismotectonics of the Po Plain (Northern Italy): Tectonic Diversity in a Blind Faulting Domain. Pure and Applied Geophysics, 172, 1105–1142 — [link](https://doi.org/10.1007/s00024-014-0873-0)
- Juanes, R., Jha, B., Hager, B. H. e altri (2016). Were the May 2012 Emilia-Romagna earthquakes induced? A coupled flow-geomechanics modeling assessment. Geophysical Research Letters, 43, 6891–6897 — [link](https://doi.org/10.1002/2016GL069284)
- Improta, L., Cirella, A., Pezzo, G., Molinari, I. e Piatanesi, A. (2023). Joint Inversion of Geodetic and Strong Motion Data for the 2012, Mw 6.1–6.0, May 20th and May 29th, Northern Italy Earthquakes: Source Models and Seismotectonic Interpretation. Journal of Geophysical Research: Solid Earth, 128, e2022JB026278 — [link](https://doi.org/10.1029/2022JB026278)

#### Lo Stretto di Messina e la Sicilia orientale

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/lo-stretto-di-messina-e-la-sicilia-orientale.mdx)

- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo e incertezze della tabella, terremoti della figura — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1. INGV. Parametri delle sorgenti citate e della figura — [link](https://doi.org/10.13127/diss3.3.1)
- Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 \[dati\]. INGV — [link](https://doi.org/10.13127/sh/mps04/ag)
- Dipartimento della Protezione Civile — Classificazione sismica (zone dei comuni: elenco aggiornato a maggio 2025) — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Regione Siciliana, Dipartimento della Protezione Civile, e Università degli Studi di Catania (2013). Microzonazione sismica, livello 1, Comune di Catania. Relazione illustrativa — [link](https://www.protezionecivilesicilia.it/tinymce/js/tinymce/source/rischio-sismico/ms_3907/CATANIA/Catania/Relazione%20illustrativa.pdf)
- Gruppo Nazionale per la Difesa dai Terremoti (GNDT), coordinatore M. Maugeri (2001). Scenari dettagliati e provvedimenti finalizzati alla prevenzione sismica nell’area urbana di Catania. Relazione sull’attività del primo anno — [link](https://emidius.mi.ingv.it/GNDT2/Att_scient/Pe2000_RelAnn/Maugeri/RelAnn_PE2000_Maugeri.pdf)
- D’Agostino, N. e Selvaggi, G. (2004). Crustal motion along the Eurasia-Nubia plate boundary in the Calabrian Arc and Sicily and active extension in the Messina Straits from GPS measurements. Journal of Geophysical Research, 109, B11402 — [link](https://doi.org/10.1029/2004JB002998)
- Mattia, M., Palano, M., Bruno, V. e Cannavò, F. (2009). Crustal motion along the Calabro-Peloritano Arc as imaged by twelve years of measurements on a dense GPS network. Tectonophysics, 476, 528–537 — [link](https://doi.org/10.1016/j.tecto.2009.06.006)
- Serpelloni, E., Bürgmann, R., Anzidei, M., Baldi, P., Mastrolembo Ventura, B. e Boschi, E. (2010). Strain accumulation across the Messina Straits and kinematics of Sicily and Calabria from GPS data and dislocation modeling. Earth and Planetary Science Letters, 298, 347–360 — [link](https://doi.org/10.1016/j.epsl.2010.08.005)
- Palano, M., Ferranti, L., Monaco, C. e altri (2012). GPS velocity and strain fields in Sicily and southern Calabria, Italy: Updated geodetic constraints on tectonic block interaction in the central Mediterranean. Journal of Geophysical Research, 117 (letto il riassunto) — [link](https://doi.org/10.1029/2012JB009254)
- Carafa, M. M. C., Kastelic, V., Bird, P., Maesano, F. E. e Valensise, G. (2018). A “Geodetic Gap” in the Calabrian Arc: Evidence for a Locked Subduction Megathrust? Geophysical Research Letters, 45, 1794–1804 (letto il riassunto) — [link](https://doi.org/10.1002/2017GL076554)
- Gambino, S., Barreca, G., Gross, F., Monaco, C., Krastel, S. e Gutscher, M.-A. (2021). Deformation Pattern of the Northern Sector of the Malta Escarpment (Offshore SE Sicily, Italy): Fault Dimension, Slip Prediction, and Seismotectonic Implications. Frontiers in Earth Science, 8, 594176 — [link](https://doi.org/10.3389/feart.2020.594176)
- Neri, G., Orecchio, B., Presti, D., Scolaro, S. e Totaro, C. (2021). Recent Seismicity in the Area of the Major, 1908 Messina Straits Earthquake, South Italy. Frontiers in Earth Science, 9, 667501 — [link](https://doi.org/10.3389/feart.2021.667501)
- Meschis, M., Roberts, G. P., Robertson, J. e altri (2022). Out of phase Quaternary uplift-rate changes reveal normal fault interaction, implied by deformed marine palaeoshorelines. Geomorphology, 416, 108432 — [link](https://doi.org/10.1016/j.geomorph.2022.108432)
- Barreca, G., Gross, F., Scarfì, L., Aloisi, M., Monaco, C. e Krastel, S. (2021). The Strait of Messina: Seismotectonics and the source of the 1908 earthquake. Earth-Science Reviews, 218, 103685 (letto il manoscritto degli autori) — [link](https://doi.org/10.1016/j.earscirev.2021.103685)
- Serpelloni, E., Cavaliere, A., Martelli, L. e altri (2022). Surface Velocities and Strain-Rates in the Euro-Mediterranean Region From Massive GPS Data Processing. Frontiers in Earth Science, 10, 907897 (velocità GPS della figura, licenza CC BY 4.0) — [link](https://doi.org/10.3389/feart.2022.907897)

#### Le faglie attive d’Italia

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/faglie-attive-d-italia.mdx)

- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1. INGV. Sorgenti della figura (dati letti dal servizio web ufficiale il 16 dicembre 2026) — [link](https://doi.org/10.13127/diss3.3.1)
- INGV, DISS — What is DISS? (che cos’è il DISS e le sue categorie di sorgenti) — [link](https://diss.ingv.it/about/what-is-diss)
- INGV, DISS — Individual Seismogenic Sources (definizione di sorgente individuale) — [link](https://diss.ingv.it/basic-definitions/individual-seismogenic-sources)
- INGV, DISS — Composite Seismogenic Sources (definizione di sorgente composita) — [link](https://diss.ingv.it/basic-definitions/composite-seismogenic-sources)
- INGV, DISS — Debated Seismogenic Sources (definizione di sorgente dibattuta) — [link](https://diss.ingv.it/basic-definitions/debated-seismogenic-sources)
- INGV, DISS — Estimating Earthquake Magnitude of Seismogenic Sources (da dove vengono le magnitudo delle sorgenti) — [link](https://diss.ingv.it/behind-the-scenes/magnitude-estimation)
- INGV, DISS — FAQ (la soglia di magnitudo 5,5, le forme sulla mappa, gli aggiornamenti) — [link](https://diss.ingv.it/help/faq)
- INGV, DISS — Documentation (storia delle versioni) — [link](https://diss.ingv.it/about/documentation)
- INGV, DISS — What’s new in DISS 3.3.1 (sorgenti aggiunte, tolte e riviste) — [link](https://diss.ingv.it/new-in-diss-3-3-1)
- ISPRA, Servizio Geologico d’Italia — ITHACA 2.0, Catalogo delle faglie capaci (pagina del progetto) — [link](https://www.isprambiente.gov.it/it/progetti/cartella-progetti-in-corso/suolo-e-territorio-1/ithaca-catalogo-delle-faglie-capaci)
- ITHACA Working Group (2024). ITHACA 2.0 – ITaly HAzard from CApable faults: a database of capable faults in Italy. Version 2.0, December 2026. Geological Survey of Italy, ISPRA (pagina «Descrizione e Disclaimer») — [link](https://ithaca.isprambiente.it/about.html)
- ISPRA, Servizio Geologico d’Italia (2022). ITHACA, Inventario delle faglie capaci in Italia. Guida alla consultazione e all’utilizzo — [link](https://sgi.isprambiente.it/ithacaweb/download/LLGG-ITHACA.pdf)
- Dipartimento della Protezione Civile e Conferenza delle Regioni e delle Province autonome (2015). Microzonazione sismica. Linee guida per la gestione del territorio in aree interessate da faglie attive e capaci (FAC), versione 1.0 — [link](https://www.protezionecivile.gov.it/it/pubblicazione/microzonazione-sismica--linee-guida-per-la-gestione-del-territorio-in-aree-interessate-da-faglie-attive-e-capaci--fac-/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Terremoti della figura, magnitudo ed errori degli epicentri — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Rovida, A., Locati, M., Camassi, R., Lolli, B. e Gasperini, P. (2020). The Italian earthquake catalogue CPTI15. Bulletin of Earthquake Engineering, 18(7), 2953–2984 — [link](https://doi.org/10.1007/s10518-020-00818-y)
- Maceroni, D., Falcucci, E., Gori, S., Galadini, F., Moro, M. e Saroli, M. (2021). Capable faults and seismogenic sources: assessing activity and seismogenic behavior for engineering practices. Cases from central Italy. Italian Journal of Engineering Geology and Environment, 1 (special issue), 127–137 — [link](https://rosa.uniroma1.it/engineering_geology_environment/article/view/1081)
- Valensise, G., Pantosti, D. e Basili, R. (2004). Seismology and tectonic setting of the 2002 Molise, Italy, earthquake. Earthquake Spectra, 20(S1), S23–S37 — [link](https://doi.org/10.1193/1.1756136)

#### La mappa di pericolosità, spiegata

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/la-mappa-di-pericolosita.mdx)

- INGV, Centro di Pericolosità Sismica — Pericolosità sismica di riferimento per il territorio nazionale (MPS04): mappe del valore centrale e dei percentili, descrizione dei dati — [link](https://zonesismiche.mi.ingv.it/)
- Stucchi, M., Meletti, C., Montaldo, V., Akinci, A., Faccioli, E., Gasperini, P., Malagnini, L. e Valensise, G. (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 \[dati\]. INGV. Dati della figura — [link](https://doi.org/10.13127/sh/mps04/ag)
- Gruppo di Lavoro MPS (2004). Redazione della mappa di pericolosità sismica prevista dall’Ordinanza PCM 3274 del 20 marzo 2003. Rapporto conclusivo per il Dipartimento della Protezione Civile, INGV, Milano-Roma, aprile 2004 — [link](https://zonesismiche.mi.ingv.it/documenti/rapporto_conclusivo.pdf)
- Meletti, C., Marzocchi, W., D’Amico, V., Lanzano, G., Luzi, L., Martinelli, F., Pace, B., Rovida, A., Taroni, M., Visini, F. e MPS19 Working Group (2022). MPS19 seismic hazard model of Italy results \[dati\]. Zenodo. Dati della figura — [link](https://doi.org/10.5281/zenodo.7032251)
- Meletti, C., Marzocchi, W., D’Amico, V., Lanzano, G., Luzi, L., Martinelli, F., Pace, B., Rovida, A., Taroni, M., Visini, F. e MPS19 Working Group (2021). The new Italian seismic hazard model (MPS19). Annals of Geophysics, 64(1), SE112 — [link](https://doi.org/10.4401/ag-8579)
- Decreto del Ministero delle Infrastrutture e dei Trasporti 17 gennaio 2018, Aggiornamento delle Norme tecniche per le costruzioni (GU n. 42 del 20 febbraio 2018, S.O. 8), paragrafi 3.2 e 3.2.2 — [link](https://www.gazzettaufficiale.it/eli/id/2018/02/20/18A00716/sg)
- Dipartimento della Protezione Civile — Decreto del Capo Dipartimento n. 1149 del 3 aprile 2026, criteri per i contributi alla prevenzione del rischio sismico (articolo 5, microzonazione sismica) — [link](https://www.protezionecivile.gov.it/static/a79ddb70fa521d1e8b3f72944391dd97/decreto-cd-n-1149-del-3-aprile-2026.pdf)
- Visini, F., Pace, B., Meletti, C., Marzocchi, W., Akinci, A., Azzaro, R. e altri (2021). Earthquake Rupture Forecasts for the MPS19 Seismic Hazard Model of Italy. Annals of Geophysics, 64(2), SE220 — [link](https://doi.org/10.4401/ag-8608)
- Lanzano, G., Luzi, L., D’Amico, V., Pacor, F., Meletti, C., Marzocchi, W., Rotondi, R. e Varini, E. (2020). Ground motion models for the new seismic hazard model of Italy (MPS19): selection for active shallow crustal regions and subduction zones. Bulletin of Earthquake Engineering, 18(8), 3487–3516 — [link](https://doi.org/10.1007/s10518-020-00850-y)
- Cito, P., Vitale, A. e Iervolino, I. (2024). Territorial exceedance of probabilistic seismic hazard from ShakeMap data. Scientific Reports, 14, 4840 — [link](https://doi.org/10.1038/s41598-024-55415-9)
- Mulargia, F., Stark, P. B. e Geller, R. J. (2017). Why is Probabilistic Seismic Hazard Analysis (PSHA) still used? Physics of the Earth and Planetary Interiors, 264, 63–75 — [link](https://doi.org/10.1016/j.pepi.2016.12.002)
- Sabelli, C. (2022). Il percorso a ostacoli della nuova mappa sismica italiana. Nature Italy, 30 giugno 2022 — [link](https://www.nature.com/articles/d43978-022-00082-5)
- Sabelli, C. (2023). La nuova mappa sismica dell’Italia torna al punto di partenza. Nature Italy, 19 maggio 2023 — [link](https://www.nature.com/articles/d43978-023-00073-0)
- Akinci, A., D’Amico, V., Taroni, M., Lanzano, G. e altri (2026). The Italian Seismic Hazard Model (ISHM): Objectives, Methodology, and Governance. Riassunto al convegno GNGTS 2026, sessione 2.1 — [link](https://gngts.ogs.it/wp-content/uploads/2026/Abstract/2.1_Abstracts_0102.pdf)
- Pasqualini, L. (2026). Terremoti, nel 2027 arriverà la nuova mappa di pericolosità sismica dell’Italia: aggiornerà quella del 2004. IlMeteo.net, 13 novembre 2026 — [link](https://www.ilmeteo.net/notizie/attualita/terremoti-nel-2027-arrivera-la-nuova-mappa-di-pericolosita-sismica-dell-italia-aggiornera-quella-del.html)

#### Le zone sismiche, spiegate

*L’Italia che trema* · [leggi l’articolo](contenuti/articoli/le-zone-sismiche.mdx)

- Dipartimento della Protezione Civile — Classificazione sismica: pagina con l’elenco dei comuni aggiornato a maggio 2025 (CC BY 4.0) e la tabella degli atti regionali al 31 maggio 2025 — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Dipartimento della Protezione Civile — «I bambini di San Giuliano» — [link](https://servizio-nazionale.protezionecivile.gov.it/static/c3af747c828efe603dd059eaf7d5a8aa/i-bambini-di-san-giuliano.pdf)
- Ordinanza del Presidente del Consiglio dei Ministri n. 3274 del 20 marzo 2003 (GU n. 105 dell’8 maggio 2003, S.O. 72): Allegato 1, criteri per le zone, e Allegato A, classificazione dei comuni (copie pubblicate dall’INGV) — [link](https://zonesismiche.mi.ingv.it/pcm3274.html)
- Gruppo di Lavoro istituito con decreto n. 4485 del 4 dicembre 2002 — Normativa tecnica per le costruzioni in zona sismica e connessa classificazione sismica del territorio nazionale. Documento esplicativo, 15 gennaio 2003 — [link](https://zonesismiche.mi.ingv.it/documenti/esplica.pdf)
- Ordinanza del Presidente del Consiglio dei Ministri n. 3519 del 28 aprile 2006, criteri generali per l’individuazione delle zone sismiche (GU n. 108 dell’11 maggio 2006) — [link](https://rischi.protezionecivile.gov.it/static/9b53084678011aa60f249f05e7e4d9ed/ordinanza-3519.pdf)
- Meletti, C. & Stucchi, M. (2009). Pericolosità sismica, normativa e zone sismiche nell’Aquilano. INGV, Sezione di Milano, 16 aprile 2009 — [link](https://zonesismiche.mi.ingv.it/documenti/Pericolo_aq_090416.pdf)
- Decreto del Presidente della Repubblica 6 giugno 2001, n. 380 (Testo unico dell’edilizia), articoli 93, 94 e 94-bis, testo vigente — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:2001-06-06;380)
- Decreto del Ministero delle Infrastrutture e dei Trasporti 17 gennaio 2018, Norme Tecniche per le Costruzioni (GU n. 42 del 20 febbraio 2018, S.O. 8), paragrafi 2.4, 3.2 e 7.0 — [link](https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf)
- Decreto del Ministro delle Infrastrutture 14 gennaio 2008, Norme Tecniche per le Costruzioni (GU n. 29 del 4 febbraio 2008, S.O. 30), Allegati A e B: la griglia di riferimento e i valori per le isole, a cui rimandano ancora le norme del 2018 — [link](https://www.gazzettaufficiale.it/eli/gu/2008/02/04/29/so/30/sg/pdf)
- Decreto-legge 28 aprile 2009, n. 39, convertito dalla legge 24 giugno 2009, n. 77, articoli 1-bis (norme tecniche dal 1° luglio 2009) e 11 (fondo per la prevenzione del rischio sismico) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2009-04-28;39)
- Decreto-legge 4 giugno 2013, n. 63, articolo 16 (detrazioni per gli interventi antisismici), testo vigente — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2013-06-04;63~art16)
- Regione Toscana — Azioni sismiche per la progettazione — [link](https://www.regione.toscana.it/-/azioni-sismiche-per-la-progettazione)
- Gruppo di Lavoro MPS: Stucchi, M., Meletti, C., Montaldo, V., Akinci, A., Faccioli, E., Gasperini, P., Malagnini, L. & Valensise, G. (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 \[dati\]. INGV — [link](https://doi.org/10.13127/sh/mps04/ag)
- Stucchi, M., Meletti, C., Montaldo, V., Crowley, H., Calvi, G. M. & Boschi, E. (2011). Seismic Hazard Assessment (2003–2009) for the Italian Building Code. Bulletin of the Seismological Society of America, 101(4), 1885–1911 — [link](https://doi.org/10.1785/0120100130)
- Meletti, C. e altri (2021). The new Italian seismic hazard model (MPS19). Annals of Geophysics, 64(1), SE112 — [link](https://doi.org/10.4401/ag-8579)
- Sabelli, C. (2022). Il percorso a ostacoli della nuova mappa sismica italiana. Nature Italy, 30 giugno 2022 — [link](https://www.nature.com/articles/d43978-022-00082-5)
- Dipartimento della Protezione Civile — Decreto del Capo Dipartimento n. 1149 del 3 aprile 2026, criteri per i contributi alla prevenzione del rischio sismico (articolo 5) — [link](https://www.protezionecivile.gov.it/static/a79ddb70fa521d1e8b3f72944391dd97/decreto-cd-n-1149-del-3-aprile-2026.pdf)
- Peruzza, L. & Pessina, V. (2016). Zone sismiche e pericolosità in Italia: dalle norme regionali alla comunicazione del rischio. Geologia tecnica & ambientale, 1/2016, 15–31 — [link](https://www.earth-prints.org/handle/2122/10366)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- ISTAT — Popolazione residente per comune al 1° gennaio 2025 (CC BY 4.0) — [link](https://demo.istat.it/app/?i=POS&l=it)

#### I grandi terremoti della storia d’Italia

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/grandi-terremoti-della-storia.mdx)

- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Dati dei grafici, elaborazione di Quake Italia — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- INGV — Descrizione del catalogo CPTI15 v4.0 (storia dei cataloghi parametrici, metodo Boxer, calibrazione delle magnitudo) — [link](https://emidius.mi.ingv.it/CPTI15-DBMI15/description_CPTI15.htm)
- Locati, M., Camassi, R., Rovida, A., Ercolani, E., Bernardini, F., Castelli, V. e altri (2022). Database Macrosismico Italiano (DBMI15), versione 4.0. INGV — [link](https://doi.org/10.13127/DBMI/DBMI15.4)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Schede dei terremoti del 1456, 1638, 1688, 1693, 1783, 1857, 1883, 1908, 1915, 1930, 1968 e 1976 — [link](https://doi.org/10.6092/ingv.it-cfti5)
- INGV — I terremoti del ’900: la «catastrofe sismica» del 28 dicembre 1908, blog INGVterremoti, 28 dicembre 2015 — [link](https://ingvterremoti.com/2015/12/28/i-terremoti-del-900-la-catastrofe-sismica-del-28-dicembre-1908/)
- Protezione Civile — Il terremoto e il maremoto di Messina e Reggio Calabria (1908) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-e-il-maremoto-di-messina-e-reggio-calabria/)
- Protezione Civile — Il terremoto del Belice (1968) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-del-belice/)
- Protezione Civile — Il terremoto del Friuli (1976) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-del-friuli/)
- Protezione Civile — Il terremoto dell’Irpinia (1980) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-dellirpinia/)
- Protezione Civile — Il terremoto di Umbria e Marche (1997) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-di-umbria-e-marche/)
- Protezione Civile — La tragedia di San Giuliano di Puglia (2002) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/la-tragedia-di-san-giuliano-di-puglia/)
- Protezione Civile — Il terremoto in Abruzzo (2009) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-abruzzo/)
- Protezione Civile — Il terremoto nel Nord Italia (2012) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-nel-nord-italia/)
- Protezione Civile — Terremoto Centro Italia 2016 — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-centro-italia-2016/)
- Guidoboni, E. e Valensise, G. (a cura di) (2013). L’Italia dei disastri. Dati e riflessioni sull’impatto degli eventi naturali 1861-2013. Bononia University Press. Scheda del libro sul portale CFTI dell’INGV — [link](https://cfti.ingv.it/collections/index.php/en/libri/144-l-italia-dei-disastri-dati-e-riflessioni-sull-impatto-degli-eventi-naturali-1861-2013-2013-1)
- Guidoboni, E., Ferrari, G., Tarabusi, G., Sgattoni, G., Comastri, A., Mariotti, D., Ciuccarelli, C., Bianchi, M. G. e Valensise, G. (2019). CFTI5Med, the new release of the catalogue of strong earthquakes in Italy and in the Mediterranean area. Scientific Data, 6, 80 — [link](https://doi.org/10.1038/s41597-019-0091-9)
- Rovida, A., Locati, M., Camassi, R., Lolli, B. e Gasperini, P. (2020). The Italian earthquake catalogue CPTI15. Bulletin of Earthquake Engineering, 18(7) — [link](https://doi.org/10.1007/s10518-020-00818-y)
- Camassi, R. (2004). Catalogues of historical earthquakes in Italy. Annals of Geophysics, 47(2/3), 645–657 — [link](https://doi.org/10.4401/ag-3329)

#### Come si ricostruisce un terremoto di 500 anni fa

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/come-si-ricostruisce-un-terremoto-di-500-anni-fa.mdx)

- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV). Osservazioni del terremoto del 25 febbraio 1695 e dei terremoti del 1456 e del 1461; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGV — DBMI15 versione 4.0, descrizione del database: come si scelgono gli studi, scrittura dei gradi e codici descrittivi, numero di osservazioni per terremoto — [link](https://emidius.mi.ingv.it/CPTI15-DBMI15/description_DBMI15.htm)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Epicentri, magnitudo e incertezze dei terremoti del 1695, del 1461 e del 1456; dati della figura — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- INGV — CPTI15 versione 4.0, descrizione del catalogo: localizzazione con il «metodo 0», magnitudo dagli effetti, incertezze minime e fisse — [link](https://emidius.mi.ingv.it/CPTI15-DBMI15/description_CPTI15.htm)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Scheda del terremoto del 25 febbraio 1695: fonti, effetti, località — [link](https://doi.org/10.6092/ingv.it-cfti5)
- INGV — ASMI, Archivio Storico Macrosismico Italiano: il terremoto del 25 febbraio 1695, cataloghi e studi a confronto — [link](https://emidius.mi.ingv.it/ASMI/event/16950225_0530_000)
- INGV — Database Fotografico Macrosismico, la scala Mercalli-Cancani-Sieberg (MCS) — [link](https://dfm.ingv.it/?page=scale.mcs)
- Rovida, A., Locati, M., Camassi, R., Lolli, B. e Gasperini, P. (2020). The Italian earthquake catalogue CPTI15. Bulletin of Earthquake Engineering, 18(7), 2953–2984 — [link](https://doi.org/10.1007/s10518-020-00818-y)
- Guidoboni, E., Ferrari, G., Tarabusi, G., Sgattoni, G., Comastri, A., Mariotti, D., Ciuccarelli, C., Bianchi, M. G. e Valensise, G. (2019). CFTI5Med, the new release of the catalogue of strong earthquakes in Italy and in the Mediterranean area. Scientific Data, 6, 80 — [link](https://doi.org/10.1038/s41597-019-0091-9)
- Camassi, R., Caracciolo, C. H., Castelli, V., Ercolani, E., Bernardini, F., Albini, P. e Rovida, A. (2012). Contributo INGV al WP2 del progetto HAREIA - Historical and Recent Earthquakes in Italy and Austria: Studio della sismicità storica del Friuli Venezia-Giulia, Veneto e Alto Adige. Rapporto finale, INGV, Bologna (lo studio da cui vengono i gradi del 1695 nel DBMI15)
- Camassi, R., Castelli, V., Serpelloni, E. e Pondrelli, S. (2023). Reappraising the 25 February 1695 Asolano Earthquake. Seismological Research Letters, 95(1), 526–538 (letto il riassunto) — [link](https://doi.org/10.1785/0220230238)
- Camassi, R. e Castelli, V. (2013). The curious case of the 1346 earthquake recorded only by very young chroniclers. Seismological Research Letters, 84(6), 1089–1097 (letto il riassunto) — [link](https://doi.org/10.1785/0220130063)

#### 1456, il terremoto dell’Italia centro-meridionale

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1456-italia-centro-meridionale.mdx)

- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV — [link](https://doi.org/10.6092/ingv.it-cfti5)
- INGV, CFTI5Med — Scheda della sequenza del dicembre 1456 (testimonianze, quattro aree di danno, vittime, effetti sull’ambiente) — [link](https://storing.ingv.it/cfti/cfti5/quake.php?B0413IT)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo e incertezze dei terremoti del 1456, 1688, 1693, 1857 e 1915 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del terremoto del 5 dicembre 1456 (studio di base: Meletti e altri, 1988); dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGV — ASMI, Archivio Storico Macrosismico Italiano: 5 dicembre 1456 (le magnitudo dei diversi cataloghi a confronto) — [link](https://emidius.mi.ingv.it/ASMI/event/14561205_0000_000)
- INGV — ASMI, Archivio Storico Macrosismico Italiano: 30 dicembre 1456 — [link](https://emidius.mi.ingv.it/ASMI/event/14561230_0820_000)
- INGV — CPTI15 versione 4.0, descrizione del catalogo (come si calcola la magnitudo dai danni e il margine minimo di 0,10) — [link](https://emidius.mi.ingv.it/CPTI15-DBMI15/description_CPTI15.htm)
- Fracassi, U. (2022). Il terremoto catastrofico del 5-30 dicembre 1456 (parte 2). INGVterremoti, 30 dicembre 2022 — [link](https://ingvterremoti.com/2022/12/30/il-terremoto-catastrofico-del-5-30-dicembre-1456-parte-2/)
- Dipartimento della Protezione Civile — Classificazione sismica (zone dei comuni: elenco aggiornato a maggio 2025) — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Fracassi, U. e Valensise, G. (2007). Unveiling the Sources of the Catastrophic 1456 Multiple Earthquake: Hints to an Unexplored Tectonic Mechanism in Southern Italy. Bulletin of the Seismological Society of America, 97(3), 725–748 (letto il riassunto; i dettagli vengono dall’articolo di Fracassi, 2022) — [link](https://doi.org/10.1785/0120050250)
- Amato, V., Ciarcia, S., Galli, P. e altri (2025). Unveiling the hidden source of major historical earthquakes: A multi-scale, trans-disciplinary approach to the 1456 and 1688 Sannio earthquakes (Mw 7.0, southern Italian Apennines). Quaternary Science Reviews, 356, 109282 — [link](https://doi.org/10.1016/j.quascirev.2025.109282)
- Galli, P. e Galadini, F. (2003). Disruptive earthquakes revealed by faulted archaeological relics in Samnium (Molise, southern Italy). Geophysical Research Letters, 30(5) (letto il riassunto) — [link](https://doi.org/10.1029/2002GL016456)
- Galli, P. A. C. (2024). Nearly Simultaneous Pairs and Triplets of Historical Destructive Earthquakes with Distant Epicenters in the Italian Apennines. Seismological Research Letters, 95(2A), 1057–1065 (letto il riassunto) — [link](https://doi.org/10.1785/0220230135)
- Treccani, Dizionario Biografico degli Italiani — Manetti, Giannozzo — [link](https://www.treccani.it/enciclopedia/giannozzo-manetti_%28Dizionario-Biografico%29/)

#### 1693, il Val di Noto: dal terremoto alle città barocche

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1693-il-val-di-noto.mdx)

- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Schede dei terremoti del 9 e dell’11 gennaio 1693 (ore, effetti, vittime, governo dei soccorsi, modi della ricostruzione, maremoto) e del 13 dicembre 1990 — [link](https://doi.org/10.6092/ingv.it-cfti5)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo e incertezze dei terremoti del 9 e dell’11 gennaio 1693 e del 13 dicembre 1990 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni dei terremoti del 9 e dell’11 gennaio 1693; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- UNESCO World Heritage Centre — Late Baroque Towns of the Val di Noto (South-Eastern Sicily), n. 1024rev, iscritto nel 2002: descrizione, criteri, integrità e autenticità; elenco delle città della figura — [link](https://whc.unesco.org/en/list/1024/)
- INGV, Centro Allerta Tsunami (CAT-INGV) — Tsu-Memo: 11 gennaio 1693, lo tsunami del Val di Noto in Sicilia Orientale — [link](https://cat.ingv.it/it/media-e-documenti/news-it/455-tsu-memo-11-gennaio-1693-lo-tsunami-della-val-di-noto-in-sicilia-orientale)
- Maramai, A., Graziani, L. e Brizuela, B. (2021). Italian Tsunami Effects Database (ITED): The First Database of Tsunami Effects Observed Along the Italian Coasts. Frontiers in Earth Science, 9, 596044 — [link](https://doi.org/10.3389/feart.2021.596044)
- Mattia, M. (2025). Il terremoto del 1693 nella Sicilia orientale e il barocco siciliano. INGVterremoti, 11 gennaio 2025 — [link](https://ingvterremoti.com/2025/01/11/il-terremoto-del-1693-nella-sicilia-orientale-e-il-barocco-siciliano/)
- Regione Siciliana, Soprintendenza per i Beni Culturali e Ambientali di Siracusa (2008). Le città tardobarocche del Val di Noto nella World Heritage List dell’UNESCO. Saggi di M. Muti, G. Susan, C. Cresti e M. Giuffrè; testi di S. Piazza. Edibook Giada, Palermo (pubblicato dal Catalogo generale dei beni culturali) — [link](https://catalogo.beniculturali.it/xDamsCMS/2021/07/02/IT-ICCD-CMS-0001-000511/Le_citta_tardobarocche_del_Val_di_Noto.pdf)
- Tuzi, S. (1998). Gagliardi, Rosario. Dizionario Biografico degli Italiani, vol. 51. Istituto della Enciclopedia Italiana — [link](https://www.treccani.it/enciclopedia/rosario-gagliardi_%28Dizionario-Biografico%29/)
- Pirrotta, C. e Barbano, M. S. (2020). New Macroseismic and Morphotectonic Constraints to Infer a Fault Model for the 9 (Mw6.1) and 11 January (Mw7.3) 1693 Earthquakes (Southeastern Sicily). Frontiers in Earth Science, 8, 550851 — [link](https://doi.org/10.3389/feart.2020.550851)
- Bianca, M., Monaco, C., Tortorici, L. e Cernobori, L. (1999). Quaternary normal faulting in southeastern Sicily (Italy): a seismic source for the 1693 large earthquake. Geophysical Journal International, 139, 370–394 (letto il riassunto) — [link](https://doi.org/10.1046/j.1365-246x.1999.00942.x)
- Gutscher, M.-A., Roger, J., Baptista, M.-A., Miranda, J. M. e Tinti, S. (2006). Source of the 1693 Catania earthquake and tsunami (southern Italy): New evidence from tsunami modeling of a locked subduction fault plane. Geophysical Research Letters, 33, L08309 (letto il riassunto) — [link](https://doi.org/10.1029/2005GL025442)
- Argnani, A., Armigliato, A., Pagnoni, G., Zaniboni, F., Tinti, S. e Bonazzi, C. (2012). Active tectonics along the submarine slope of south-eastern Sicily and the source of the 11 January 1693 earthquake and tsunami. Natural Hazards and Earth System Sciences, 12, 1311–1319 — [link](https://doi.org/10.5194/nhess-12-1311-2012)
- Dipartimento della Protezione Civile (2011). La cattedrale adornata. Il restauro e le nuove opere d’arte della Chiesa Madre di San Nicolò a Noto, a cura di R. Tamburrino. De Luca Editori d’Arte — [link](https://www.protezionecivile.gov.it/static/7238a3392e69026aa11848e0a2247db8/Cattedrale_adornata.pdf)
- Binda, L., Anzani, A. e Saisi, A. (2003). Failures due to long-term behaviour of heavy structures: the Pavia Civic Tower and the Noto Cathedral. WIT Transactions on The Built Environment, 66. WIT Press — [link](https://www.witpress.com/Secure/elibrary/papers/STR03/STR03010FU.pdf)

#### 1783, la Calabria: le scosse che cambiarono il paesaggio

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1783-la-calabria.mdx)

- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Scheda del terremoto del 5 febbraio 1783 (le cinque scosse, vittime, effetti sull’ambiente, ricostruzione) — [link](https://storing.ingv.it/cfti/cfti5/quake.php?02700IT)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo ed epicentri delle scosse del 1783 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni delle cinque scosse del 1783; dati della figura — [link](https://doi.org/10.13127/DBMI/DBMI15.4)
- INGV — Bernardini, F. e Meletti, C., Speciale I terremoti nella storia: i Borboni di Napoli e il grande terremoto delle Calabrie del 1783, blog INGVterremoti, 19 febbraio 2014 — [link](https://ingvterremoti.com/2014/02/19/speciale-i-terremoti-nella-storia-i-borboni-di-napoli-e-il-grande-terremoto-delle-calabrie-del-1783/)
- Hamilton, W. (1783). An account of the earthquakes which happened in Italy, from February to May 1783. Philosophical Transactions of the Royal Society of London, 73, 169–208 — [link](https://doi.org/10.1098/rstl.1783.0011)
- Lyell, C. (1830). Principles of Geology, volume 1, prima edizione (il brano sui laghi del 1783) — [link](https://collections.lib.utah.edu/details?id=286433)
- Jacques, E., Monaco, C., Tapponnier, P., Tortorici, L. e Winter, T. (2001). Faulting and earthquake triggering during the 1783 Calabria seismic sequence. Geophysical Journal International, 147, 499–516 — [link](https://doi.org/10.1046/j.0956-540x.2001.01518.x)
- Cucci, L. (2022). NW-dipping versus SE-dipping causative faults of the 1783 M7.1 Southern Calabria (Italy) earthquake: The contribution from the analysis of the coseismic hydrological changes. Frontiers in Earth Science, 10, 987731 — [link](https://doi.org/10.3389/feart.2022.987731)
- Andrenacci, C., Bello, S., Barbano, M. S., de Nardis, R., Pirrotta, C., Pietrolungo, F. e Lavecchia, G. (2023). Reappraisal and Analysis of Macroseismic Data for Seismotectonic Purposes: The Strong Earthquakes of Southern Calabria, Italy. Geosciences, 13(7), 212 — [link](https://doi.org/10.3390/geosciences13070212)
- Barbano, M. S. e Pirrotta, C. (2014). A reappraisal of the 1783 seismic sequence and related seismogenic faults in the Calabrian Arc (southern Italy). Atti del convegno GNGTS 2014 — [link](https://gngts.ogs.it/atti/GNGTS2014/46/)
- Tacconi Stefanelli, C., Catani, F. e Casagli, N. (2015). Geomorphological investigations on landslide dams. Geoenvironmental Disasters, 2, 21 — [link](https://doi.org/10.1186/s40677-015-0030-9)
- Mussari, B. (2020). Tra abbandono e ricostruzione: note dai carteggi degli ufficiali impegnati in Calabria dopo il terremoto del 1783. ArcHistoR Extra, 7 — [link](https://doi.org/10.14633/AHR219)
- Ruggieri, N. (2016). An Italian anti-seismic system of the 18th century: decay, failure modes and conservation principles. International Journal of Conservation Science, 7(SI2), 827–838 — [link](https://ijcs.ro/public/IJCS-16-SI2_05_Ruggieri.pdf)
- Pennazzi Catalani, S. e Percoco, M. (2017). Persistence in Wealth Distribution: The Case of Calabria’s Cassa Sacra. Rivista economica del Mezzogiorno, 4, 1069–1092 (letto il riassunto) — [link](https://ideas.repec.org/a/mul/jqyfkm/doi10.1432-90207y2017i4p1069-1092.html)

#### 1857, la Basilicata e Robert Mallet

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1857-la-basilicata-e-mallet.mdx)

- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Ora, epicentro, intensità e magnitudo del terremoto del 16 dicembre 1857 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del terremoto del 16 dicembre 1857; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Scheda del terremoto del 16 dicembre 1857 (scosse, effetti, vittime, comunicazioni e soccorsi, fonti) — [link](https://doi.org/10.6092/ingv.it-cfti5)
- Ferrari, G. (2014). I terremoti nella storia: il terremoto del 16 dicembre 1857 in Basilicata, uno dei più distruttivi della storia sismica italiana. INGVterremoti, 16 dicembre 2014 — [link](https://ingvterremoti.com/2014/12/16/i-terremoti-nella-storia-il-terremoto-del-16-dicembre-1857-in-basilicata-uno-dei-piu-distruttivi-della-storia-sismica-italiana/)
- Valensise, G., Burrato, P. e Vannoli, P. (2015). Il terremoto della Val d’Agri del 16 dicembre 1857: storia e geologia si interrogano per comprendere un grande terremoto di epoca pre-strumentale. INGVterremoti, 12 marzo 2015 — [link](https://ingvterremoti.com/2015/03/12/la-geologia-dei-terremoti-il-terremoto-della-val-dagri-del-16-dicembre-1857-storia-e-geologia-si-interrogano-per-comprendere-un-grande-terremoto-di-epoca-pre-strumentale/)
- Burrato, P. e Valensise, G. (2008). Rise and fall of a hypothesized seismic gap: source complexity in the 16 December 1857, Southern Italy earthquake (Mw 7.0). Bulletin of the Seismological Society of America, 98(1), 139-148 (letta la versione degli autori su Earth-prints) — [link](https://doi.org/10.1785/0120070094)
- Ferrari, G. (2012). The Mallet Project: from an earthquake laboratory to laboratories on the territory. Annals of Geophysics, 55(3), 461-468 — [link](https://doi.org/10.4401/ag-5654)
- Ferrari, G. e McConnell, A. (2005). Robert Mallet and the ‘Great Neapolitan earthquake’ of 1857. Notes and Records of the Royal Society, 59(1), 45-64 (letto il riassunto) — [link](https://doi.org/10.1098/rsnr.2004.0076)
- Davison, C. (1921). Founders of Seismology. II. Robert Mallet. Geological Magazine, 58(6), 241-250 — [link](https://doi.org/10.1017/S0016756800090890)
- Mallet, R. (1862). Great Neapolitan Earthquake of 1857. The First Principles of Observational Seismology, vol. 1. Chapman and Hall, Londra (prefazione, lettera del 28 dicembre 1857) — [link](https://archive.org/details/bub_gb_4LcQAAAAIAAJ)
- Mallet, R. (1862). Great Neapolitan Earthquake of 1857. The First Principles of Observational Seismology, vol. 2. Chapman and Hall, Londra (direzioni, centro, profondità, causa dei terremoti) — [link](https://archive.org/details/greatneapolitan00britgoog)

#### 1908, Messina e Reggio Calabria

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1908-messina-e-reggio-calabria.mdx)

- INGV — I terremoti del ’900: la «catastrofe sismica» del 28 dicembre 1908, blog INGVterremoti, 28 dicembre 2015 — [link](https://ingvterremoti.com/2015/12/28/i-terremoti-del-900-la-catastrofe-sismica-del-28-dicembre-1908/)
- Protezione Civile — Il terremoto e il maremoto del 1908, dal magazine n. 2 (soccorsi, stato d’assedio, villaggi baraccati, ricostruzione) — [link](https://servizio-nazionale.protezionecivile.gov.it/static/041316488bb4a7fdccb230dfdee0d544/terrem-calabro-messinese.pdf)
- Gazzetta Ufficiale del Regno d’Italia, 4 gennaio 1909, n. 2: regio decreto sullo stato d’assedio nel comune di Messina e nel circondario di Reggio Calabria — [link](https://www.gazzettaufficiale.it/eli/gu/1909/01/04/2/sg/pdf)
- Regio decreto 18 aprile 1909, n. 193, norme tecniche e igieniche per le costruzioni nei Comuni colpiti dal terremoto del 28 dicembre 1908 (Normattiva; norme allegate lette nella Gazzetta Ufficiale del 22 aprile 1909, n. 95) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1909-04-18;193)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo del terremoto del 28 dicembre 1908 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del terremoto del 28 dicembre 1908; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1. INGV. Parametri della sorgente ITIS013, «Messina Straits» — [link](https://doi.org/10.13127/diss3.3.1)
- Pino, N. A., Piatanesi, A., Valensise, G. e Boschi, E. (2009). The 28 December 1908 Messina Straits Earthquake (Mw 7.1): A Great Earthquake throughout a Century of Seismology. Seismological Research Letters, 80(2), 243-259 (anche per gli studi di Riuscetti e Schick, 1974, e Boschi e altri, 1989, non letti direttamente) — [link](https://doi.org/10.1785/gssrl.80.2.243)
- Pino, N. A. (2022). Brief communication: The crucial assessment of possible significant vertical movements preceding the 28 December 1908, Mw = 7.1, Messina Straits earthquake. Natural Hazards and Earth System Sciences, 22, 3787-3792 — [link](https://doi.org/10.5194/nhess-22-3787-2022)
- Argnani, A. e Pino, N. A. (2023). The 1908 Messina Straits Earthquake: Cornerstones and the Need to Step Forward. Seismological Research Letters, 94, 557-561 (letto il manoscritto accettato) — [link](https://doi.org/10.1785/0220220355)
- Meschis, M. e altri (2019). Slip on a mapped normal fault for the 28th December 1908 Messina earthquake (Mw 7.1) in Italy. Scientific Reports, 9, 6481. Misure di Loperfido (1909) usate nella figura — [link](https://doi.org/10.1038/s41598-019-42915-2)
- Aloisi, M. e altri (2013). Are the source models of the M 7.1 1908 Messina Straits earthquake reliable? Insights from a novel inversion and a sensitivity analysis of levelling data. Geophysical Journal International, 192, 1025-1041 — [link](https://doi.org/10.1093/gji/ggs062)
- Barreca, G. e altri (2021). The Strait of Messina: Seismotectonics and the source of the 1908 earthquake. Earth-Science Reviews, 218, 103685 (letto il manoscritto degli autori) — [link](https://doi.org/10.1016/j.earscirev.2021.103685)
- Pino, N. A., Palano, M. e Ventura, G. (2021). Comment on the paper by Barreca et al.: «The Strait of Messina: Seismotectonics and the source of the 1908 earthquake». Earth-Science Reviews, 223, 103865 (letto il manoscritto degli autori) — [link](https://doi.org/10.1016/j.earscirev.2021.103865)
- Pino, N. A., Giardini, D. e Boschi, E. (2000). The December 28, 1908, Messina Straits, southern Italy, earthquake: Waveform modeling of regional seismograms. Journal of Geophysical Research: Solid Earth, 105, 25473-25492 (letto il riassunto) — [link](https://doi.org/10.1029/2000jb900259)
- Scolaro, S. e altri (2025). Re-Evaluating the Instrumental Magnitude of the Destructive 28 December 1908 Messina Earthquake (Southern Italy). Seismological Research Letters, 96(4), 2167-2186 (letto il riassunto) — [link](https://doi.org/10.1785/0220240447)

#### 1915, Avezzano: il terremoto della Marsica

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1915-avezzano.mdx)

- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Scheda del terremoto del 13 gennaio 1915 (effetti luogo per luogo, vittime, soccorsi, ricostruzione) — [link](https://storing.ingv.it/cfti/cfti5/quake.php?24751IT)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Ora, epicentro e magnitudo del terremoto del 13 gennaio 1915 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del terremoto del 13 gennaio 1915; dati della figura — [link](https://doi.org/10.13127/DBMI/DBMI15.4)
- INGV — Meletti, C. e Camassi, R., I terremoti del ’900: il terremoto del 13 gennaio 1915 nella Piana del Fucino, blog INGVterremoti, 13 gennaio 2014 — [link](https://ingvterremoti.com/2014/01/13/speciale-99-anni-fa-il-terremoto-del-fucino/)
- INGV — Galadini, F. e Milana, G., Le Radici Spezzate, Marsica 1915–2015, blog INGVterremoti, 16 marzo 2015 — [link](https://ingvterremoti.com/2015/03/16/le-radici-spezzate-marsica-1915-2015/)
- Dipartimento della Protezione Civile — Il terremoto della Marsica — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-della-marsica/)
- Traina, A. (2024). Come in un campo di battaglia. Il terremoto della Marsica (1915): un’emergenza inattesa. Storicamente, 20, art. 18 — [link](https://doi.org/10.52056/9791254696910/18)
- Paolucci, R., Evangelista, L., Mazzieri, I. e Schiappapietra, E. (2016). The 3D numerical simulation of near-source ground motion during the Marsica earthquake, central Italy, 100 years later. Soil Dynamics and Earthquake Engineering, 91, 39–52 — [link](https://doi.org/10.1016/j.soildyn.2016.09.023)
- Cara, F. e altri (2011). Seismic characterization and monitoring of Fucino Basin (Central Italy). Bulletin of Earthquake Engineering, 9(6), 1961–1985 (letto il riassunto) — [link](https://doi.org/10.1007/s10518-011-9282-2)
- Galli, P., Messina, P., Giaccio, B., Peronace, E. e Quadrio, B. (2012). Early Pleistocene to late Holocene activity of the Magnola fault (Fucino fault system, central Italy). Bollettino di Geofisica Teorica ed Applicata, 53, 435–458 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0054_GALLI.pdf)
- Iezzi, F. e altri (2023). A Case Study of Multidisciplinary Surface Faulting Assessment in the Urbanized Fucino Basin, Italy. Italian Journal of Geosciences, 142(1), 104–121 — [link](https://doi.org/10.3301/IJG.2023.03)
- Cucci, L. e Tertulliani, A. (2015). The hydrological signature of a seismogenic source: coseismic hydrological changes in response to the 1915 Fucino (Central Italy) earthquake. Geophysical Journal International, 200(3), 1374–1388 (letto il riassunto) — [link](https://doi.org/10.1093/gji/ggu448)
- Michetti, A. M., Brunamonte, F., Serva, L. e Vittori, E. (1996). Trench investigations of the 1915 Fucino earthquake fault scarps (Abruzzo, central Italy): Geological evidence of large historical events. Journal of Geophysical Research, 101(B3), 5921–5936 (letto il riassunto) — [link](https://doi.org/10.1029/95JB02852)
- Galadini, F. e Galli, P. (1996). Paleoseismology related to deformed archaeological remains in the Fucino Plain. Implications for subrecent seismicity in Central Italy. Annals of Geophysics, 39 (letto il riassunto) — [link](https://doi.org/10.4401/ag-4025)
- Galli, P., Giaccio, B., Messina, P. e Peronace, E. (2016). Three magnitude 7 earthquakes on a single fault in central Italy in 1400 years, evidenced by new palaeoseismic results. Terra Nova, 28(2), 146–154 (letto il riassunto) — [link](https://doi.org/10.1111/ter.12202)
- Ward, S. N. e Valensise, G. (1989). Fault parameters and slip distribution of the 1915 Avezzano, Italy, earthquake derived from geodetic observations. Bulletin of the Seismological Society of America, 79(3), 690–710 (letto il riassunto) — [link](https://doi.org/10.1785/BSSA0790030690)
- Amoruso, A., Crescentini, L. e Scarpa, R. (1998). Inversion of source parameters from near- and far-field observations: An application to the 1915 Fucino earthquake, central Apennines, Italy. Journal of Geophysical Research, 103(B12), 29989–29999 (letto il riassunto) — [link](https://doi.org/10.1029/98JB02849)
- Cucci, L., Currenti, G., Palano, M. e Tertulliani, A. (2018). The Dewatering of the Fucino Lake Did Not Promote the M7.1 1915 Fucino Earthquake: Insights From Numerical Simulations. Tectonics, 37(8), 2633–2646 — [link](https://doi.org/10.1029/2017TC004940)

#### 1930, il terremoto dell’Irpinia e del Vulture

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1930-irpinia-e-vulture.mdx)

- INGV, CFTI5Med — Scheda del terremoto del 23 luglio 1930, Irpinia (danni luogo per luogo, vittime, soccorsi, ricostruzione, effetti sull’ambiente) — [link](https://storing.ingv.it/cfti/cfti5/quake.php?30013IT)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV — [link](https://doi.org/10.6092/ingv.it-cfti5)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo e incertezze dei terremoti del 1857, 1930 e 1980 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del terremoto del 23 luglio 1930; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1. INGV. Parametri della sorgente «Bisaccia» (ITIS088) — [link](https://doi.org/10.13127/diss3.3.1)
- Dipartimento della Protezione Civile — The Irpinia and Vulture earthquake (pagina in inglese: danni e fragilità degli edifici) — [link](https://servizio-nazionale.protezionecivile.gov.it/en/pagina-base/irpinia-and-vulture-earthquake/)
- Pino, N. A., Palombo, B., Ventura, G., Perniola, B. e Ferrari, G. (2008). Waveform modeling of historical seismograms of the 1930 Irpinia earthquake provides insight on «blind» faulting in Southern Apennines (Italy). Journal of Geophysical Research, 113, B05303 — [link](https://doi.org/10.1029/2007JB005211)
- Emolo, A., Iannaccone, G., Zollo, A. e Gorini, A. (2004). Inferences on the source mechanisms of the 1930 Irpinia (Southern Italy) earthquake from simulations of the kinematic rupture process. Annals of Geophysics, 47(6), 1743–1754 — [link](https://doi.org/10.4401/ag-3372)
- Esposito, E., Pece, R., Porfido, S. e Tranfaglia, G. (2009). Ground effects and hydrological changes in the Southern Apennines (Italy) in response to the 23 July 1930 earthquake (MS=6.7). Natural Hazards and Earth System Sciences, 9, 539–550 — [link](https://doi.org/10.5194/nhess-9-539-2009)
- Gizzi, F. T. e Masini, N. (2004). Damage scenario of the earthquake on 23 July 1930 in Melfi: the contribution of technical documentation. Annals of Geophysics, 47(5) — [link](https://doi.org/10.4401/ag-3365)
- Botta, S. (2022). Fascismo e catastrofi naturali. La risposta del regime all’emergenza sismica. Contemporanea, 1, 27–53 (letto il manoscritto accettato dalla rivista) — [link](https://hdl.handle.net/11585/882663)
- Amore, R. (2020). Earthquake and Abandonment: the Case of Aquilonia. ArcHistoR — [link](https://doi.org/10.14633/AHR216)

#### 1968, il Belice

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1968-il-belice.mdx)

- INGV — I terremoti del ’900: il terremoto del 15 gennaio 1968 nella Valle del Belice (Parte 1), a cura di E. Guidoboni e G. Valensise, blog INGVterremoti, 29 marzo 2018 — [link](https://ingvterremoti.com/2018/03/29/i-terremoti-del-900-il-terremoto-del-15-gennaio-1968-nella-valle-del-belice-parte-1/)
- INGV — I terremoti del ’900: il terremoto del 15 gennaio 1968 nella Valle del Belice (Parte 2), a cura di E. Guidoboni e G. Valensise, blog INGVterremoti, 15 ottobre 2018 (soccorsi, partenze, ricostruzione) — [link](https://ingvterremoti.com/2018/10/15/i-terremoti-del-900-il-terremoto-del-15-gennaio-1968-nella-valle-del-belice-parte-2/)
- Protezione Civile — Il terremoto del Belice — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-del-belice/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Scosse dal 14 al 26 gennaio 1968 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni delle scosse del gennaio 1968; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Protezione Civile — Classificazione sismica, elenco dei comuni aggiornato a maggio 2025 — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Legge 18 marzo 1968, n. 241, sulle zone colpite dai terremoti del gennaio 1968 (conversione del decreto-legge 27 febbraio 1968, n. 79; Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1968-03-18;241)
- Camera dei deputati — Proposta di legge n. 610, XIII legislatura, 9 maggio 1996 — [link](https://leg13.camera.it/_dati/leg13/lavori/stampati/pdf/0610.pdf)
- Senato della Repubblica — Risoluzione della 13ª Commissione permanente sulla valle del Belice, Doc. XXIV n. 67, 2 novembre 2016 — [link](https://www.parlamento.it/service/PDF/PDFServer/BGT/993822.pdf)
- Regione Siciliana — Ambiente, da giunta Schifani 5,2 milioni per la bonifica ambientale nel Belìce, 12 febbraio 2026 — [link](https://www.regione.sicilia.it/la-regione-informa/ambiente-giunta-schifani-52-milioni-bonifica-ambientale-nel-belice)
- Fondazione Burri — Grande Cretto Gibellina — [link](https://fondazioneburri.org/en/external-works/grande-cretto-gibellina/)
- De Panfilis, M. e Marcelli, L. (1968). Il periodo sismico della Sicilia occidentale iniziato il 14 Gennaio 1968. Annali di Geofisica, 21(4) — [link](https://doi.org/10.4401/ag-5072)
- Azzaro, R., Barbano, M. S., Tertulliani, A. e Pirrotta, C. (2020). A reappraisal of the 1968 Valle del Belìce seismic sequence (western Sicily): a case study of intensity assessment with cumulated damage effects. Annals of Geophysics, 63(1), SE105 — [link](https://doi.org/10.4401/ag-8308)
- Monaco, C., Mazzoli, S. e Tortorici, L. (1996). Active thrust tectonics in western Sicily (southern Italy): the 1968 Belice earthquake sequence. Terra Nova, 8, 372-381 (letto il riassunto) — [link](https://doi.org/10.1111/j.1365-3121.1996.tb00570.x)
- Orecchio, B. e altri (2021). New Results for the 1968 Belice, South Italy, Seismic Sequence: Solving the Long-Lasting Ambiguity on Causative Source. Seismological Research Letters, 92, 2364-2381 (letto il riassunto; magnitudo e profondità come riportate dai due studi seguenti) — [link](https://doi.org/10.1785/0220200277)
- Scarfì, L., Barberi, G., Barreca, G., Musumeci, C. e Tusa, G. (2025). Insights into Western Sicily’s seismotectonics from recent seismicity and 1968 Belice mainshock ground motion simulations. Natural Hazards, 121, 5757-5780 (anche per lo studio di Di Stefano e altri, 2015, non letto direttamente) — [link](https://doi.org/10.1007/s11069-024-07009-x)
- Di Giacomo, D. e Bondár, I. (2026). Revisiting the 1968 Belice valley (western Sicily) earthquake sequence. Annals of Geophysics, 69(1), S108 — [link](https://doi.org/10.4401/ag-9504)

#### 1976, il Friuli

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1976-il-friuli.mdx)

- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia. INGV. Schede del 6 maggio, 11 e 15 settembre 1976 — [link](https://storing.ingv.it/cfti/cfti5/quake.php?38902IT)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Scosse del 1976 in Friuli — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del 6 maggio e del 15 settembre 1976; dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Protezione Civile — Il terremoto del Friuli — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-del-friuli/)
- INGV — I terremoti del Friuli del 1976 e le sequenze multiple di terremoti, di A. Amato, M. Pignone e C. Nostro, blog INGVterremoti, 6 maggio 2016 — [link](https://ingvterremoti.com/2016/05/06/i-terremoti-del-friuli-del-1976-e-le-sequenze-multiple-di-terremoti/)
- INGV — La scala MCS (Database Fotografico Macrosismico) — [link](https://dfm.ingv.it/?page=scale.mcs)
- Camera dei deputati, Servizio Studi (2009). Dossier n. 67 sulla normativa antisismica e i finanziamenti statali, scheda «Friuli Venezia Giulia - 1976» — [link](https://documenti.camera.it/leg16/dossier/testi/am0065.htm)
- Consiglio regionale del Friuli Venezia Giulia (2016). Friuli 1976-2016. Dalla ricostruzione a un nuovo modello di sviluppo, a cura di G. Baiutti, testi di F. Micelli e T. Mazzoli. Forum, Udine (lette le parti citate) — [link](https://www.consiglio.regione.fvg.it/export/sites/consiglio/pagine/4/pubblicazioni/Pubblicazioni-allegati/Friuli-1976-2016-dalla-ricostruzione-a-un-nuovo-modello-di-sviluppo.pdf)
- Slejko, D. (2018). What science remains of the 1976 Friuli earthquake? Bollettino di Geofisica Teorica ed Applicata, 59(4), 327-350 (anche per gli studi precedenti sulle faglie, non letti direttamente) — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0224_Slejko.pdf)
- Slejko, D., Riuscetti, M. e Cecić, I. (2018). The 1976 Friuli earthquake: lessons learned. Bollettino di Geofisica Teorica ed Applicata, 59(4), 319-326 (anche per lo studio di Rebez e altri, 2018) — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0261_Slejko.pdf)
- Cheloni, D., D’Agostino, N., D’Anastasio, E. e Selvaggi, G. (2012). Reassessment of the source of the 1976 Friuli, NE Italy, earthquake sequence from the joint inversion of high-precision levelling and triangulation data. Geophysical Journal International, 190, 1279-1294 (letto il riassunto) — [link](https://doi.org/10.1111/j.1365-246X.2012.05561.x)
- Patricelli, G., Poli, M. E. e Cheloni, D. (2022). Structural Complexity and Seismogenesis: The Role of the Transpressive Structures in the 1976 Friuli Earthquakes (Eastern Southern Alps, NE Italy). Geosciences, 12, 227 — [link](https://doi.org/10.3390/geosciences12060227)
- Zamberletti, G. (2019). Friuli 1976: la gestione dell’emergenza tra i terremoti di maggio e di settembre. Bollettino di Geofisica Teorica ed Applicata, 60, supplemento 1, s9-s16 (testimonianza del commissario) — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0284_Zamberletti.pdf)
- Carpenedo, D. (2019). Il ruolo dell’amministrazione regionale nella ricostruzione. Bollettino di Geofisica Teorica ed Applicata, 60, supplemento 1, s17-s22 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0283_Carpenedo.pdf)
- Riuscetti, M. (2019). Alcune considerazioni sullo stato della difesa dai terremoti in Italia dopo il terremoto del Friuli (1976). Bollettino di Geofisica Teorica ed Applicata, 60, supplemento 1, s91-s96 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0299_Riuscetti.pdf)
- Chiavola, E. (interventi del 1985 e 1986, ripubblicati nel 2010). Sulle strategie messe in atto dopo il terremoto del Friuli 1976. Sul sito della Regione Emilia-Romagna (testimonianza del segretario generale della ricostruzione) — [link](https://ambiente.regione.emilia-romagna.it/it/geologia/sismica/forum/EmanueleChiavola.pdf/@@download/file/Emanuele%20Chiavola.pdf)
- Mashiko, T. (2022). Factors influencing post-earthquake reconstruction spatial transformations: an examination of the reconstruction of the historical centre in Venzone, Friuli region, Italy (1976-2006). International Planning History Society Proceedings, 19, TU Delft Open — [link](https://doi.org/10.7480/iphs.2022.1.6752)
- Doglioni, F. (2018). ICOMOS Global Case Study Project on Reconstruction: il duomo di Venzone (letta la scheda) — [link](https://openarchive.icomos.org/id/eprint/1889)

#### 1980, l’Irpinia

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1980-l-irpinia.mdx)

- Protezione Civile — Il terremoto dell’Irpinia — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-dellirpinia/)
- Protezione Civile — Il terremoto in Irpinia, estratto dal magazine «Protezione Civile» n. 3, pp. 20-25 (feriti e sfollati) — [link](https://servizio-nazionale.protezionecivile.gov.it/static/c57af9abaa09c32cb7625ae83bd1c021/irpinia.pdf)
- Protezione Civile (2020). Fate presto. Le emergenze nelle prime pagine, volume I (1980-1996). Contiene il messaggio del presidente Pertini e la relazione del ministro dell’Interno alla Camera del 4 dicembre 1980 (PDF di 44 MB) — [link](https://www.protezionecivile.gov.it/static/2d9870aa9d31f154966e3d97de19244e/Fate_presto_-_volume_I.pdf)
- Protezione Civile — L’istituzione del Dipartimento della Protezione Civile — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/listituzione-del-dipartimento-della-protezione-civile/)
- Protezione Civile — La tragedia di Vermicino — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/la-tragedia-di-vermicino/)
- Vigili del Fuoco — Il terremoto dell’Irpinia del 1980 — [link](https://www.vigilfuoco.it/chi-siamo/memoria-storica/notizie-storiche/il-terremoto-dellirpinia-del-1980)
- Guidoboni, E. e altri (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia. INGV. Scheda del terremoto del 23 novembre 1980 (soccorsi, vittime, ricostruzione) — [link](https://storing.ingv.it/cfti/cfti5/quake.php?41752IT)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del 23 novembre 1980; dati della mappa — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Legge 8 dicembre 1970, n. 996, sul soccorso e l’assistenza alle popolazioni colpite da calamità (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1970-12-08;996)
- Decreto del Presidente della Repubblica 6 febbraio 1981, n. 66, regolamento della legge 996 del 1970 (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1981-02-06;66)
- Decreto-legge 27 febbraio 1982, n. 57, sul ministro per il coordinamento della protezione civile (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:1982-02-27;57)
- Legge 24 febbraio 1992, n. 225, istituzione del Servizio nazionale della protezione civile (Normattiva; oggi sostituita dal Codice del 2018) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1992-02-24;225)
- Decreto legislativo 2 gennaio 2018, n. 1, Codice della protezione civile (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2018-01-02;1)
- Camera dei deputati — X legislatura, seduta n. 636 del 28 maggio 1991: discussione sulle conclusioni della commissione d’inchiesta sulla ricostruzione — [link](https://legislature.camera.it/_dati/leg10/lavori/stenografici/sed0636/sed0636.pdf)
- de Bruycker, M., Greco, D., Annino, I. e altri (1983). The 1980 earthquake in southern Italy: rescue of trapped victims and mortality. Bulletin of the World Health Organization, 61(6), 1021–1025 — [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC2536241/)
- Masi, A. e Nicodemo, G. (2022). Reconstruction, recovery and socio-economic development of the Basilicata region, southern Italy: lessons and experience after the 1980 earthquake. Bulletin of Geophysics and Oceanography, 63(4), 619-638 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgo00405_Masi.pdf)

#### 1997, Umbria e Marche: Assisi e la sequenza lunga

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/1997-umbria-e-marche.mdx)

- INGVterremoti (26 settembre 2017). I terremoti del ’900: la sequenza sismica in Umbria-Marche del 1997 — [link](https://ingvterremoti.com/2017/09/26/i-terremoti-del-900-la-sequenza-sismica-in-umbria-marche-del-1997/)
- INGVterremoti (26 settembre 2026). L’eredità della sequenza sismica dell’Appennino umbro-marchigiano del 1997-1998: una nuova lettura per comprendere la sismicità dell’Italia centrale — [link](https://ingvterremoti.com/2026/09/26/leredita-della-sequenza-sismica-dellappennino-umbro-marchigiano-del-1997-1998-una-nuova-lettura-per-comprendere-la-sismicita-dellitalia-centrale/)
- Dipartimento della Protezione Civile — Umbria-Marche: il terremoto infinito (PDF) — [link](https://servizio-nazionale.protezionecivile.gov.it/static/bad913a188b9bbee4f32737632b88aa0/umbria-marche.pdf)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni di cinque scosse di settembre e ottobre 1997 — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGV, ASMI (Archivio Storico Macrosismico Italiano) — Scheda del terremoto del 26 settembre 1997, ore 9.40 UTC (vittime e feriti) — [link](https://emidius.mi.ingv.it/ASMI/event/19970926_0940_000)
- GNDT, SSN e ING (1997). Rilievo macrosismico degli effetti dei terremoti del 26 settembre 1997 e seguenti, aggiornamento del 20 ottobre 1997 — [link](https://emidius.mi.ingv.it/GNDT/T19970926/rilievo1020.html)
- Decreto-legge 30 gennaio 1998, n. 6, convertito dalla legge 30 marzo 1998, n. 61 (letti gli articoli 1 e 2, nel testo in vigore dal 2008) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:1998-01-30;6)
- Regione Umbria, Moretti, A. (2017). Ricostruzione post sisma 1997 (diapositive) — [link](https://consiglio.regione.umbria.it/sites/default/files/pdf_eventi/Ricostruzione%20post%20sisma%201997.pdf)
- Cattaneo, M. e altri. Analisi della sismicità recente dell’Appennino umbro-marchigiano. Parte I. GNDT — [link](https://emidius.mi.ingv.it/GNDT2/Pubblicazioni/Cattaneo_Marcellini/Parte_I_Cattaneo.pdf)
- Chiaraluce, L. e altri (2004). Complex Normal Faulting in the Apennines Thrust-and-Fold Belt: The 1997 Seismic Sequence in Central Italy. Bulletin of the Seismological Society of America, 94(1), 99-116 (letto il riassunto) — [link](https://doi.org/10.1785/0120020052)
- Miller, S. A. e altri (2004). Aftershocks driven by a high-pressure CO2 source at depth. Nature, 427, 724-727 (letto il riassunto) — [link](https://doi.org/10.1038/nature02251)
- Antonioli, A., Piccinini, D., Chiaraluce, L. e Cocco, M. (2005). Fluid flow and seismicity pattern: Evidence from the 1997 Umbria-Marche (central Italy) seismic sequence. Geophysical Research Letters, 32(10) (letto il riassunto) — [link](https://doi.org/10.1029/2004GL022256)
- Croci, G. e Viskovic, A. (1999). The use of aramid fibres in the restoration of the Basilica of St. Francis of Assisi. WIT Transactions on the Built Environment, 39 — [link](https://www.witpress.com/Secure/elibrary/papers/STR99/STR99050FU.pdf)
- Arcidiacono, V., Cimellaro, G. P., Piermarini, E. e Ochsendorf, J. (2016). The Dynamic Behavior of the Basilica of San Francesco in Assisi Using Simplified Analytical Models. International Journal of Architectural Heritage, 10(7), 938-953 — [link](https://doi.org/10.1080/15583058.2016.1158333)
- Basile, G. (2009). Il digitale nel restauro. DigItalia, 1, 24-43 — [link](https://digitalia.cultura.gov.it/article/download/265/2044)
- Basile, G. (2012). Giotto com’era. DigItalia, VII(1), da p. 129 — [link](https://digitalia.cultura.gov.it/article/download/543/382)
- INGVterremoti (26 settembre 2025). Colfiorito 1997. Quel terremoto che cambiò la macrosismologia e il nostro modo di lavorare — [link](https://ingvterremoti.com/2025/09/26/colfiorito-1997-quel-terremoto-che-cambio-la-macrosismologia-e-il-nostro-modo-di-lavorare/)
- ACI Prensa (10 aprile 2006). Restauran frescos de la Basílica de Asís destruidos en terremoto — [link](https://www.ewtnnews.com/es/mundo/espana/restauran-frescos-de-la-basilica-de-asis-destruidos-en-terremoto)
- The Art Newspaper (26 dicembre 2025). AI to reconstruct shattered Cimabue fresco — [link](https://www.theartnewspaper.com/2025/12/26/ai-to-reconstruct-shattered-cimabue-fresco)

#### 2002, Molise: la scuola di San Giuliano

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/2002-molise.mdx)

- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del 31 ottobre 2002; dati della mappa — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGV — La scala MCS (Database Fotografico Macrosismico) — [link](https://dfm.ingv.it/?page=scale.mcs)
- INGV — Terremoto del 31 ottobre 2002, 1 km a sud-ovest di Bonefro (servizio eventi) — [link](https://terremoti.ingv.it/event/1375969)
- Dipartimento della Protezione Civile — «I bambini di San Giuliano» — [link](https://servizio-nazionale.protezionecivile.gov.it/static/c3af747c828efe603dd059eaf7d5a8aa/i-bambini-di-san-giuliano.pdf)
- Corte di Appello di Campobasso, sentenza n. 50/2009 del 25 febbraio 2009, nel dossier della Regione Emilia-Romagna sul crollo della scuola — [link](https://territorio.regione.emilia-romagna.it/codice-territorio/sismica/dossier-sentenze-della-causa-penale-conseguente-al-crollo-delledificio-scolastico-jovine-di-san-giuliano-di-puglia)
- Corte di Cassazione, sezione IV penale, sentenza n. 24732, decisa il 28 gennaio 2010 e depositata il 1° luglio 2010 (copia con i nomi abbreviati su un sito privato: non l’abbiamo trovata su un sito istituzionale) — [link](https://www.certifico.com/news/22-news/news-generali/3181-il-31-ottobre-2002-crollo-edificio-scolastico-s-giuliano)
- Presidenza del Consiglio dei ministri — Ordinanza n. 3274 del 20 marzo 2003, articolo 2. Gazzetta Ufficiale n. 105 dell’8 maggio 2003, S.O. n. 72 — [link](https://zonesismiche.mi.ingv.it/documenti/gazzetta.pdf)
- Decreto-legge 31 dicembre 2007, n. 248, articolo 20, comma 5: termine delle verifiche (Normattiva, testo in vigore letto il 22 dicembre 2026) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2007-12-31;248~art20)
- Decreto-legge 9 febbraio 2017, n. 8, articolo 20-bis: verifiche sismiche delle scuole (Normattiva, testo in vigore letto il 22 dicembre 2026) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2017-02-09;8~art20bis)
- Dipartimento della Protezione Civile — Programma nazionale di prevenzione sismica (gli edifici pubblici rilevanti) — [link](https://www.protezionecivile.gov.it/static/f7c472dd7f12ba1e30d7b02ccb325da5/programma-nazionale-di-prevenzione-sismica.pdf)
- Ministero dell’istruzione e del merito — Verifiche di vulnerabilità sismica (avviso n. 79378 del 6 ottobre 2026) — [link](https://www.istruzione.it/edilizia_scolastica/verifiche-vuln-antisism.shtml)
- Corte dei conti (2018). Il piano straordinario di messa in sicurezza degli edifici scolastici nelle zone a rischio sismico, delibera n. 18/2018/G (copia sul sito dell’ANCE di Reggio Calabria) — [link](https://reggiocalabria.ance.it/wp-content/uploads/sites/39/2018/09/relazione.pdf)
- Camera dei deputati, Servizio studi (2022). Edilizia scolastica e sicurezza nelle scuole — [link](https://www.camera.it/temiap/documentazione/temi/pdf/1105567.pdf)
- Goretti, A. (2006). Spatial cluster analysis and site effects in San Giuliano based on building typology and damage data collected after the 2002 Molise earthquake. Bollettino di Geofisica Teorica ed Applicata, 47, 39-52 — [link](https://bgo.ogs.it/node/428)
- Cara, F. e altri (2005). The role of site effects on the intensity anomaly of San Giuliano di Puglia inferred from aftershocks of the Molise, central southern Italy, sequence, November 2002. Bulletin of the Seismological Society of America, 95(4), 1457-1468 (letto il riassunto) — [link](https://doi.org/10.1785/0120040031)
- Strollo, A. e altri (2007). Site effects of the 2002 Molise earthquake, Italy: analysis of strong motion, ambient noise, and synthetic data from 2D modelling in San Giuliano di Puglia. Bulletin of Earthquake Engineering, 5(3), 347-362 — [link](https://doi.org/10.1007/s10518-007-9033-6)
- Puglia, R., Lanzo, G., Pagliaroli, A., Sica, S. e Silvestri, F. (2007). Ground motion amplification in San Giuliano di Puglia (southern Italy) during the 2002 Molise earthquake. Atti di convegno, Salonicco (letto il riassunto; schema della figura) — [link](https://ricerca.unich.it/handle/11564/641195)
- Lanzo, G. e Pagliaroli, A. (2009). Numerical modeling of site effects at San Giuliano di Puglia (southern Italy) during the 2002 Molise seismic sequence. Journal of Geotechnical and Geoenvironmental Engineering, 135(9), 1295-1313 (letto il riassunto) — [link](https://doi.org/10.1061/%28ASCE%29GT.1943-5606.0000055)
- Fierro, T. e altri (2022). Effects of local soil conditions on the seismic response of the historical area in San Giuliano di Puglia (Italy). In: Geotechnical Engineering for the Preservation of Monuments and Historic Sites III, 847-858 — [link](https://doi.org/10.1201/9781003308867-65)
- Augliera, P. e altri (2004). Site amplification in the epicentral area of the 31/10/2002 earthquake (Molise, Italy): comparison between damage data, microtremors, weak- and strong-motions. 13th World Conference on Earthquake Engineering, Vancouver, n. 725 — [link](https://doi.org/10.71846/13-wcee-1962)
- Indirli, M., Clemente, P. e Spadoni, B. (2004). The reconstruction of San Giuliano di Puglia after the October 31st 2002 earthquake. 13th World Conference on Earthquake Engineering, Vancouver, n. 1805 — [link](https://doi.org/10.71846/13-wcee-2209)
- Vallée, M. e Di Luccio, F. (2005). Source analysis of the 2002 Molise, southern Italy, twin earthquakes (10/31 and 11/01). Geophysical Research Letters, 32(12) (letto il riassunto) — [link](https://doi.org/10.1029/2005GL022687)

#### 2009, L’Aquila: cosa successe sotto la città

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/2009-l-aquila.mdx)

- Dipartimento della Protezione Civile — Il terremoto in Abruzzo — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-abruzzo/)
- Dipartimento della Protezione Civile — Un anno in dieci punti: 6 aprile 2009 - 6 aprile 2010 — [link](https://www.protezionecivile.gov.it/it/approfondimento/un-anno-in-dieci-punti--6-aprile-2009---6-aprile-2010/)
- Dipartimento della Protezione Civile — Piano nazionale per la prevenzione del rischio sismico — [link](https://rischi.protezionecivile.gov.it/it/approfondimento/piano-nazionale-la-prevenzione-del-rischio-sismico/)
- Galli, P. e Camassi, R. (a cura di, 2009). Rapporto sugli effetti del terremoto aquilano del 6 aprile 2009. Rapporto congiunto Dipartimento della Protezione Civile-INGV — [link](https://www.protezionecivile.gov.it/static/4f16aae5dcb100c5c7d8fc2f8ad899ea/Elenco_centri_abitati_danneggiati.pdf)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del 6 aprile 2009; posizioni dei paesi nella mappa — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGV — Terremoto del 6 aprile 2009 (servizio eventi; dallo stesso servizio le altre scosse e i dati della figura) — [link](https://terremoti.ingv.it/event/1895389)
- INGVterremoti (6 aprile 2019). Ricordando il terremoto del 6 aprile 2009: 1) La sequenza sismica e la struttura del sistema di faglie — [link](https://ingvterremoti.com/2019/04/06/ricordando-il-terremoto-del-6-aprile-2009-1-la-sequenza-sismica-e-la-struttura-del-sistema-di-faglie/)
- INGVterremoti (11 aprile 2019). Ricordando il terremoto del 6 aprile 2009: 2) Modelli di faglia — [link](https://ingvterremoti.com/2019/04/11/ricordando-il-terremoto-del-6-aprile-2009-2-modelli-di-faglia/)
- INGVterremoti (19 aprile 2019). Ricordando il terremoto del 6 aprile 2009: 3) Geologia e paleosismologia delle faglie abruzzesi — [link](https://ingvterremoti.com/2019/04/19/ricordando-il-terremoto-del-6-aprile-2009-3-geologia-e-paleosismologia-delle-faglie-abruzzesi/)
- INGVterremoti (6 aprile 2025). L’Aquila 6 aprile 2009: nuovo studio tomografico sulla faglia di Paganica — [link](https://ingvterremoti.com/2025/04/06/laquila-6-aprile-2009-nuovo-studio-tomografico-sulla-faglia-di-paganica/)
- INGVterremoti (2 settembre 2026). Faglie attive silenti riconosciute con dati geologici come lacune sismiche dell’Appennino centrale — [link](https://ingvterremoti.com/2026/09/02/la-sequenza-sismica-nellitalia-centrale-dalla-faglia-del-monte-vettore-monte-bove-allidentificazione-geologica-di-faglie-attive-silenti/)
- Galli, P. e altri (2009). Il terremoto aquilano del 6 aprile 2009: rilievo macrosismico, effetti di superficie ed implicazioni sismotettoniche. Il Quaternario, 22(2) — [link](https://amq.aiqua.it/index.php/amq/article/view/303)
- EMERGEO Working Group (2010). Evidence for surface rupture associated with the Mw 6.3 L’Aquila earthquake sequence of April 2009 (central Italy). Terra Nova, 22, 43-51 (letto il riassunto) — [link](https://doi.org/10.1111/j.1365-3121.2009.00915.x)
- INGV, gruppo EMERGEO — L’Aquila 2009 (la pagina sulle rotture in superficie) — [link](https://emergeo.ingv.it/emergenze-concluse/l-aquila-2009)
- Cirella, A. e altri (2012). Complexity of the rupture process during the 2009 L’Aquila, Italy, earthquake. Geophysical Journal International, 190, 607-621 (letto il riassunto) — [link](https://doi.org/10.1111/j.1365-246X.2012.05505.x)
- Pacor, F. e altri (2011). Characteristics of strong ground motions from the L’Aquila (Mw = 6.3) earthquake and its strongest aftershocks. Bollettino di Geofisica Teorica ed Applicata, 52(3), 471-490 — [link](https://bgo.ogs.it/issues/2011-vol-52-3/characteristics-strong-ground-motions-laquila-mw-63-earthquake-and-its)
- Tertulliani, A., Leschiutta, I., Bordoni, P. e Milana, G. (2012). Damage distribution in L’Aquila city (central Italy) during the 6 April 2009 earthquake. Bulletin of the Seismological Society of America, 102, 1543-1553 (letto il riassunto) — [link](https://doi.org/10.1785/0120110205)
- Azzaro, R. e altri (2011). The L’Aquila 2009 earthquake: an application of the European Macroseismic Scale to the damage survey in the epicentral area. Bollettino di Geofisica Teorica ed Applicata, 52(3), 561-581 — [link](https://bgo.ogs.it/issues/2011-vol-52-3/laquila-2009-earthquake-application-european-macroseismic-scale-damage-survey)
- Malagnini, L. e altri (2012). Control of pore fluid pressure diffusion on fault failure mode: insights from the 2009 L’Aquila seismic sequence. Journal of Geophysical Research, 117, B05302 (letto il riassunto) — [link](https://doi.org/10.1029/2011JB008911)

#### Il processo «Grandi Rischi»: cosa è successo dopo L’Aquila

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/il-processo-grandi-rischi.mdx)

- Tribunale dell’Aquila (22 ottobre 2012). Sentenza n. 380/2012, motivazione (copia pubblicata dalla rivista Questione Giustizia; lette le parti citate) — [link](https://www.questionegiustizia.it/data/doc/143/tribunale_di_laquila_sentenza_condanna_grandi_rischi_terremoto.pdf)
- Corte d’appello dell’Aquila (10 novembre 2014). Sentenza, motivazione depositata il 6 febbraio 2015 (copia della rivista Diritto Penale Contemporaneo, sull’Internet Archive; lette le parti citate) — [link](https://web.archive.org/web/20190516223621/https://www.penalecontemporaneo.it/upload/1423587968CA_LAquila_GrandiRischi.pdf)
- Corte di Cassazione, quarta sezione penale (20 novembre 2015). Sentenza n. 12478/2016, motivazione depositata il 24 marzo 2016 (copia della rivista Giurisprudenza Penale; lette le parti citate) — [link](https://www.giurisprudenzapenale.com/wp-content/uploads/2016/04/terremoto-sentenza.pdf)
- Verbale della riunione del 31 marzo 2009 (trascrizione integrale pubblicata dalla rivista Focus) — [link](https://www.focus.it/scienza/terremoto-dellaquila-il-verbale-integrale-della-riunione-della-commissione-grandi-rischi)
- Dipartimento della Protezione Civile — Il terremoto in Abruzzo — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/il-terremoto-abruzzo/)
- Dipartimento della Protezione Civile — Decreto del Presidente del Consiglio dei ministri del 7 ottobre 2011: riorganizzazione della Commissione nazionale per la previsione e la prevenzione dei grandi rischi — [link](https://www.protezionecivile.gov.it/it/normativa/dpcm-del-7-ottobre-2011--riorganizzazione-della-commissione-nazionale-per-i-grandi-rischi/)
- Dipartimento della Protezione Civile — Decreto del Ministro per la Protezione civile e le politiche del mare dell’8 febbraio 2023 (regole della Commissione) — [link](https://www.protezionecivile.gov.it/it/normativa/decreto-del-ministro-la-protezione-civile-e-le-politiche-del-mare-dell8-febbraio-2023/)
- Jordan, T. H., Chen, Y.-T., Gasparini, P., Madariaga, R., Main, I., Marzocchi, W., Papadopoulos, G., Sobolev, G., Yamaoka, K. e Zschau, J. (ICEF, 2011). Operational Earthquake Forecasting. State of Knowledge and Guidelines for Utilization. Rapporto della commissione internazionale nominata dalla Protezione Civile; pubblicato su Annals of Geophysics, 54(4), doi 10.4401/ag-5350 — [link](https://rischi.protezionecivile.gov.it/static/b263aeefdd6803efac719b5a4131b912/ICEF_FinalReport_enpdf.pdf)
- Dipartimento della Protezione Civile — Commissione internazionale sulla previsione dei terremoti (ICEF): prefazione e riassunto del rapporto finale in italiano, 30 maggio 2011 — [link](https://rischi.protezionecivile.gov.it/static/e74687ef8ed552217a628020a31a5e80/ICEF_Final_Report_IT_prefazione_e_riassunto_DLC.pdf)
- INGVterremoti (11 novembre 2019). Alcune riflessioni in caso di una sequenza sismica come quella di Sora-Balsorano del 7 novembre 2019 — [link](https://ingvterremoti.com/2019/11/11/alcune-riflessioni-in-caso-di-una-sequenza-sismica-come-quella-di-sora-balsorano-del-7-novembre-2019/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Scolobig, A., Mechler, R., Komendantova, N., Liu, W., Schröter, D. e Patt, A. (2014). The Co-Production of Scientific Advice and Decision Making under Uncertainty: Lessons from the 2009 L’Aquila Earthquake, Italy. Planet@Risk, 2(2), 71-76 (scritto prima dell’appello) — [link](https://pure.iiasa.ac.at/id/eprint/10946/1/52_Scolobig-52-686-6-PB.pdf)
- Imperiale, A. J. e Vanclay, F. (2019). Reflections on the L’Aquila trial and the social dimensions of disaster risk. Disaster Prevention and Management, 28(4), 434-445 (letto il riassunto) — [link](https://doi.org/10.1108/DPM-01-2018-0030)
- Ciccozzi, A. (2016). Forms of truth in the trial against the Commission for Major Risks. Archivio antropologico mediterraneo, 18(2), 65-81 (l’autore fu consulente dell’accusa) — [link](https://ricerca.univaq.it/handle/11697/109191)
- Amato, A. (2025). Raccolta di scritti sulla vicenda del processo dell’Aquila. Miscellanea INGV, 100 (letta l’introduzione; l’autore parla a titolo personale) — [link](https://doi.org/10.13127/misc/100)
- AAAS (30 giugno 2010). AAAS Protests Charges Against Scientists Who Failed to Predict Earthquake — [link](https://www.aaas.org/news/aaas-protests-charges-against-scientists-who-failed-predict-earthquake)

#### 2012, l’Emilia: due scosse e i capannoni crollati

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/2012-l-emilia.mdx)

- Dipartimento della Protezione Civile — The earthquake in Northern Italy (la pagina sull’emergenza del 2012) — [link](https://servizio-nazionale.protezionecivile.gov.it/en/pagina-base/earthquake-northern-italy/)
- Dipartimento della Protezione Civile — Earthquake in Emilia-Romagna and Lombardy, 2012 (le vittime del 20 maggio) — [link](https://emergenze.protezionecivile.gov.it/en/seismic/emilia-romagna-and-lombardy-earthquake-2012/)
- Galli, P., Castenetto, S. e Peronace, E. (2012). Terremoti dell’Emilia — Maggio 2012. Rilievo macrosismico MCS speditivo. Rapporto finale, 15 giugno 2012. Dipartimento della Protezione Civile — [link](https://emergenze.protezionecivile.gov.it/static/77e7020dd1a9fc81d1f9c772a55d3de2/TerremotoEmiliaMCS.pdf)
- INGV — Servizio eventi (FDSN): le scosse di magnitudo 4 o più tra il 19 maggio e il 4 giugno 2012, dati della figura — [link](https://webservices.ingv.it/fdsnws/event/1/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Besutti, G. e Collini, G. (2019). Sistema di sorveglianza epidemiologica degli infortuni lavorativi mortali (INFORMO), anni 2005-2017. Regione Emilia-Romagna — [link](https://www.regione.emilia-romagna.it/sicurezza-nei-luoghi-di-lavoro/documentazione/studi-ricerche-documenti/2019/comitato-17-giugno-2019_report-informo-2005-2017.pdf/@@download/file/COMITATO%2017%20GIUGNO%202019_report%20informo%202005%20-%202017.pdf)
- Regione Emilia-Romagna, Nucleo di valutazione, ed ERVET (2015). Area del sisma 2012. Monitoraggio degli investimenti per la ricostruzione (la cassa integrazione) — [link](https://politicheterritoriali.regione.emilia-romagna.it/nucleo-valutazione/pubblicazioni/report_sisma/@@download/file)
- Regione Emilia-Romagna e Commissario straordinario alla ricostruzione (2026). 14 anni dal sisma. Dallo stato di emergenza allo stato di ricostruzione — [link](https://www.regione.emilia-romagna.it/terremoto/speciali/report-14-anni-dal-sisma_r05.pdf/@@download/file)
- Regione Emilia-Romagna, delibera della Giunta n. 1677 del 24 ottobre 2005, allegati A e B: la classificazione sismica dei comuni — [link](https://territorio.regione.emilia-romagna.it/codice-territorio/disciplina-regionale/sismica/1677_2005.pdf/@@download/file)
- Decreto-legge 6 giugno 2012, n. 74, convertito dalla legge 1° agosto 2012, n. 122, articolo 3, commi 7-10 (Normattiva, testo in vigore letto il 23 dicembre 2026) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2012-06-06;74~art3)
- Gruppo di lavoro Agibilità sismica dei capannoni industriali (2012). Linee di indirizzo per interventi locali e globali su edifici industriali monopiano non progettati con criteri antisismici — [link](https://salute.regione.emilia-romagna.it/siseps/applicazioni/piano-emergenze-sanita-pubblica/files/Linee_di_indirizzo_GDL_CapannoniDEF_DPC.pdf/@@download/file/Linee_di_indirizzo_GDL_Capannoni%20DEF_DPC.pdf)
- Decreto legislativo 9 aprile 2008, n. 81, articoli 20, 28, 50 e 63 (Normattiva, testo in vigore letto il 23 dicembre 2026; il link apre l’articolo 50) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2008-04-09;81~art50)
- Decreto legislativo 9 aprile 2008, n. 81, allegato IV, punto 1.1.1 (copia sul sito della Regione Toscana) — [link](https://www.regione.toscana.it/documents/10180/320308/Decreto%20Legislativo%209%20aprile%202008%20n.%2081/bdfe1b48-93e3-4c4f-941b-bec0fddff5b3)
- Magliulo, G., Ercolino, M., Petrone, C., Coppola, O. e Manfredi, G. (2014). The Emilia Earthquake: Seismic Performance of Precast Reinforced Concrete Buildings. Earthquake Spectra, 30(2), 891-912 — [link](https://doi.org/10.1193/091012eqs285m)
- Bournas, D. A., Negro, P. e Taucer, F. F. (2014). Performance of industrial buildings during the Emilia earthquakes in Northern Italy and recommendations for their strengthening. Bulletin of Earthquake Engineering, 12(5), 2383-2404 — [link](https://doi.org/10.1007/s10518-013-9466-z)
- Savoia, M., Buratti, N. e Vincenzi, L. (2017). Damage and collapses in industrial precast buildings after the 2012 Emilia earthquake. Engineering Structures, 137, 162-180 — [link](https://doi.org/10.1016/j.engstruct.2017.01.059)
- Minghini, F., Ongaretto, E., Ligabue, V., Savoia, M. e Tullini, N. (2016). Observational failure analysis of precast buildings after the 2012 Emilia earthquakes. Earthquakes and Structures, 11(2), 327-346 (letto il riassunto) — [link](https://doi.org/10.12989/eas.2016.11.2.327)

#### 2016–2017, Centro Italia: tanti terremoti forti in cinque mesi

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/2016-2017-il-centro-italia.mdx)

- Dipartimento della Protezione Civile — Terremoto Centro Italia 2016-2017 — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-centro-italia-2016/)
- Dipartimento della Protezione Civile (22 agosto 2018). I numeri del sisma in Centro Italia — [link](https://emergenze.protezionecivile.gov.it/static/f438b5ebc904a11a47dd5db891db0fbb/Relazione_di_aggiornamento_numeri_dell_emergenza__22_agosto_2018_.pdf)
- Commissario Straordinario Ricostruzione Sisma 2016 — Ricostruire è prevenire. Rapporto 2026 — [link](https://sisma2016.gov.it/wp-content/uploads/2026/06/INVITALIA_IMPAGINATO_290626.pdf)
- INGV — Terremoto del 30 ottobre 2016 (servizio eventi; dallo stesso servizio le altre scosse e i dati della figura) — [link](https://terremoti.ingv.it/event/8863681)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del 24 agosto, 26 e 30 ottobre 2016 e 18 gennaio 2017 — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGVterremoti (24 agosto 2026). Dieci anni dalla sequenza in Italia centrale: cosa abbiamo imparato dalla scienza — [link](https://ingvterremoti.com/2026/08/24/dieci-anni-dalla-sequenza-in-italia-centrale-cosa-abbiamo-imparato-dalla-scienza/)
- INGVterremoti (20 agosto 2026). Una story map per raccontare la lunga sequenza sismica in Italia centrale del 2016-17 e la risposta dell’INGV — [link](https://ingvterremoti.com/2026/08/20/una-story-map-per-raccontare-la-lunga-sequenza-sismica-in-italia-centrale-del-2016-17-e-la-risposta-dellingv/)
- INGVterremoti (18 novembre 2026). Le faglie della sequenza del 2016-2017 in centro Italia nel portale della Sorgente Estesa — [link](https://ingvterremoti.com/2026/11/18/le-faglie-della-sequenza-del-2016-2017-in-centro-italia-nel-portale-della-sorgente-estesa/)
- INGVterremoti (21 dicembre 2026). Il terremoto di Norcia del 2016: l’evoluzione della rottura nello spazio e nel tempo — [link](https://ingvterremoti.com/2026/12/21/il-terremoto-di-norcia-del-2016-levoluzione-della-rottura-nello-spazio-e-nel-tempo/)
- INGVterremoti (2 settembre 2026). Faglie attive silenti riconosciute con dati geologici come lacune sismiche dell’Appennino centrale — [link](https://ingvterremoti.com/2026/09/02/la-sequenza-sismica-nellitalia-centrale-dalla-faglia-del-monte-vettore-monte-bove-allidentificazione-geologica-di-faglie-attive-silenti/)
- Gruppo operativo QUEST, a cura di Tertulliani, A. e Azzaro, R. (2016). Rilievo macrosismico per i terremoti nell’Italia centrale. Aggiornamento dopo le scosse del 26 e 30 ottobre 2016 (al 21 dicembre 2016). INGV — [link](https://doi.org/10.5281/zenodo.238778)
- Gruppo di Lavoro INGV sul terremoto in centro Italia (2016). Rapporto di sintesi sul terremoto in centro Italia Mw 6.5 del 30 ottobre 2016 (rapporto preliminare) — [link](https://doi.org/10.5281/zenodo.166019)
- Grünthal, G. (a cura di) (2019). Scala Macrosismica Europea 1998 (EMS-98). Edizione italiana a cura di Tertulliani, A., Azzaro, R. e Buffarini, G. (la tabella sintetica) — [link](https://doi.org/10.2312/EMS-98.full.it)
- Rossi, A. e altri (2019). The 2016–2017 earthquake sequence in Central Italy: macroseismic survey and damage scenario through the EMS-98 intensity assessment. Bulletin of Earthquake Engineering, 17, 2407-2431 (letto il riassunto) — [link](https://doi.org/10.1007/s10518-019-00556-w)
- Chiaraluce, L. e altri (2017). The 2016 Central Italy Seismic Sequence: A First Look at the Mainshocks, Aftershocks, and Source Models. Seismological Research Letters, 88(3), 757-771 (letto il riassunto) — [link](https://doi.org/10.1785/0220160221)
- Scognamiglio, L. e altri (2018). Complex Fault Geometry and Rupture Dynamics of the Mw 6.5, 30 October 2016, Central Italy Earthquake. Journal of Geophysical Research: Solid Earth (letto il riassunto) — [link](https://doi.org/10.1002/2018JB015603)
- INGVterremoti (19 aprile 2022). La sequenza sismica 2016-2017 nell’Appennino centrale: assetto crostale e sismotettonica — [link](https://ingvterremoti.com/2022/04/19/la-sequenza-sismica-2016-2017-nellappennino-centrale-assetto-crostale-e-sismotettonica/)
- Cheloni, D. e altri (2017). Geodetic model of the 2016 Central Italy earthquake sequence inferred from InSAR and GPS data. Geophysical Research Letters, 44, 6778-6787 (letto il riassunto) — [link](https://doi.org/10.1002/2017GL073580)
- Improta, L. e altri (2019). Multi-segment rupture of the 2016 Amatrice-Visso-Norcia seismic sequence (central Italy) constrained by the first high-quality catalog of Early Aftershocks. Scientific Reports, 9, 6921 — [link](https://doi.org/10.1038/s41598-019-43393-2)
- Walters, R. J. e altri (2018). Dual control of fault intersections on stop-start rupture in the 2016 Central Italy seismic sequence. Earth and Planetary Science Letters, 500, 1-14 (letto il riassunto) — [link](https://doi.org/10.1016/j.epsl.2018.07.043)

#### 2022, il terremoto in mare davanti alle Marche

*Terremoti nella storia* · [leggi l’articolo](contenuti/articoli/2022-la-costa-marchigiana.mdx)

- INGV — Terremoto Mw 5,5 del 9 novembre 2022, ore 07:07 italiane, Costa Marchigiana Pesarese, catalogo dei terremoti (evento 33301831) — [link](https://terremoti.ingv.it/event/33301831)
- INGV — Evento sismico del 9 novembre 2022, Ml 5.7 (Mw 5.5), al largo della Costa Marchigiana Pesarese, blog INGVterremoti, 9 novembre 2022 — [link](https://ingvterremoti.com/2022/11/09/evento-sismico-del-09-novembre-2022-ml-5-7-mw-5-5-al-largo-della-costa-marchigiana-pesarese/)
- INGV — «Hai Sentito Il Terremoto» (HSIT): questionari e gradi stimati per la scossa del 9 novembre 2022 (dati della figura) — [link](https://doi.org/10.13127/HSIT)
- Gruppo Operativo QUEST (2022). Rilievo macrosismico Mw 5.5 costa marchigiana pesarese del 9/11/2022. Rapporto finale del 15 novembre 2022. INGV — [link](https://www.earth-prints.org/handle/2122/15794)
- INGV — Analisi dello scuotimento prodotto dal terremoto (Mw 5.5) del 9 novembre 2022 al largo della costa adriatica tra Ancona e Pesaro, a cura di L. Luzi, S. Sgobba e altri, blog INGVterremoti, 21 dicembre 2022 — [link](https://ingvterremoti.com/2022/12/21/analisi-dello-scuotimento-prodotto-dal-terremoto-mw-5-5-del-9-novembre-2022-al-largo-della-costa-adriatica-tra-ancona-e-pesaro/)
- INGV — Il terremoto in Adriatico del 9 novembre 2022 e la quasi-allerta tsunami, a cura di A. Amato, A. Piatanesi, L. Cugliari e S. Filosa, blog INGVterremoti, 15 novembre 2022 — [link](https://ingvterremoti.com/2022/11/15/il-terremoto-in-adriatico-del-9-novembre-2022-e-la-quasi-allerta-tsunami/)
- CAT-INGV — Messaggio di informazione del 9 novembre 2022, ore 07:13 — [link](https://cat.ingv.it/images/IT_09.11.22_Marche_Messaggio_Italiano.pdf)
- Dipartimento della Protezione Civile — Terremoto: magnitudo 5.7 nelle Marche, comunicato stampa, 9 novembre 2022 — [link](https://www.protezionecivile.gov.it/it/comunicato-stampa/terremoto-magnitudo-57-nelle-marche/)
- Dipartimento della Protezione Civile — Ordinanza n. 991 del 3 maggio 2023 (eventi sismici nei Comuni di Ancona, Fano e Pesaro) — [link](https://www.protezionecivile.gov.it/static/899eaa4900947ad6280c2749c1033d07/ocdpc-n-991-del-3-maggio-2023.pdf)
- INGV — Perché si comunica la magnitudo Richter e non la durata del terremoto?, blog INGVterremoti, 29 marzo 2023 (piani alti) — [link](https://ingvterremoti.com/2023/03/29/perche-si-comunica-la-magnitudo-richter-e-non-la-durata-del-terremoto/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo del 1930 e del 1972 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- INGV — Il terremoto del 30 ottobre 1930 a Senigallia tra «casette asismiche» e modernizzazione urbanistica, blog INGVterremoti, 29 ottobre 2021 — [link](https://ingvterremoti.com/2021/10/29/il-terremoto-del-30-ottobre-1930-a-senigallia-tra-casette-asismiche-e-modernizzazione-urbanistica/)
- INGV — I terremoti del 1972 nell’anconetano, blog INGVterremoti, 9 giugno 2022 — [link](https://ingvterremoti.com/2022/06/09/i-terremoti-del-1972-nellanconetano/)
- Antoncecchi, I. e altri (2020). Progetto SPOT - Sismicità Potenzialmente Innescabile Offshore e Tsunami: Report integrato di fine progetto. Ministero dello Sviluppo Economico — [link](https://doi.org/10.5281/zenodo.3732887)
- Carletti, F. e Gasperini, P. (2003). Lateral variations of seismic intensity attenuation in Italy. Geophysical Journal International, 155(3), 839–856 (letto il riassunto) — [link](https://doi.org/10.1111/j.1365-246X.2003.02073.x)
- Sbarra, P. e altri (2023). Inferring the depth and magnitude of pre-instrumental earthquakes from intensity attenuation curves. Natural Hazards and Earth System Sciences, 23, 1007–1028 — [link](https://doi.org/10.5194/nhess-23-1007-2023)
- Pezzo, G. e altri (2023). Seismic source identification of the 9 November 2022 Mw 5.5 offshore Adriatic sea (Italy) earthquake from GNSS data and aftershock relocation. Scientific Reports, 13, 11474 — [link](https://doi.org/10.1038/s41598-023-38150-5)
- Maesano, F. E. e altri (2023). Buried Alive: Imaging the 9 November 2022, Mw 5.5 Earthquake Source on the Offshore Adriatic Blind Thrust Front of the Northern Apennines (Italy). Geophysical Research Letters, 50(11), e2022GL102299 — [link](https://doi.org/10.1029/2022GL102299)
- Safarzadeh, E. e altri (2025). New geological constraints on the subsurface structure of the 2022 Fano-Pesaro Mw 5.5 earthquake sequence area (Adriatic Sea, Italy) from legacy seismic reflection images and deep well information. Solid Earth, 16, 1073–1096 — [link](https://doi.org/10.5194/se-16-1073-2025)
- Lavecchia, G. e altri (2024). Slowly Deforming Megathrusts within the Continental Lithosphere: A Case from Italy. GSA Today, 34(1), 4–10 — [link](https://doi.org/10.1130/GSATG573A.1)
- Petracchini, L. e altri (2025). Thrust fault maturity and coseismic behavior: Insights from the 2022 Mw5.8 Adriatic offshore earthquake. Earth and Planetary Science Letters, 669, 119591 — [link](https://doi.org/10.1016/j.epsl.2025.119591)

#### Terremoti e vulcani

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/terremoti-e-vulcani.mdx)

- INGV, Osservatorio Vesuviano — La storia dell’Osservatorio Vesuviano — [link](https://www.ov.ingv.it/index.php/la-sezione/chi-siamo/la-storia-dell-osservatorio-vesuviano)
- INGV, Osservatorio Vesuviano — Vesuvio, stato attuale (bollettino di ottobre 2026) — [link](https://www.ov.ingv.it/index.php/monitoraggio-sismico-e-vulcanico/vesuvio/vesuvio-stato-attuale)
- INGV, Osservatorio Vesuviano — Sala di Monitoraggio — [link](https://www.ov.ingv.it/index.php/monitoraggio-sismico-e-vulcanico-2/infrastrutture/sala-monitoraggio)
- INGV, Osservatorio Etneo — La Sala Operativa — [link](https://www.ct.ingv.it/monitoraggio-e-sorveglianza/la-sala-operativa)
- Protezione Civile — Vulcani d’Italia: Ischia — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/ischia/)
- Protezione Civile — Rischio vulcanico: attività (chi sorveglia, livelli di allerta, Commissione Grandi Rischi) — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/attivita/)
- Protezione Civile — Rischio vulcanico: i vulcani in Italia, con le schede di Vesuvio, Etna, Stromboli, Vulcano, Ischia, Colli Albani e vulcani sottomarini — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/)
- Azzaro, R., Pucci, S., Nappi, R., De Martini, P. M., Branca, S. e altri (gruppo EMERGEO) — La fagliazione superficiale prodotta dal terremoto etneo del 26 dicembre 2018, Mw 4.9, blog INGVterremoti, 6 marzo 2019 — [link](https://ingvterremoti.com/2019/03/06/la-fagliazione-superficiale-prodotta-dal-terremoto-etneo-del-26-dicembre-2018-mw-4-9/)
- Ciuccarelli, C. e Mariotti, D. — I terremoti nella storia: 28 luglio 1883, la catastrofe di Casamicciola sull’isola d’Ischia, blog INGVterremoti, 27 luglio 2018 — [link](https://ingvterremoti.com/2018/07/27/i-terremoti-nella-storia-28-luglio-1883-la-catastrofe-di-casamicciola-sullisola-dischia/)
- INGVterremoti — Cinque anni dal terremoto di Casamicciola del 21 agosto 2017, 21 agosto 2022 — [link](https://ingvterremoti.com/2022/08/21/cinque-anni-dal-terremoto-di-casamicciola-del-21-agosto-2017/)
- USGS Volcano Hazards Program — Monitoring volcano seismicity provides insight to volcanic structure — [link](https://www.usgs.gov/programs/VHP/monitoring-volcano-seismicity-provides-insight-volcanic-structure)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV. Dati del grafico sulle profondità, elaborazione di Quake Italia — [link](https://doi.org/10.13127/ISIDe)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Dati del grafico su magnitudo e intensità — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Azzaro, R., Barbano, M. S., D’Amico, S. e Tuvè, T. (2006). The attenuation of seismic intensity in the Etna region and comparison with other Italian volcanic districts. Annals of Geophysics, 49 — [link](https://doi.org/10.4401/ag-3113)
- Milana, G., Rovelli, A., De Sortis, A., Calderoni, G., Coco, G., Corrao, M. e Marsan, P. (2008). The Role of Long-Period Ground Motions on Magnitude and Damage of Volcanic Earthquakes on Mt. Etna, Italy. Bulletin of the Seismological Society of America, 98(6), 2724–2738 — [link](https://doi.org/10.1785/0120080072)
- Pessina, V., Meroni, F., Azzaro, R. e D’Amico, S. (2021). Applying Simulated Seismic Damage Scenarios in the Volcanic Region of Mount Etna (Sicily): A Case-Study From the MW 4.9, 2018 Earthquake. Frontiers in Earth Science, 9, 629184 — [link](https://doi.org/10.3389/feart.2021.629184)
- Urlaub, M., Petersen, F., Gross, F., Bonforte, A., Puglisi, G., Guglielmino, F. e altri (2018). Gravitational collapse of Mount Etna’s southeastern flank. Science Advances, 4, eaat9700 — [link](https://doi.org/10.1126/sciadv.aat9700)
- Scarfì, L., Barreca, G., Cassisi, C. e Langer, H. (2025). Earthquake clustering and structural modelling unravel volcano-tectonic complexity beneath Mount Etna. Scientific Reports, 15, 18607 — [link](https://doi.org/10.1038/s41598-025-03321-z)
- Biggs, J., Ebmeier, S. K., Aspinall, W. P., Lu, Z., Pritchard, M. E., Sparks, R. S. J. e Mather, T. A. (2014). Global link between deformation and volcanic eruption quantified by satellite imagery. Nature Communications, 5, 3471 — [link](https://doi.org/10.1038/ncomms4471)
- Giordano, G. e De Astis, G. (2021). The summer 2019 basaltic Vulcanian eruptions (paroxysms) of Stromboli. Bulletin of Volcanology, 83 — [link](https://doi.org/10.1007/s00445-020-01423-2)
- CAT-INGV — Stromboli, 4 dicembre 2022: tsunami sì o tsunami no? — [link](https://cat.ingv.it/it/media-e-documenti/news-it/371-stromboli-4-dicembre-2022-tsunami-si-o-tsunami-no)
- INGV — Marsili (scheda del vulcano) — [link](https://www.ingv.it/marsili)

#### Campi Flegrei: la caldera che respira

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/campi-flegrei.mdx)

- INGV – Osservatorio Vesuviano, Bollettino di sorveglianza Campi Flegrei, novembre 2026 (pubblicato il 7 dicembre 2026) — [link](https://www.ov.ingv.it/index.php/monitoraggio-e-infrastrutture/bollettini-tutti/bollett-mensili-cf/anno-2026-3/2100-bollettino-mensile-campi-flegrei-2026-11/file)
- INGV – Osservatorio Vesuviano, Bollettino di sorveglianza Campi Flegrei, ottobre 2026 (pubblicato il 9 novembre 2026) — [link](https://www.ov.ingv.it/index.php/monitoraggio-e-infrastrutture/bollettini-tutti/bollett-mensili-cf/anno-2026-3/2027-bollettino-mensile-campi-flegrei-2026-10/file)
- INGV – Osservatorio Vesuviano — I Campi Flegrei: inquadramento — [link](https://www.ov.ingv.it/index.php/monitoraggio-sismico-e-vulcanico/campi-flegrei/flegrei-inquadramento)
- INGV – Osservatorio Vesuviano — Il bradisismo (Serapeo e crisi del 1969–72 e 1982–84) — [link](https://www.ov.ingv.it/index.php/il-bradisismo)
- INGV – Osservatorio Vesuviano — L’eruzione di Monte Nuovo (1538) — [link](https://www.ov.ingv.it/index.php/flegrei-storia-eruttiva/le-eruzioni-principali/monte-nuovo)
- INGV – Osservatorio Vesuviano — La storia dell’Osservatorio Vesuviano — [link](https://www.ov.ingv.it/index.php/la-sezione/chi-siamo/la-storia-dell-osservatorio-vesuviano)
- INGV – Osservatorio Vesuviano — Comprendere i Campi Flegrei (domande e risposte) — [link](https://www.ov.ingv.it/index.php/divulgazione/comprendere-i-campi-flegrei)
- Dipartimento della Protezione Civile — Il bradisismo ai Campi Flegrei: linea del tempo — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/campi-flegrei/il-bradisismo-ai-campi-flegrei/linea-del-tempo/)
- Dipartimento della Protezione Civile — Il bradisismo ai Campi Flegrei: il fenomeno — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/campi-flegrei/il-bradisismo-ai-campi-flegrei/il-fenomeno/)
- Dipartimento della Protezione Civile — Il bradisismo ai Campi Flegrei: gli eventi del passato — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/campi-flegrei/il-bradisismo-ai-campi-flegrei/gli-eventi-del-passato/)
- Dipartimento della Protezione Civile — Il bradisismo. Sei preparato? — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/campi-flegrei/il-bradisismo-ai-campi-flegrei/sei-preparato/)
- Dipartimento della Protezione Civile — Pianificazione nazionale di emergenza per il rischio vulcanico ai Campi Flegrei — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/campi-flegrei/la-pianificazione-nazionale-di-emergenza-il-rischio-vulcanico-i-campi-flegrei/)
- Io non rischio — Campi Flegrei: cosa sapere — [link](https://iononrischio.protezionecivile.gov.it/it/preparati/vulcani/campi-flegrei/cosa-sapere/)
- INGV — catalogo dei terremoti, richiesta usata per i grafici — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&orderby=time-asc&limit=20000&starttime=2026-01-01&endtime=2027-01-01&lat=40.827&lon=14.139&maxradiuskm=8)
- INGV — catalogo dei terremoti, richiesta per la scossa del 27 settembre 2023 — [link](https://webservices.ingv.it/fdsnws/event/1/query?format=text&starttime=2023-09-27T00:00:00&endtime=2023-09-28T00:00:00&lat=40.827&lon=14.139&maxradiuskm=10&minmag=2.5)
- Giudicepietro, F. e D’Auria, L. (2013). Storia del dibattito scientifico sul Serapeo di Pozzuoli. Miscellanea INGV, 20 — [link](https://collane-editoriali.ingv.it/index.php/mi/article/view/171/pdf)
- Astort, A., Trasatti, E., Caricchi, L., Polcari, M., De Martino, P., Acocella, V. e Di Vito, M. A. (2024). Tracking the 2007–2023 magma-driven unrest at Campi Flegrei caldera (Italy). Communications Earth & Environment, 5, 506 — [link](https://doi.org/10.1038/s43247-024-01665-4)
- Caliro, S., Chiodini, G., Avino, R., Carandente, A. e altri (2025). Escalation of caldera unrest indicated by increasing emission of isotopically light sulfur. Nature Geoscience, 18, 167–174 — [link](https://doi.org/10.1038/s41561-024-01632-w)
- Bini, G., Chiodini, G., Avino, R., Santi, A. e altri (2026). Escalating soil CO₂ degassing correlates with ground uplift and seismicity during the ongoing unrest of Campi Flegrei (2005–2025). Science Advances, 12(41), eaei8075 — [link](https://doi.org/10.1126/sciadv.aei8075)
- Kilburn, C. R. J., Carlino, S., Danesi, S. e Pino, N. A. (2023). Potential for rupture before eruption at Campi Flegrei caldera, Southern Italy. Communications Earth & Environment, 4, 190 — [link](https://doi.org/10.1038/s43247-023-00842-1)

#### Il Vesuvio: cosa prevede il piano di emergenza

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/il-vesuvio-il-piano-di-emergenza.mdx)

- Dipartimento della Protezione Civile — Piano nazionale di protezione civile per il rischio vulcanico al Vesuvio — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/vesuvio/piano-nazionale-di-protezione-civile-il-rischio-vulcanico-al-vesuvio/)
- Dipartimento della Protezione Civile — Vesuvio, scheda del vulcano — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/vesuvio/)
- Dipartimento della Protezione Civile — Tabella dei livelli di allerta del Vesuvio (decreto del 2 febbraio 2015) — [link](https://rischi.protezionecivile.gov.it/static/59d56e54f81e84efe3bb0af93183017e/tabella-livelli-allerta-vesuvio.pdf)
- Dipartimento della Protezione Civile — Indicazioni per l’aggiornamento delle pianificazioni di emergenza per rischio vulcanico della zona rossa dell’area vesuviana (20 gennaio 2015), pagine 5-7 e 12-14 — [link](https://www.protezionecivile.gov.it/static/de533707b3b12563ec51e3619b2befa0/20150120_indicazioni_zona_rossa_CU.pdf)
- Regione Campania — Delibera di Giunta n. 8 del 17 gennaio 2017, con la sintesi del piano di allontanamento (dicembre 2016), pagine 5-9 — [link](https://www.protezionecivile.gov.it/static/6771cbe662a1a3928f24be526c5b9b1f/delibera_giunta_campania_8_17gennaio2017.pdf)
- Dipartimento della Protezione Civile — Mappa della pianificazione nazionale per il Vesuvio, con ricerca per indirizzo — [link](https://mappe.protezionecivile.gov.it/it/mappe-e-dashboards-rischi/pianificazione-nazionale-vesuvio/)
- Io non rischio (Dipartimento della Protezione Civile) — Vesuvio, cosa sapere — [link](https://iononrischio.protezionecivile.it/it/preparati/vulcani/vesuvio/cosa-sapere/)
- Io non rischio (Dipartimento della Protezione Civile) — Vesuvio, cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/vulcani/vesuvio/cosa-fare/)
- Dipartimento della Protezione Civile — L’eruzione del Vesuvio nel 1631 — [link](https://www.protezionecivile.gov.it/it/approfondimento/l-eruzione-del-vesuvio-nel-1631/)
- INGV, Osservatorio Vesuviano — L’eruzione del 1944 — [link](https://www.ov.ingv.it/index.php/storia-vesuvio/1944)
- INGV, Osservatorio Vesuviano — L’eruzione del 1631 — [link](https://www.ov.ingv.it/index.php/storia-vesuvio/1631)
- INGV, Osservatorio Vesuviano — Vesuvio, stato attuale (novembre 2026) — [link](https://www.ov.ingv.it/index.php/monitoraggio-sismico-e-vulcanico/vesuvio/vesuvio-stato-attuale)
- Giudicepietro, F. et al. (2025). Artistic and literary evidence of eruptive activity at Mt. Vesuvius during the apparent long quiescence period before the 1631 eruption. Scientific Reports, 15, 33235 — [link](https://doi.org/10.1038/s41598-025-18441-9)
- Sandri, L., Guidoboni, E., Marzocchi, W. e Selva, J. (2009). Bayesian event tree for eruption forecasting (BET\_EF) at Vesuvius, Italy: a retrospective forward application to the 1631 eruption. Bulletin of Volcanology, 71, 729-745 (letto il riassunto) — [link](https://doi.org/10.1007/s00445-008-0261-7)
- Marzocchi, W., Sandri, L., Gasparini, P., Newhall, C. e Boschi, E. (2004). Quantifying probabilities of volcanic events: The example of volcanic hazard at Mount Vesuvius. Journal of Geophysical Research: Solid Earth, 109 (letto il riassunto) — [link](https://doi.org/10.1029/2004JB003155)
- Regione Piemonte — Deliberazione della Giunta n. 12-1427 del 28 luglio 2025, gemellaggio con il Comune di Portici — [link](https://www.regione.piemonte.it/governo/bollettino/abbonati/2025/31/attach/dgr_01427_1050_28072025.pdf)

#### L’Etna: i terremoti dei fianchi

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/l-etna-i-terremoti-dei-fianchi.mdx)

- INGVterremoti (6 marzo 2019). Azzaro, R., Pucci, S., Nappi, R. e altri, La fagliazione superficiale prodotta dal terremoto etneo del 26 dicembre 2018, Mw 4.9 — [link](https://ingvterremoti.com/2019/03/06/la-fagliazione-superficiale-prodotta-dal-terremoto-etneo-del-26-dicembre-2018-mw-4-9/)
- QUEST Working Group (2019). Il terremoto etneo del 26 dicembre 2018, Mw 4.9: rilievo degli effetti macrosismici. Rapporto INGV n. 1 del 6 febbraio 2019 — [link](https://doi.org/10.5281/zenodo.2558168)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Azzaro, R. e D’Amico, S. (2019). Catalogo Macrosismico dei Terremoti Etnei (CMTE). INGV (letta la scheda dell’archivio ASMI) — [link](https://doi.org/10.13127/cmte)
- Azzaro, R., D’Amico, S., Giampiccolo, E., Tuvè, T. e Arcoraci, L. (2026). Rapporto macrosismico sul terremoto di Ragalna (CT) del 4 marzo 2026. INGV — [link](https://hdl.handle.net/2122/58354)
- INGV Osservatorio Etneo (18 agosto 2026). Bollettino settimanale sul monitoraggio dell’Etna (la scossa del 15 agosto alla Pernicana) — [link](https://www.ct.ingv.it/index.php/monitoraggio-e-sorveglianza/prodotti-del-monitoraggio/bollettini-settimanali-multidisciplinari/1156-bollettino-Settimanale-sul-monitoraggio-vulcanico-geochimico-e-sismico-del-vulcano-Etna-del-2026-08-18/file)
- INGVvulcani (18 ottobre 2018). Un fianco dell’Etna si muove lateralmente. Facciamo il punto — [link](https://ingvvulcani.com/2018/10/18/un-fianco-delletna-si-muove-lateralmente-facciamo-il-punto/)
- INGV (2021). Scoperto il ruolo della faglia della Pernicana dell’Etna come binario settentrionale del fianco instabile del vulcano (comunicato stampa) — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/scoperto-il-ruolo-della-faglia-della-pernicana-dell-etna-come-binario-settentrionale-del-fianco-instabile-del-vulcano)
- INGVvulcani (25 ottobre 2022). How does the earthquake probability change after the flank eruptions of Etna? (riassunto di uno studio di Bevilacqua e altri, 2022) — [link](https://ingvvulcani.com/2022/10/25/how-does-the-earthquake-probability-change-after-the-flank-eruptions-of-etna/)
- Struttura Commissariale Ricostruzione Area Etnea e Genio Civile di Catania (2020). Relazione generale sulle zone di suscettibilità e di rispetto delle faglie — [link](https://areaetnea-api.municipiumapp.it/s3/20257/allegati/documenti/relazione-generale-zone-suscettibilita-e-rispetto.pdf)
- Commissario straordinario per la ricostruzione dell’area etnea (2020). Appendice al Piano per la delocalizzazione, primo stralcio (ordinanza n. 18/2020) — [link](https://areaetnea-api.municipiumapp.it/s3/20257/allegati/ordinanze/appendice-piano-per-la-delocalizzazione-1.pdf)
- Commissario straordinario per la ricostruzione dell’area etnea. Ordinanza n. 125 del 2 ottobre 2025 (termini per le domande di contributo) — [link](https://commissariosismaareaetnea.it/it/news/ordinanza-n-125-del-2-ottobre-2025)
- Azzaro, R., Barberi, G., D’Amico, S., Pace, B., Peruzza, L. e Tuvè, T. (2017). When probabilistic seismic hazard climbs volcanoes: the Mt. Etna case, Italy – Part 1. Natural Hazards and Earth System Sciences, 17, 1981–1998 — [link](https://doi.org/10.5194/nhess-17-1981-2017)
- Civico, R. e altri (2019). Surface ruptures following the 26 December 2018, Mw 4.9, Mt. Etna earthquake, Sicily (Italy). Journal of Maps, 15(2), 831–837 — [link](https://doi.org/10.1080/17445647.2019.1683476)
- Tringali, G. e altri (2023). Aseismic creep and gravitational sliding on the lower eastern flank of Mt. Etna. Tectonophysics, 856, 229829 — [link](https://doi.org/10.1016/j.tecto.2023.229829)
- Tringali, G., Bella, D., Livio, F. A. e altri (2025). New paleoseismological and morphotectonic investigations along the 2018 surface ruptures of the Fiandaca Fault. Solid Earth, 16, 1473–1491 — [link](https://doi.org/10.5194/se-16-1473-2025)
- Azzaro, R., Barbano, M. S., Musumeci, D. e Orefice, G. (2026). The March 1952 seismic sequence at Mt. Etna volcano (Italy). Journal of Seismology, 30(2), 33 — [link](https://doi.org/10.1007/s10950-026-10382-8)

#### Ischia: perché una scossa piccola può fare tanti danni

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/ischia-vulcano-e-terremoti.mdx)

- INGVterremoti (27 luglio 2018). Ciuccarelli, C. e Mariotti, D., I terremoti nella storia: 28 luglio 1883, la catastrofe di Casamicciola sull’isola d’Ischia — [link](https://ingvterremoti.com/2018/07/27/i-terremoti-nella-storia-28-luglio-1883-la-catastrofe-di-casamicciola-sullisola-dischia/)
- INGVterremoti (21 agosto 2022). Cinque anni dal terremoto di Casamicciola del 21 agosto 2017 — [link](https://ingvterremoti.com/2022/08/21/cinque-anni-dal-terremoto-di-casamicciola-del-21-agosto-2017/)
- Gruppo di Lavoro INGV sul terremoto dell’isola di Ischia (2017). Rapporto di sintesi preliminare sul Terremoto dell’isola d’Ischia (Casamicciola) M 4.0 del 21 agosto 2017. INGV — [link](https://doi.org/10.5281/zenodo.886045)
- Azzaro, R., Del Mese, S., Graziani, L. e altri (2017). QUEST – Rilievo macrosismico per il terremoto dell’isola di Ischia del 21 agosto 2017. Rapporto finale. INGV — [link](https://doi.org/10.5281/zenodo.886047)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Dati della figura — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia e nell’area Mediterranea. INGV — [link](https://doi.org/10.6092/ingv.it-cfti5)
- INGV Osservatorio Vesuviano. Ischia, inquadramento — [link](https://www.ov.ingv.it/index.php/monitoraggio-sismico-e-vulcanico/ischia-3/ischia-inquadramento)
- INGV Osservatorio Vesuviano (2026). Bollettino di sorveglianza di Ischia, novembre 2026 — [link](https://www.ov.ingv.it/index.php/monitoraggio-e-infrastrutture/bollettini-tutti/bollett-mensili-ischia/anno-2026-2/2101-bollettino-mensile-ischia-2026-11/file)
- INGV Osservatorio Vesuviano. Ischia, stato attuale (letta il 23 dicembre 2026) — [link](https://www.ov.ingv.it/index.php/monitoraggio-sismico-e-vulcanico/ischia-3/ischia-stato-attuale)
- Protezione Civile. Vulcani d’Italia: Ischia — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/ischia/)
- Protezione Civile. Rischio vulcanico, attività: i livelli di allerta — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/attivita/)
- Commissario straordinario per Ischia (21 gennaio 2025). Memoria per l’audizione alla Camera dei deputati, Commissioni V e VIII — [link](https://documenti.camera.it/leg19/documentiAcquisiti/COM05/Audizioni/leg19.com05.Audizioni.Memoria.PUBBLICO.ideGes.54044.21-01-2025-10-24-24.650.pdf)
- Carlino, S., Pino, N. A., Tramelli, A., De Novellis, V. e Convertito, V. (2021). A common source for the destructive earthquakes in the volcanic island of Ischia (Southern Italy): insights from historical and recent seismicity. Natural Hazards, 108, 177–201 — [link](https://doi.org/10.1007/s11069-021-04675-z)
- Selva, J. e altri (2021). The Seismicity of Ischia Island, Italy: An Integrated Earthquake Catalogue From 8th Century BC to 2019 and Its Statistical Properties. Frontiers in Earth Science, 9, 629736 — [link](https://doi.org/10.3389/feart.2021.629736)
- Mancini, M. e altri (2021). Seismic microzonation in a complex volcano-tectonic setting: the case of northern and western Ischia Island (southern Italy). Italian Journal of Geosciences, 140(3), 382–408 — [link](https://doi.org/10.3301/IJG.2021.10)
- Nappi, R. e altri (2026). Modelling the Source of 2017 Casamicciola Earthquake (Ischia Island, Italy): A Critical Review and New Insights into the Interaction Between Volcanic and Tectonic Processes. Surveys in Geophysics, 47, 1735–1773 — [link](https://doi.org/10.1007/s10712-026-09969-0)
- Trasatti, E. e altri (2019). Magma Degassing as a Source of Long-Term Seismicity at Volcanoes: The Ischia Island (Italy) Case. Geophysical Research Letters, 46, 14421–14429 (letto il riassunto) — [link](https://doi.org/10.1029/2019GL085371)

#### I Colli Albani, il vulcano accanto a Roma

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/i-colli-albani.mdx)

- Dipartimento della Protezione Civile — Vulcani d’Italia: Colli Albani — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/colli-albani/)
- Dipartimento della Protezione Civile — Rischio vulcanico: i vulcani in Italia (definizioni di estinto, quiescente e attivo) — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/)
- Dipartimento della Protezione Civile — Rischio vulcanico: attività (fenomeni precursori e livelli di allerta) — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/attivita/)
- Dipartimento della Protezione Civile — Rischio vulcanico: sei preparato? (sezione «In caso di emissioni gassose») — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/sei-preparato/)
- Dipartimento della Protezione Civile — Mappa dei livelli di allerta dei vulcani in Italia — [link](https://mappe.protezionecivile.gov.it/it/mappe-e-dashboard-rischi/mappa-livelli-di-allerta-vulcani-italia/)
- INGV — Servizio di sorveglianza dei vulcani attivi — [link](https://www.ingv.it/monitoraggio-e-infrastrutture/sorveglianza/servizio-sorveglianza-vulcani-attivi)
- INGV — Sorveglianza vulcani Colli Albani — [link](https://www.ingv.it/monitoraggio-e-infrastrutture/sorveglianza/servizio-sorveglianza-vulcani-attivi/sorveglianza-vulcani-colli-albani)
- INGV — Il sonno dei Colli Albani, comunicato stampa del 2016 (versione inglese, copia archiviata) — [link](https://web.archive.org/web/20260216074633/https://www.ingv.it/en/urp-press/Press-office/Press-releases/the-sleep-of-the-Alban-hills)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV. Dati della figura — [link](https://doi.org/10.13127/ISIDe)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Intensità dei terremoti del 1806 e del 1927 — [link](https://doi.org/10.13127/DBMI/DBMI15.4)
- Marra, F. e altri (2016). Assessing the volcanic hazard for Rome: 40Ar/39Ar and In-SAR constraints on the most recent eruptive activity and present-day uplift at Colli Albani Volcanic District. Geophysical Research Letters, 43, 6898–6906 — [link](https://doi.org/10.1002/2016GL069518)
- Trasatti, E. e altri (2018). Coeval uplift and subsidence reveal magma recharging near Rome (Italy). Geochemistry, Geophysics, Geosystems, 19, 1484–1498 (letto il riassunto) — [link](https://doi.org/10.1029/2017GC007303)
- Beccaro, L. e altri (2025). Insights into the Colli Albani caldera: current ground deformation and susceptibility to debris flows analysis. Poster, assemblea scientifica IAVCEI 2025, Ginevra — [link](https://e5k.github.io/IAVCEI-SA2025/abstracts/6-3-20)
- Amato, A. e Chiarabba, C. (1995). Recent uplift of the Alban Hills Volcano (Italy): evidence for magmatic inflation? Geophysical Research Letters, 22, 1985–1988 (letto il riassunto) — [link](https://doi.org/10.1029/95GL01803)
- Chiarabba, C., Amato, A. e Delaney, P. T. (1997). Crustal structure, evolution, and volcanic unrest of the Alban Hills, Central Italy. Bulletin of Volcanology, 59, 161–170 (letto il riassunto) — [link](https://doi.org/10.1007/s004450050183)
- Feuillet, N. e altri (2004). Coupling between earthquake swarms and volcanic unrest at the Alban Hills Volcano (central Italy) modeled through elastic stress transfer. Journal of Geophysical Research, 109, B2 (letto il riassunto) — [link](https://doi.org/10.1029/2003JB002419)
- Carapezza, M. L. e altri (2010). Volcanic hazards of the Colli Albani. In The Colli Albani Volcano, Special Publications of IAVCEI, 3, 279–297 (letto il riassunto) — [link](https://doi.org/10.1144/IAVCEl003.16)
- Carapezza, M. L. e altri (2022). Health impact of natural gas emission at Cava dei Selci residential zone (metropolitan city of Rome, Italy). Environmental Geochemistry and Health, 45, 707–729 — [link](https://doi.org/10.1007/s10653-022-01244-6)
- Rouwet, D. e altri (2021). New insights into the degassing dynamics of Lago Albano (Colli Albani volcano, Rome, Italy) during the last three decades (1989-2019). Italian Journal of Geosciences, 140, 29–41 — [link](https://doi.org/10.3301/IJG.2020.19)
- USGS — Geologic Time: Radiometric Time Scale (come si datano le rocce con potassio e argon) — [link](https://pubs.usgs.gov/gip/geotime/radiometric.html)

#### Il Marsili, il grande vulcano sotto il Tirreno

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/il-marsili.mdx)

- INGVvulcani, Ventura, G. — Nuovi studi sul Marsili, il più grande vulcano del Mediterraneo (10 maggio 2024) — [link](https://ingvvulcani.com/2024/05/10/nuovi-studi-sul-marsili-il-piu-grande-vulcano-del-mediterraneo/)
- INGV — Marsili (scheda del vulcano) — [link](https://www.ingv.it/marsili)
- INGVterremoti — Cosa (non) sappiamo del vulcano Marsili? (19 maggio 2015; aggiornato in parte dall’articolo del 2024) — [link](https://ingvterremoti.com/2015/05/19/cosa-non-sappiamo-del-vulcano-marsili/)
- INGVterremoti — Il vulcano Marsili e i terremoti profondi del Mar Tirreno: c’è una relazione? (5 giugno 2026) — [link](https://ingvterremoti.com/2026/06/05/il-vulcano-marsili-e-i-terremoti-profondi-del-mar-tirreno-ce-una-relazione/)
- INGVterremoti — Approfondimento sulla sequenza sismica del Tirreno meridionale, ottobre 2026 (24 ottobre 2026) — [link](https://ingvterremoti.com/2026/10/24/approfondimento-sulla-sequenza-sismica-del-tirreno-meridionale-ottobre-2026/)
- INGV, ufficio stampa — Marsili Volcano (3 maggio 2011, versione inglese, copia archiviata) — [link](https://web.archive.org/web/20261121110515/https://www.ingv.it/en/urp-press/Press-office/News/the-Marsili-volcano)
- Dipartimento della Protezione Civile — Vulcani sottomarini — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/vulcani-sottomarini/)
- Dipartimento della Protezione Civile — Domande e risposte: rischio vulcanico (pagina senza data, consultata il 24 dicembre 2026) — [link](https://domande-risposte.protezionecivile.gov.it/it/approfondimento/rischio-vulcanico-0/)
- Dipartimento della Protezione Civile, Io non rischio — Maremoto, cosa fare — [link](https://iononrischio.protezionecivile.gov.it/it/preparati/maremoto/cosa-fare/)
- Gallotti, G., Zaniboni, F., Pagnoni, G., Romagnoli, C., Gamberi, F., Marani, M. e Tinti, S. (2021). Tsunamis from prospected mass failure on the Marsili submarine volcano flanks and hints for tsunami hazard evaluation. Bulletin of Volcanology, 83, 2 — [link](https://doi.org/10.1007/s00445-020-01425-0)
- Nicotra, E., Passaro, S. e Ventura, G. (2024). The formation and growth mechanisms of young back-arc spreading ridges from high-resolution bathymetry: The Marsili Seamount (Tyrrhenian Sea, Italy). Geoscience Frontiers, 15(1), 101723 — [link](https://doi.org/10.1016/j.gsf.2023.101723)
- D’Alessandro, A., Mangano, G. e D’Anna, G. (2012). Evidence of persistent seismo-volcanic activity at Marsili seamount. Annals of Geophysics, 55(2), 213–214 — [link](https://doi.org/10.4401/ag-5515)
- Iezzi, G. e altri (2020). Deep sea explosive eruptions may be not so different from subaerial eruptions. Scientific Reports, 10, 6709 — [link](https://doi.org/10.1038/s41598-020-63737-7)
- Tamburrino, S. e altri (2015). The proximal marine record of the Marsili Seamount in the last 7 ka (Southern Tyrrhenian Sea, Italy). Global and Planetary Change, 133, 2–16 (letto il riassunto) — [link](https://doi.org/10.1016/j.gloplacha.2015.07.005)
- Caratori Tontini, F. e altri (2010). Potential-field modeling of collapse-prone submarine volcanoes in the southern Tyrrhenian Sea (Italy). Geophysical Research Letters, 37, L03305 (letto il riassunto) — [link](https://doi.org/10.1029/2009GL041757)
- Fox News — Undersea Volcano Threatens Italy, Says Scientist (29 marzo 2010; usato solo per documentare l’eco sulla stampa)
- EMODnet Bathymetry Consortium — EMODnet Digital Bathymetry (DTM 2024), CC BY 4.0 (dati della figura) — [link](https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1)

#### 2002, le onde di Stromboli

*Vulcani d’Italia* · [leggi l’articolo](contenuti/articoli/2002-le-onde-di-stromboli.mdx)

- Dipartimento della Protezione Civile — Sei preparato? Rischio vulcanico a Stromboli (consultata il 24 dicembre 2026) — [link](https://www.protezionecivile.gov.it/it/approfondimento/norme-di-comportamento-stromboli-0/)
- Dipartimento della Protezione Civile — Stromboli (consultata il 24 dicembre 2026) — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/stromboli/)
- Dipartimento della Protezione Civile (2015). Piano nazionale di emergenza dell’isola di Stromboli — [link](https://rischi.protezionecivile.gov.it/static/3b89029643532bdb10a49064c0504cc5/pianonazionalestromboli2015.pdf)
- Dipartimento della Protezione Civile — Stromboli: al via potenziamento sistemi di monitoraggio, rilevamento e allarme (17 agosto 2022) — [link](https://www.protezionecivile.gov.it/en/comunicato-stampa/stromboli-potenziamento-sistemi-monitoraggio-rilevamento-allarme/)
- Dipartimento della Protezione Civile e Università di Firenze, Palermo, Pisa e Torino — Accordo dell’11 novembre 2025 sul monitoraggio di Stromboli e sui sistemi di rilevamento precoce — [link](https://presidenza.governo.it/AmministrazioneTrasparente/ControlliRilievi/RilieviCorteConti/2026/Rilievo_decreto_20251223.pdf)
- INGV — Stromboli, riattivato il sistema di Early-Warning maremoto (24 giugno 2024) — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/stromboli-riattivato-il-sistema-di-early-warning-maremoto)
- IT-alert — Normativa (consultata il 24 dicembre 2026) — [link](https://www.it-alert.gov.it/it/normativa/)
- Maramai, A., Graziani, L. e Brizuela, B. (2019). Italian Tsunami Effects Database (ITED). INGV (dati della figura, CC BY 4.0) — [link](https://doi.org/10.13127/tsunami/ited.1.0)
- Tinti, S., Manucci, A., Pagnoni, G., Armigliato, A. e Zaniboni, F. (2005). The 30 December 2002 landslide-induced tsunamis in Stromboli: sequence of the events reconstructed from the eyewitness accounts. Natural Hazards and Earth System Sciences, 5, 763–775 — [link](https://doi.org/10.5194/nhess-5-763-2005)
- Bonaccorso, A., Calvari, S., Garfì, G., Lodato, L. e Patanè, D. (2003). Dynamics of the December 2002 flank failure and tsunami at Stromboli volcano inferred by volcanological and geophysical observations. Geophysical Research Letters, 30(18), 1941 — [link](https://doi.org/10.1029/2003GL017702)
- Tinti, S., Pagnoni, G. e Zaniboni, F. (2006). The landslides and tsunamis of the 30th of December 2002 in Stromboli analysed through numerical simulations. Bulletin of Volcanology, 68, 462–479 (letto il riassunto) — [link](https://doi.org/10.1007/s00445-005-0022-9)
- La Rocca, M. e altri (2004). Seismic Signals Associated with Landslides and with a Tsunami at Stromboli Volcano, Italy. Bulletin of the Seismological Society of America, 94(5), 1850–1867 (letto il riassunto) — [link](https://doi.org/10.1785/012003238)
- Chiocci, F. L., Romagnoli, C., Tommasi, P. e Bosman, A. (2008). The Stromboli 2002 tsunamigenic submarine slide: Characteristics and possible failure mechanisms. Journal of Geophysical Research, 113, B10102 (letto il riassunto) — [link](https://doi.org/10.1029/2007JB005172)
- Fornaciai, A., Favalli, M. e Nannipieri, L. (2019). Numerical simulation of the tsunamis generated by the Sciara del Fuoco landslides (Stromboli Island, Italy). Scientific Reports, 9, 18542 — [link](https://doi.org/10.1038/s41598-019-54949-7)
- Di Traglia, F. e altri (2023). Assessing flank instability of Stromboli volcano (Italy) by reappraising the 30 December 2002 tsunamigenic landslides. Landslides, 20, 1363–1380 (letto il riassunto) — [link](https://doi.org/10.1007/s10346-023-02043-5)
- Ripepe, M. e Lacanna, G. (2024). Volcano generated tsunami recorded in the near source. Nature Communications, 15, 1802 — [link](https://doi.org/10.1038/s41467-024-45937-1)
- Lacanna, G. e Ripepe, M. (2026). Early warning system for non-seismic gravity driven tsunamis. Natural Hazards, 122, 723 (letto il riassunto) — [link](https://doi.org/10.1007/s11069-026-08450-w)
- Bonilauri, E. M. e altri (2024). Inundation and evacuation of shoreline populations during landslide-triggered tsunamis: an integrated numerical and statistical hazard assessment. Natural Hazards and Earth System Sciences, 24, 3789–3813 — [link](https://doi.org/10.5194/nhess-24-3789-2024)
- Costanza, A. e altri (2026). Deployment of a Multi-Parameter Volcanic Tsunami Monitoring System Offshore Sciara del Fuoco, Stromboli. EGU General Assembly 2026 (riassunto di congresso) — [link](https://doi.org/10.5194/egusphere-egu26-21354)

#### Perché gli edifici crollano

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/perche-gli-edifici-crollano.mdx)

- Dipartimento della Protezione Civile — «Vulnerabilità sismica», rischio sismico, attività — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/vulnerabilita-sismica/)
- Dipartimento della Protezione Civile — «Descrizione del rischio», rischio sismico — [link](https://rischi.protezionecivile.gov.it/it/sismico/descrizione-del-rischio/)
- Dipartimento della Protezione Civile — «I numeri del sisma in Centro Italia» (dati aggiornati al 22 agosto 2018) — [link](https://emergenze.protezionecivile.gov.it/static/f438b5ebc904a11a47dd5db891db0fbb/Relazione_di_aggiornamento_numeri_dell_emergenza__22_agosto_2018_.pdf)
- Dipartimento della Protezione Civile, Servizio nazionale — «The earthquake in Central Italy» — [link](https://servizio-nazionale.protezionecivile.gov.it/en/pagina-base/earthquake-central-italy/)
- Decreto del Presidente del Consiglio dei Ministri 8 luglio 2014, Nucleo tecnico nazionale per il rilievo del danno e la valutazione di agibilità, con il modello AeDES aggiornato e il manuale di compilazione (testo sul sito del Dipartimento della Protezione Civile) — [link](https://www.protezionecivile.gov.it/static/bc6f8269aa55f34978cad339ef9b5b61/dpcm-nucleo-tecnico-nazionale-8luglio2014-def.pdf)
- Ministero delle Infrastrutture e dei Trasporti — D.M. 17 gennaio 2018, «Aggiornamento delle Norme tecniche per le costruzioni», Gazzetta Ufficiale n. 42 del 20 febbraio 2018, S.O. n. 8, §8.7.1 — [link](https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf)
- Grünthal, G. (a cura di), Musson, R. M. W., Schwarz, J. & Stucchi, M. (1998). European Macroseismic Scale 1998 (EMS-98). Cahiers du Centre Européen de Géodynamique et de Séismologie, 15 — [link](https://doi.org/10.2312/EMS-98)
- Dolce, M., Speranza, E., Giordano, F., Borzi, B., Bocchi, F., Conte, C., Di Meo, A., Faravelli, M. & Pascale, V. (2019). Observed damage database of past Italian earthquakes: the Da.D.O. WebGIS. Bollettino di Geofisica Teorica ed Applicata, 60(2), 141–164 — [link](https://bgo.ogs.it/provapage.php?id_articolo=787)
- Dolce, M., Prota, A., Borzi, B., da Porto, F., Lagomarsino, S., Magenes, G., Moroni, C., Penna, A., Polese, M., Speranza, E., Verderame, G. M. & Zuccaro, G. (2021). Seismic risk assessment of residential buildings in Italy. Bulletin of Earthquake Engineering, 19(8), 2999–3032 — [link](https://doi.org/10.1007/s10518-020-01009-5)
- Sisti, R., Di Ludovico, M., Borri, A. & Prota, A. (2022). Seismic performance of strengthened masonry structures: actual behaviour of buildings in Norcia and Campi Alto during the 2016 Central Italy seismic sequence. Bulletin of Earthquake Engineering, 20(1), 321–348 — [link](https://doi.org/10.1007/s10518-021-01248-0)
- Sorrentino, L., Cattari, S., da Porto, F., Magenes, G. & Penna, A. (2019). Seismic behaviour of ordinary masonry buildings during the 2016 central Italy earthquakes. Bulletin of Earthquake Engineering, 17(10), 5583–5607. Versione accettata degli autori nell’archivio IRIS della Sapienza, handle 11573/1121183 — [link](https://doi.org/10.1007/s10518-018-0370-4)
- Lagomarsino, S., Cattari, S. & Ottonelli, D. (2021). The heuristic vulnerability model: fragility curves for masonry buildings. Bulletin of Earthquake Engineering, 19(8), 3129–3163 — [link](https://doi.org/10.1007/s10518-021-01063-7)
- Rosti, A., Del Gaudio, C., Rota, M., Ricci, P., Di Ludovico, M., Penna, A. & Verderame, G. M. (2021). Empirical fragility curves for Italian residential RC buildings. Bulletin of Earthquake Engineering, 19(8), 3165–3183 — [link](https://doi.org/10.1007/s10518-020-00971-4)
- da Porto, F., Donà, M., Rosti, A., Rota, M., Lagomarsino, S., Cattari, S., Borzi, B., Onida, M., De Gregorio, D., Perelli, F. L., Del Gaudio, C., Ricci, P. & Speranza, E. (2021). Comparative analysis of the fragility curves for Italian residential masonry and RC buildings. Bulletin of Earthquake Engineering, 19(8), 3209–3252 — [link](https://doi.org/10.1007/s10518-021-01120-1)

#### Muratura, cemento armato, edifici storici

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/muratura-cemento-armato-edifici-storici.mdx)

- INGV — Terremoto Mw 6,5 del 30 ottobre 2016, ore 07:40 italiane, 4 km a nord-est di Norcia (PG), catalogo dei terremoti — [link](https://terremoti.ingv.it/event/8863681)
- Dipartimento della Protezione Civile — «Vulnerabilità sismica», rischio sismico, attività — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/vulnerabilita-sismica/)
- Dipartimento della Protezione Civile — «Classificazione sismica», rischio sismico, attività — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Dipartimento della Protezione Civile — «Sei preparato?», rischio sismico — [link](https://rischi.protezionecivile.gov.it/it/sismico/sei-preparato/)
- Io non rischio, campagna della Protezione Civile — Terremoto: cosa sapere — [link](https://www.iononrischio.gov.it/it/preparati/terremoto/cosa-sapere/)
- Ministero delle Infrastrutture e dei Trasporti — D.M. 17 gennaio 2018, «Aggiornamento delle Norme tecniche per le costruzioni», Gazzetta Ufficiale n. 42 del 20 febbraio 2018, S.O. n. 8, capitolo 8 sulle costruzioni esistenti — [link](https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf)
- Direttiva del Presidente del Consiglio dei Ministri 9 febbraio 2011, «Valutazione e riduzione del rischio sismico del patrimonio culturale», Gazzetta Ufficiale n. 47 del 26 febbraio 2011, S.O. n. 54 (§2.2, 5.1, 5.4.3, 5.4.4, 6.1 e Allegato C) — [link](https://www.gazzettaufficiale.it/eli/gu/2011/02/26/47/so/54/sg/pdf)
- Legge 2 febbraio 1974, n. 64, Provvedimenti per le costruzioni con particolari prescrizioni per le zone sismiche, articoli 1 e 3 — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1974-02-02;64)
- Dolce, M. & Manfredi, G. (a cura di) (2011). Linee guida per riparazione e rafforzamento di elementi strutturali, tamponature e partizioni. ReLUIS e Dipartimento della Protezione Civile. Napoli: Doppiavoce (capitolo 2) — [link](https://www.reluis.it/wp-content/uploads/2021/02/linee-guida-per-riparazione-e-rafforzamento-di-elementi-strutturali-tamponature-e-partizioni.pdf)
- ISTAT — Basi territoriali e variabili censuarie, censimento 2011 (CC BY 4.0). Dati della figura — [link](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/)
- ISTAT — Nota per la Commissione Ambiente della Camera dei deputati, 16 dicembre 2025 — [link](https://www.istat.it/wp-content/uploads/2025/12/Istat-NotaCommissioneAmbiente-16dicembre2025.pdf)
- Commissario straordinario sisma 2016 — «Il 30 e 31 ottobre la basilica di S. Benedetto a Norcia verrà restituita ai fedeli», comunicato, ottobre 2025 — [link](https://sisma2016.gov.it/wp-content/uploads/2025/10/Norcia-riapertura-S.-Benedetto.pdf)
- Grünthal, G. (a cura di), Musson, R. M. W., Schwarz, J. & Stucchi, M. (1998). European Macroseismic Scale 1998 (EMS-98). Cahiers du Centre Européen de Géodynamique et de Séismologie, 15 — [link](https://doi.org/10.2312/EMS-98)
- D’Ayala, D. e altri (2019). The Mw 6.2 Amatrice, Italy earthquake of 24th August 2016. A field report by EEFIT. Londra: Institution of Structural Engineers — [link](https://www.istructe.org/IStructE/media/Public/Resources/report-eefit-mission-italy-20190501.pdf)
- da Porto, F., Donà, M., Rosti, A., Rota, M., Lagomarsino, S., Cattari, S., Borzi, B., Onida, M., De Gregorio, D., Perelli, F. L., Del Gaudio, C., Ricci, P. & Speranza, E. (2021). Comparative analysis of the fragility curves for Italian residential masonry and RC buildings. Bulletin of Earthquake Engineering, 19(8), 3209–3252 — [link](https://doi.org/10.1007/s10518-021-01120-1)
- Penna, A., Calderini, C., Sorrentino, L., Carocci, C. F., Cescatti, E., Sisti, R., Borri, A., Modena, C. & Prota, A. (2019). Damage to churches in the 2016 central Italy earthquakes. Bulletin of Earthquake Engineering, 17(10), 5763–5790 (letto il riassunto) — [link](https://doi.org/10.1007/s10518-019-00594-4)
- Lagomarsino, S. (2012). Damage assessment of churches after L’Aquila earthquake (2009). Bulletin of Earthquake Engineering, 10(1), 73–92 (letto il riassunto) — [link](https://doi.org/10.1007/s10518-011-9307-x)

#### Casa antisismica: cosa vuol dire davvero

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/casa-antisismica.mdx)

- Decreto del Ministero delle Infrastrutture e dei Trasporti 17 gennaio 2018, «Aggiornamento delle Norme tecniche per le costruzioni» (GU n. 42 del 20 febbraio 2018, S.O. n. 8), paragrafi 2.1–2.4, 3.2.1 (Tab. 3.2.I), 7.0–7.3.6 (Tab. 7.3.II e 7.3.III) e 8.1–8.4 — [link](https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf)
- Circolare 21 gennaio 2019, n. 7 del Consiglio superiore dei lavori pubblici, Istruzioni per l’applicazione dell’aggiornamento delle Norme tecniche per le costruzioni (GU n. 35 dell’11 febbraio 2019, S.O. n. 5), paragrafi C2.4 e C3.2.1 — [link](https://www.gazzettaufficiale.it/eli/gu/2019/02/11/35/so/5/sg/pdf)
- Dipartimento della Protezione Civile — Vulnerabilità sismica — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/vulnerabilita-sismica/)
- Dipartimento della Protezione Civile — Classificazione sismica — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Dipartimento della Protezione Civile — Rischio sismico. Sei preparato? — [link](https://rischi.protezionecivile.gov.it/it/sismico/sei-preparato/)
- Dipartimento della Protezione Civile — Esposizione — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/esposizione/)
- Galli, P., Castenetto, S. & Peronace, E. (2012). Terremoti dell’Emilia — Maggio 2012. Rilievo macrosismico MCS speditivo. Rapporto finale, 15 giugno 2012. Dipartimento della Protezione Civile, Ufficio Rischio Sismico e Vulcanico — [link](https://emergenze.protezionecivile.gov.it/static/77e7020dd1a9fc81d1f9c772a55d3de2/TerremotoEmiliaMCS.pdf)
- Dipartimento della Protezione Civile — The earthquake in Northern Italy (la pagina sull’emergenza del 2012) — [link](https://servizio-nazionale.protezionecivile.gov.it/en/pagina-base/earthquake-northern-italy/)
- INGV — Servizio web dei terremoti, evento 772691 (20 maggio 2012, Mw 5,8) — [link](https://webservices.ingv.it/fdsnws/event/1/query?eventid=772691&format=text)
- INGV — Servizio web dei terremoti, evento 841091 (29 maggio 2012, Mw 5,6) — [link](https://webservices.ingv.it/fdsnws/event/1/query?eventid=841091&format=text)
- Legge 2 febbraio 1974, n. 64, Provvedimenti per le costruzioni con particolari prescrizioni per le zone sismiche (GU n. 76 del 21 marzo 1974), articoli 1 e 3, testo originario — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:1974-02-02;64)
- Decreto del Presidente della Repubblica 6 giugno 2001, n. 380 (Testo unico dell’edilizia), articolo 83, testo vigente — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:2001-06-06;380)
- Decreto-legge 28 aprile 2009, n. 39, convertito dalla legge 24 giugno 2009, n. 77, articolo 1-bis (norme tecniche obbligatorie dal 1° luglio 2009) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2009-04-28;39)
- Decreto-legge 6 giugno 2012, n. 74, convertito dalla legge 1° agosto 2012, n. 122, articolo 3, commi 7–10, testo vigente — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2012-06-06;74~art3)
- Ministero delle Infrastrutture e dei Trasporti — Linee guida per la classificazione del rischio sismico delle costruzioni (DM 28 febbraio 2017, n. 58) — [link](https://www.mit.gov.it/node/5413)
- ISTAT — 15° Censimento generale della popolazione e delle abitazioni 2011, Edifici residenziali per epoca di costruzione e materiale (DICA\_EDIFICIRES, CC BY 4.0) — [link](https://esploradati.istat.it/databrowser/DWL/censtatv5db/Popolazione/DICA_EDIFICIRES-data.zip)
- Ordinanza del Presidente del Consiglio dei Ministri n. 3274 del 20 marzo 2003, Allegato A, classificazione sismica dei comuni (copia pubblicata dall’INGV) — [link](https://zonesismiche.mi.ingv.it/documenti/all_1_Com_Class.xls)
- Meletti, C. & Stucchi, M. (2009). Pericolosità sismica, normativa e zone sismiche nell’Aquilano. INGV, Sezione di Milano, 16 aprile 2009 — [link](https://zonesismiche.mi.ingv.it/documenti/Pericolo_aq_090416.pdf)
- Dolce, M., Prota, A., Borzi, B., da Porto, F., Lagomarsino, S., Magenes, G., Moroni, C., Penna, A., Polese, M., Speranza, E., Verderame, G. M. & Zuccaro, G. (2021). Seismic risk assessment of residential buildings in Italy. Bulletin of Earthquake Engineering, 19(8), 2999–3032 — [link](https://doi.org/10.1007/s10518-020-01009-5)
- RINTC Workgroup (2018). Results of the 2015-2017 Implicit seismic risk of code-conforming structures in Italy (RINTC) project. ReLUIS report, a cura di I. Iervolino. Napoli: Doppiavoce — [link](https://www.reluis.it/wp-content/uploads/2024/04/the-implicit-risk-of-code-conforming-structures-in-italy-a-joint-reluis-eucentre-project.pdf)
- Iervolino, I., Spillatura, A. & Bazzurro, P. (2018). Seismic Reliability of Code-Conforming Italian Buildings. Journal of Earthquake Engineering, 22(sup2), 5–27 — [link](https://doi.org/10.1080/13632469.2018.1540372)
- Iervolino, I., Baraschino, R. & Spillatura, A. (2023). Evolution of Seismic Reliability of Code-Conforming Italian Buildings. Journal of Earthquake Engineering, 27(7), 1740–1768 — [link](https://doi.org/10.1080/13632469.2022.2087801)
- Magliulo, G., Ercolino, M., Petrone, C., Coppola, O. & Manfredi, G. (2014). The Emilia Earthquake: Seismic Performance of Precast Reinforced Concrete Buildings. Earthquake Spectra, 30(2), 891–912 — [link](https://doi.org/10.1193/091012EQS285M)
- Sisti, R., Di Ludovico, M., Borri, A. & Prota, A. (2022). Seismic performance of strengthened masonry structures: actual behaviour of buildings in Norcia and Campi Alto during the 2016 Central Italy seismic sequence. Bulletin of Earthquake Engineering, 20(1), 321–348 — [link](https://doi.org/10.1007/s10518-021-01248-0)

#### La classe di rischio della casa e il Sismabonus

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/la-classe-di-rischio-e-il-sismabonus.mdx)

- Ministero delle Infrastrutture e dei Trasporti — Decreto 28 febbraio 2017, n. 58, testo coordinato con i decreti 65/2017 e 24/2020 — [link](https://www.mit.gov.it/sites/default/files/media/normativa/2020-01/Testo%20coordinato%20del%20DM%20n%2058%20del%2028-02-2017.pdf)
- Ministero delle Infrastrutture e dei Trasporti — Decreto 58/2017, allegato A: Linee guida per la classificazione del rischio sismico delle costruzioni — [link](https://www.mit.gov.it/nfsmitgov/files/media/normativa/2020-01/Allegato%20A.pdf)
- Ministero delle Infrastrutture e dei Trasporti — Decreto 6 agosto 2020, n. 329: il nuovo modello di asseverazione (allegato B) — [link](https://www.mit.gov.it/normativa/decreto-ministeriale-n-329-del-6-agosto-2020)
- Legge 30 dicembre 2026, n. 242, legge di bilancio 2027, articolo 1, comma 19: il nuovo articolo 360-bis sul Sismabonus (Gazzetta Ufficiale n. 302, Supplemento ordinario n. 48) — [link](https://www.gazzettaufficiale.it/eli/id/2026/12/30/26G00262/sg)
- Decreto legislativo 19 giugno 2026, n. 117, testo unico delle imposte sui redditi, articoli 17, 18, 376 e 377 (Normattiva) — [link](https://www.normattiva.it/eli/id/2026/07/03/26G00131/CONSOLIDATED)
- Fisco Oggi, rivista dell’Agenzia delle Entrate — Legge di bilancio 2027, un quadro delle misure fiscali — [link](https://www.fiscooggi.it/portale/-/legge-di-bilancio-2027-un-quadro-delle-misure-fiscali)
- Agenzia delle Entrate — Circolare 8/E del 19 giugno 2025: che cosa si intende per abitazione principale (le percentuali per il 2027 sono superate) — [link](https://www.agenziaentrate.gov.it/portale/documents/d/guest/circolare-bonus-edilizi-del-19-giugno-2025)
- Dipartimento Casa Italia — PNCS, Portale nazionale delle classificazioni sismiche, pagina aggiornata al 27 luglio 2026 — [link](https://www.casaitalia.governo.it/generali/approfondimenti/pncs-portale-nazionale-delle-classificazioni-sismiche/)
- Dipartimento della Protezione Civile — Rischio sismico. Sei preparato? — [link](https://rischi.protezionecivile.gov.it/it/sismico/sei-preparato/)
- ENEA — Glossario: APE, Attestato di prestazione energetica — [link](https://www.efficienzaenergetica.enea.it/glossario-efficienza-energetica/lettera-a/ape-attestato-di-prestazione-energetica.html)

#### IT-alert: cosa arriva sul telefono, e quando

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/it-alert.mdx)

- Dipartimento della Protezione Civile, IT-alert — Cos’è — [link](https://www.it-alert.gov.it/it/cose/)
- Dipartimento della Protezione Civile, IT-alert — Quando si usa — [link](https://www.it-alert.gov.it/it/quando-si-usa/)
- Dipartimento della Protezione Civile, IT-alert — Normativa (con la direttiva del 12 febbraio 2026) — [link](https://www.it-alert.gov.it/it/normativa/)
- Dipartimento della Protezione Civile, IT-alert — Messaggi — [link](https://www.it-alert.gov.it/it/messaggi/)
- Dipartimento della Protezione Civile, IT-alert — Come funziona — [link](https://www.it-alert.gov.it/it/come-funziona/)
- Dipartimento della Protezione Civile, IT-alert — Domande frequenti (aggiornate al 12 febbraio 2024) — [link](https://www.it-alert.gov.it/it/faq/)
- Dipartimento della Protezione Civile, IT-alert — Sperimentazione — [link](https://www.it-alert.gov.it/it/sperimentazione/)
- Dipartimento della Protezione Civile, IT-alert — Incidente stabilimento Eni Calenzano: IT-alert attivato per la prima volta in un caso reale (9 dicembre 2024) — [link](https://www.it-alert.gov.it/it/notizia/incidente-stabilimento-eni-calenzano-it-alert-attivato-la-prima-volta-un-caso-reale/)
- Dipartimento della Protezione Civile — IT-alert: non esiste alcuna App, attenzione alle truffe (9 novembre 2023) — [link](https://www.protezionecivile.gov.it/it/comunicato-stampa/it-alert-non-esiste-alcuna-app-attenzione-alle-truffe/)
- Decreto del Capo del Dipartimento della Protezione Civile n. 148 del 19 gennaio 2024, Allegato 2, indicazioni operative per i maremoti generati da sisma, paragrafi 2–5 — [link](https://www.protezionecivile.gov.it/static/2dbd5d85982045269d5280edf69af416/all-2-it-alert-io-maremoti-generati-da-sisma.pdf)
- Decreto del Capo del Dipartimento della Protezione Civile n. 148 del 19 gennaio 2024, Allegato 3, indicazioni operative per i vulcani, paragrafi 2.1.1, 4.2 e 4.3 — [link](https://www.protezionecivile.gov.it/static/9650c86b095495bd906fbc2ae645fa80/all-3-it-alert-io-vulcani.pdf)
- Decreto del Capo del Dipartimento della Protezione Civile n. 148 del 19 gennaio 2024, Allegato 5, indicazioni operative per il rischio industriale, paragrafi 4.1 e 5 — [link](https://www.protezionecivile.gov.it/static/7ee2bcd0ed94114871ae76385ede8d94/all5-it-alert-io-rischio-industriale-0.pdf)
- Io non rischio (Dipartimento della Protezione Civile) — Maremoto, cosa fare — [link](https://iononrischio.protezionecivile.gov.it/it/preparati/maremoto/cosa-fare/)
- Centro Allerta Tsunami dell’INGV — Cosa fare in caso di tsunami: durante l’evento — [link](https://cat.ingv.it/it/capire-e-difendersi/cosa-fare-in-caso-di-tsunami/durante-l-evento)
- Direttiva (UE) 2018/1972, Codice europeo delle comunicazioni elettroniche, articolo 110, paragrafi 1 e 2 — [link](https://eur-lex.europa.eu/eli/dir/2018/1972/oj)
- ETSI TS 102 900 V1.4.1, Emergency Communications; European Public Warning System (EU-ALERT) using the Cell Broadcast Service — [link](https://www.etsi.org/deliver/etsi_ts/102900_102999/102900/01.04.01_60/ts_102900v010401p.pdf)
- ANSA, Calenzano: Ciciliano, «il sistema It Alert ha funzionato» (9 dicembre 2024), solo per gli orari e la dichiarazione — [link](https://www.ansa.it/toscana/notizie/2024/12/09/calenzano-ciciliano-il-sistema-it-alert-ha-funzionato_c0eb120c-b0cc-4d47-a6c5-8a2bfa8c69bd.html)
- Il Post, articolo del 10 dicembre 2024 sull’esplosione nel deposito Eni di Calenzano — [link](https://www.ilpost.it/2024/12/10/calenzano-esplosione-deposito-eni-2/)
- Google, Guida di Android — Allerte relative a terremoti — [link](https://support.google.com/android/answer/9319337?hl=it)

#### Allerta precoce: l’avviso di un terremoto già iniziato

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/allerta-sismica-precoce.mdx)

- Io non rischio (Dipartimento della Protezione Civile) — Terremoto, cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- INGV — First Workshop on Earthquake Early Warning: Strategies for Italy, Roma, 17-18 febbraio 2026 (programma e riassunti degli interventi) — [link](https://istituto.ingv.it/it/attivita-di-ricerca/workshop/first-workshop-on-earthquake-early-warning-strategies-for-italy.html)
- USGS — Earthquake Early Warning: Overview (ShakeAlert) — [link](https://www.usgs.gov/programs/earthquake-hazards/science/earthquake-early-warning-overview)
- USGS — Earthquake early warning: new study examines safety potentials and limits (27 marzo 2018, sullo studio di Minson e colleghi) — [link](https://www.usgs.gov/news/national-news-release/earthquake-early-warning-new-study-examines-safety-potentials-and-limits)
- Japan Meteorological Agency — Earthquakes and Tsunamis: Disaster Prevention and Mitigation Efforts (marzo 2025), pp. 10–11 e 26 — [link](https://www.jma.go.jp/jma/kishou/books/jishintsunami/en/jishintsunami_en.pdf)
- Allen, R. M., e Melgar, D. (2019). Earthquake Early Warning: Advances, Scientific Challenges, and Societal Needs. Annual Review of Earth and Planetary Sciences, 47, 361–388 — [link](https://doi.org/10.1146/annurev-earth-053018-060457)
- Hoshiba, M., Iwakiri, K., Hayashimoto, N., e altri (2011). Outline of the 2011 off the Pacific coast of Tohoku Earthquake (Mw 9.0) — Earthquake Early Warning and observed seismic intensity. Earth, Planets and Space, 63, 547–551 — [link](https://doi.org/10.5047/eps.2011.05.031)
- Suárez, G. (2022). The Seismic Early Warning System of Mexico (SASMEX): A Retrospective View and Future Challenges. Frontiers in Earth Science, 10, 827236 — [link](https://doi.org/10.3389/feart.2022.827236)
- Satriano, C., Elia, L., Martino, C., Lancieri, M., Zollo, A., e Iannaccone, G. (2011). PRESTo, the earthquake early warning system for Southern Italy: Concepts, capabilities and future perspectives. Soil Dynamics and Earthquake Engineering, 31(2), 137–153 — [link](https://doi.org/10.1016/j.soildyn.2010.06.008)
- Picozzi, M., Zollo, A., Brondi, P., Colombelli, S., Elia, L., e Martino, C. (2015). Exploring the feasibility of a nationwide earthquake early warning system in Italy. Journal of Geophysical Research: Solid Earth, 120, 2446–2465 — [link](https://doi.org/10.1002/2014JB011669)
- Festa, G., Picozzi, M., Caruso, A., e altri (2018). Performance of Earthquake Early Warning Systems during the 2016–2017 Mw 5–6.5 Central Italy Sequence. Seismological Research Letters, 89(1), 1–12 — [link](https://doi.org/10.1785/0220170150)
- Allen, R. M., Barski, A., Berman, M., e altri (2025). Global earthquake detection and warning using Android phones. Science, 389, 254–259 — [link](https://doi.org/10.1126/science.ads4779)
- Google, Guida di Android — Allerte relative a terremoti — [link](https://support.google.com/android/answer/9319337?hl=it)
- Google, blog italiano — Il sistema di allerte terremoti di Android è ora disponibile anche in Italia (19 novembre 2026) — [link](https://blog.google/intl/it-it/prodotti/android-chrome-play/il-sistema-di-allerte-terremoti-di-android-e-ora-disponibile-anche-in-italia/)

#### Dopo la scossa: chi decide se la casa è agibile

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/agibilita-dopo-una-scossa.mdx)

- Decreto del Presidente del Consiglio dei Ministri 8 luglio 2014, Istituzione del Nucleo Tecnico Nazionale per il rilievo del danno e la valutazione di agibilità nell’emergenza post-sismica e approvazione dell’aggiornamento della scheda AeDES e del manuale (Gazzetta Ufficiale n. 243 del 18 ottobre 2014; testo sul sito del Dipartimento della Protezione Civile) — [link](https://www.protezionecivile.gov.it/static/bc6f8269aa55f34978cad339ef9b5b61/dpcm-nucleo-tecnico-nazionale-8luglio2014-def.pdf)
- Dipartimento della Protezione Civile — Scheda AeDES — [link](https://www.protezionecivile.gov.it/it/approfondimento/scheda-aedes/)
- Ordinanza del Capo del Dipartimento della Protezione Civile n. 405 del 10 novembre 2016, art. 1, ricognizione preliminare con la scheda FAST (Gazzetta Ufficiale, Serie Generale, n. 267 del 15 novembre 2016) — [link](https://www.gazzettaufficiale.it/eli/id/2016/11/15/16A08115/sg)
- Dipartimento della Protezione Civile — Terremoto Centro Italia 2016, Verifiche di agibilità (con l’allegato «Verifiche AEDES ed esiti», dati al 30 aprile 2018) — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-centro-italia-2016/verifiche-di-agibilita/)
- Dipartimento della Protezione Civile — Emilia-Romagna and Lombardy earthquake 2012, Safety checks (dati al 23 e al 25 luglio 2012) — [link](https://emergenze.protezionecivile.gov.it/en/seismic/emilia-romagna-and-lombardy-earthquake-2012/safety-checks/)
- Dipartimento della Protezione Civile — Terremoto Abruzzo 2009, Verifiche di agibilità — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-abruzzo-2009/verifiche-agibilita/)
- Dipartimento della Protezione Civile — Campi Flegrei, Informazioni utili per l’istanza di sopralluogo sugli edifici privati (vademecum, aggiornato al 5 marzo 2025) — [link](https://www.protezionecivile.gov.it/static/6ccf35f2a883eb6b0f3d5694299edeac/vademecum-istanza-di-sopralluogo-edifici-privati.pdf)
- Dipartimento della Protezione Civile — Terremoto Centro Italia: contributo di autonoma sistemazione, chiarimenti sull’OCDPC n. 614 del 12 novembre 2019 — [link](https://domande-risposte.protezionecivile.gov.it/it/approfondimento/terremoto-centro-italia-chiarimenti-cas/)
- Io non rischio (Dipartimento della Protezione Civile) — Terremoto, cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Baggio, C., Bernardini, A., Colozza, R., e altri; revisione di Dolce, M., Papa, F., e Pizza, A. G. (2014). Manuale per la compilazione della scheda di 1° livello di rilevamento danno, pronto intervento e agibilità per edifici ordinari nell’emergenza post-sismica (AeDES), seconda edizione. Presidenza del Consiglio dei Ministri, Dipartimento della Protezione Civile (approvato con il DPCM 8 luglio 2014)
- Di Ludovico, M., Digrisolo, A., Graziotti, F., e altri (2017). The contribution of ReLUIS to the usability assessment of school buildings following the 2016 central Italy earthquake. Bollettino di Geofisica Teorica ed Applicata, 58(4), 353–376 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0192_DiLudovico.pdf)
- Dolce, M., Speranza, E., Giordano, F., Borzi, B., Bocchi, F., Conte, C., Di Meo, A., Faravelli, M., e Pascale, V. (2019). Observed damage database of past Italian earthquakes: the Da.D.O. WebGIS. Bollettino di Geofisica Teorica ed Applicata, 60(2), 141–164 — [link](https://bgo.ogs.it/issues/2019-vol-60-2/observed-damage-database-past-italian-earthquakes-dado-webgis)
- Ghimire, S., Guéguen, P., Pothon, A., e Schorlemmer, D. (2023). Testing machine learning models for heuristic building damage assessment applied to the Italian Database of Observed Damage (DaDO). Natural Hazards and Earth System Sciences, 23, 3199–3218 — [link](https://doi.org/10.5194/nhess-23-3199-2023)

#### Il piano di protezione civile del tuo Comune

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/il-piano-del-comune.mdx)

- Direttiva del Presidente del Consiglio dei ministri 30 aprile 2021, «Indirizzi per la predisposizione dei piani di protezione civile ai diversi livelli territoriali», Gazzetta Ufficiale n. 160 del 6 luglio 2021 — [link](https://www.gazzettaufficiale.it/eli/gu/2021/07/06/160/sg/pdf)
- Codice della protezione civile, decreto legislativo 2 gennaio 2018, n. 1, articoli 12, 18 e 31 (Normattiva; il link apre l’articolo 12) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2018-01-02;1~art12)
- Decreto legislativo 14 marzo 2013, n. 33, articolo 5, sull’accesso civico (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2013-03-14;33~art5)
- Dipartimento della Protezione Civile — Piani di protezione civile comunali: dati di dettaglio (tabella aggiornata a settembre 2024) — [link](https://servizio-nazionale.protezionecivile.gov.it/it/approfondimento/piani-di-protezione-civile-comunali-dati-di-dettaglio/)
- Dipartimento della Protezione Civile — Glossario, voci sulle aree di attesa, di accoglienza e di ammassamento — [link](https://www.protezionecivile.gov.it/it/glossario/)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto: cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Dipartimento della Protezione Civile — In caso di terremoto — [link](https://www.protezionecivile.gov.it/it/approfondimento/in-caso-di-terremoto/)
- Dipartimento della Protezione Civile — Rischio sismico: sei preparato? — [link](https://rischi.protezionecivile.it/it/sismico/sei-preparato/)
- Dipartimento della Protezione Civile — Sciame sismico ai Campi Flegrei: aggiornamento sulle attività di protezione civile (23 maggio 2024) — [link](https://www.protezionecivile.gov.it/it/notizia/sciame-sismico-ai-campi-flegrei-aggiornamento-sulle-attivita-di-protezione-civile/)
- Dipartimento della Protezione Civile — Esercitazione bradisismo: testato il modello di intervento previsto dal Piano speditivo (27 giugno 2024) — [link](https://www.protezionecivile.gov.it/it/notizia/esercitazione-bradisismo-testato-il-modello-di-intervento-previsto-dal-piano-speditivo/)
- INGV — Terremoto Md 4,4 del 20 maggio 2024, ore 20:10 italiane, Campi Flegrei — [link](https://terremoti.ingv.it/event/38759141)
- INGV — Terremoto Md 4,7 del 31 luglio 2026, ore 19:46 italiane, Campi Flegrei — [link](https://terremoti.ingv.it/event/46725592)
- Comune di Pozzuoli — Info utili sciame sismico 31 luglio (aggiornato al 10 agosto 2026) — [link](https://www.comune.pozzuoli.na.it/it/novita/page/info-utili-sciame-sismico-31-luglio)
- Regione Toscana — Cartellonistica aree di emergenza (con l’allegato 1 del decreto 719 dell’11 febbraio 2005) — [link](https://www.regione.toscana.it/cartellonistica-aree-di-emergenza)
- Regione Toscana — Catalogo digitale piani — [link](https://www.regione.toscana.it/catalogo-digitale-piani)
- Regione Marche — Piani comunali, allegato 4: esempi di cartellonistica delle aree di emergenza (2026) — [link](https://www.regione.marche.it/portals/0/Protezione_Civile/Piani-Comunali/2026/Allegato_4_Esempi_cartellonistica_aree_emergenza.pdf)
- Comune di Firenze — Indagine Nuovo Piano Protezione Civile (gennaio-febbraio 2024) — [link](https://amministrazionetrasparente.comune.fi.it/system/files/2025-07/Indagine%20Nuovo%20Piano%20Protezione%20Civile.pdf)
- Quagliarini, E., Lucesoli, M. e Bernardini, G. (2021). How to create seismic risk scenarios in historic built environment using rapid data collection and managing. Journal of Cultural Heritage, 48, 93–105 — [link](https://doi.org/10.1016/j.culher.2020.12.007)

#### L’assicurazione contro i terremoti: è obbligatoria?

*Case e sicurezza* · [leggi l’articolo](contenuti/articoli/assicurazione-contro-i-terremoti.mdx)

- Legge 30 dicembre 2023, n. 213, articolo 1, commi 101-111: l’obbligo per le imprese (Normattiva, testo in vigore) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2023-12-30;213~art1)
- Decreto 30 gennaio 2025, n. 18, dei Ministeri dell’Economia e delle Imprese, articoli 3, 6 e 7: definizione di sisma, scoperto, limiti (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto:2025-01-30;18)
- Decreto-legge 31 marzo 2025, n. 39, convertito dalla legge 78/2025, articolo 1: le scadenze per grandi, medie e piccole imprese (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2025-03-31;39)
- Ministero delle Imprese e del Made in Italy — Polizze per rischi catastrofali (Cat Nat), pagina aggiornata al 26 novembre 2026 — [link](https://www.mimit.gov.it/it/mercato-e-consumatori/tutela-del-consumatore/assicurazioni/polizze-per-rischi-catastrofali)
- Ministero delle Imprese e del Made in Italy — Polizze catastrofali: risposte alle domande frequenti — [link](https://www.mimit.gov.it/it/assistenza/domande-frequenti/polizze-catastrofali-risposte-alle-domande-frequenti-faq)
- Presidenza del Consiglio dei Ministri — Comunicato stampa del Consiglio dei Ministri n. 203, 22 dicembre 2026 — [link](https://www.governo.it/it/articolo/comunicato-stampa-del-consiglio-dei-ministri-n-203/33353)
- Codice civile, articoli 1882, 1912 e 1913, sul contratto di assicurazione (Normattiva; il link apre l’articolo 1912) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:regio.decreto:1942-03-16;262:2~art1912)
- Decreto-legge 29 dicembre 2023, n. 212, convertito dalla legge 17/2024, articolo 2, comma 2: l’obbligo legato al superbonus (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2023-12-29;212~art2)
- Agenzia delle Entrate — Premi di assicurazione, guida per la dichiarazione dei redditi 2026 — [link](https://www.agenziaentrate.gov.it/portale/documents/20143/10186910/Premi_di_assicurazione.pdf/2479e407-3f4e-8c51-c7b9-1a3701d60d7f)
- Decreto legislativo 19 giugno 2026, n. 117, testo unico delle imposte sui redditi, articolo 14 (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2026-06-19;117)
- Legge 18 marzo 2025, n. 40, sulla ricostruzione dopo le calamità, articoli 9, 11, 12 e 26 (Normattiva; il link apre l’articolo 26) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-03-18;40~art26)
- Legge 30 dicembre 2026, n. 242, legge di bilancio 2027, articolo 1, commi 772 e 779 (Gazzetta Ufficiale n. 302, Supplemento ordinario n. 48) — [link](https://www.gazzettaufficiale.it/eli/id/2026/12/30/26G00262/sg)
- Decreto-legge 31 dicembre 2026, n. 244, articolo 14, comma 2: il rinvio per pesca e acquacoltura (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2026-12-31;244~art14)
- Decreto-legge 15 maggio 2012, n. 59, articolo 2, poi soppresso dalla legge 100/2012 (Normattiva) — [link](https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legge:2012-05-15;59~art2)
- IVASS (2026). Rapporto sui rischi da catastrofi naturali e di sostenibilità, agosto 2026, con i dati di fine 2024 — [link](https://www.ivass.it/pubblicazioni-e-statistiche/pubblicazioni/stabilita-finanziaria/2026/2026-rischi-cat-nat-sost/Rischi_cat_nat_e_sost_IV_monitoraggio_annuale_2026.pdf)
- IVASS (2026). Seconda indagine sulle polizze a copertura dei rischi catastrofali, giugno 2026 — [link](https://www.ivass.it/consumatori/azioni-tutela/indagini-tematiche/documenti/2026/IVASS_Secondo_Report_analisi_polizze_con_rischi_catastrofali_Giugno_2026.pdf)
- IVASS (18 giugno 2026). Relazione sull’attività svolta nell’anno 2025: polizze catastrofali delle imprese a fine aprile 2026 — [link](https://www.ivass.it/pubblicazioni-e-statistiche/pubblicazioni/relazione-annuale/2026/Relazione_annuale_2025.pdf)
- IVASS. Prezzi effettivi delle polizze catastrofali: nota sui contratti nati prima dell’obbligo — [link](https://www.ivass.it/pubblicazioni-e-statistiche/statistiche/prezzi-effettivi-polizze-cat-nat/index.html)
- Cesari, R. e D’Aurizio, L. (2019, aggiornato nel 2020). Calamità naturali e coperture assicurative: valutazione dei rischi e policy options per il caso italiano. IVASS, Quaderno n. 13 (opinioni degli autori) — [link](https://www.ivass.it/pubblicazioni-e-statistiche/pubblicazioni/quaderni/2019/iv13/Quaderno_13.pdf)
- Gizzi, F. T., Porrini, D. e De Masi, F. (2021). Building a Natural Hazard Insurance System (NHIS): The Long-lasting Italian Case. Sustainability, 13(21), 12269 (letto il riassunto) — [link](https://doi.org/10.3390/su132112269)
- INGV — Servizio eventi (FDSN): le scosse del 20 e del 29 maggio 2012 — [link](https://webservices.ingv.it/fdsnws/event/1/)

#### Satelliti e GPS: vedere la terra che si muove

*La scienza di oggi* · [leggi l’articolo](contenuti/articoli/satelliti-e-gps.mdx)

- INGV — Terremoto Mw 6,0 del 24 agosto 2016, ore 03:36 italiane, 1 km a ovest di Accumoli (RI), catalogo dei terremoti — [link](https://terremoti.ingv.it/event/7073641)
- INGVterremoti (6 settembre 2016). Terremoto in Italia centrale: le reti GPS misurano lo spostamento della faglia — [link](https://ingvterremoti.com/2016/09/06/terremoto-in-italia-centrale-le-reti-gps-misurano-lo-spostamento-della-faglia/)
- INGVterremoti (5 settembre 2019). Il GPS per lo studio delle deformazioni della crosta terrestre — [link](https://ingvterremoti.com/2019/09/05/il-gps-per-lo-studio-delle-deformazioni-della-crosta-terrestre/)
- INGVterremoti (11 giugno 2026). I principali terremoti in Italia osservati con le immagini satellitari — [link](https://ingvterremoti.com/2026/06/11/i-principali-terremoti-in-italia-osservati-con-le-immagini-satellitari/)
- INGV — La Rete Integrata Nazionale GPS (RING) — [link](https://www.ingv.it/monitoraggio-e-infrastrutture/reti-di-monitoraggio/l-ingv-e-le-sue-reti/la-rete-integrata-nazionale-gps-ring)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. INGV. Osservazioni del 24 agosto 2016 — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- RING Working Group (2016). Combined static GPS offsets of the 2016 Mw 6.0 Amatrice earthquake \[Data set\]. Zenodo (dati della figura, CC BY 4.0) — [link](https://doi.org/10.5281/zenodo.7129160)
- Marinkovic, P. e Larsen, Y. (2016). Mapping and analysis of the Central Italy Earthquake (2016) with Sentinel-1 A/B interferometry \[Data set\]. Zenodo (immagine della figura, CC0) — [link](https://doi.org/10.5281/zenodo.61133)
- Gruppo di lavoro IREA-CNR e INGV (25 agosto 2016). Sequenza sismica di Amatrice: risultati iniziali delle analisi interferometriche satellitari. Zenodo (analisi preliminare) — [link](https://doi.org/10.5281/zenodo.60938)
- Copernicus SentiWiki — S1 Mission (orbita e strumento di Sentinel-1) — [link](https://sentiwiki.copernicus.eu/web/s1-mission)
- Copernicus SentiWiki — S1 Applications (interferometria: che cosa misura e quali limiti ha) — [link](https://sentiwiki.copernicus.eu/web/s1-applications)
- Copernicus Land Monitoring Service — European Ground Motion Service — [link](https://land.copernicus.eu/pan-european/european-ground-motion-service)
- USGS — About GPS — [link](https://earthquake.usgs.gov/monitoring/gps/about.php)
- Cheloni, D. e altri (2016). GPS observations of coseismic deformation following the 2016, August 24, Mw 6 Amatrice earthquake (central Italy): data, analysis and preliminary fault model. Annals of Geophysics, 59, Fast Track 5 — [link](https://doi.org/10.4401/ag-7269)
- Cheloni, D. e altri (2017). Geodetic model of the 2016 Central Italy earthquake sequence inferred from InSAR and GPS data. Geophysical Research Letters, 44, 6778-6787 — [link](https://doi.org/10.1002/2017GL073580)
- Li, X. e altri (2023). Towards Millimeter-Level Accuracy in GNSS-Based Space Geodesy: A Review of Error Budget for GNSS Precise Point Positioning. Surveys in Geophysics, 44, 1691-1780 — [link](https://doi.org/10.1007/s10712-023-09785-w)
- Wright, T. J., Parsons, B. E. e Lu, Z. (2004). Toward mapping surface deformation in three dimensions using InSAR. Geophysical Research Letters, 31, L01607 (letto il riassunto) — [link](https://doi.org/10.1029/2003GL018827)
- Bletery, Q. e Nocquet, J.-M. (2025). Do large earthquakes start with a precursory phase of slow slip? Seismica, 3(2) (letto il riassunto) — [link](https://doi.org/10.26443/seismica.v3i2.1383)

#### Terremoti causati dall’uomo

*La scienza di oggi* · [leggi l’articolo](contenuti/articoli/terremoti-causati-dall-uomo.mdx)

- INGV, INGVterremoti (2015), a cura di L. Improta e D. Piccinini. Un terremoto “sospetto”: 28 dicembre 2014 in Val d’Agri (M3.2) — [link](https://ingvterremoti.com/2015/02/23/un-terremoto-sospetto-28-dicembre-2014-in-val-dagri-m3-2/)
- INGV, INGVterremoti (2016). Caviaga, 15 maggio 1951: davvero un terremoto indotto? — [link](https://ingvterremoti.com/2016/07/11/caviaga-15-maggio-1951-davvero-un-terremoto-indotto/)
- INGV, INGVterremoti (2021), a cura di D. Piccinini. Geotermia ed EGS: la sismicità indotta dalle operazioni geotermiche — [link](https://ingvterremoti.com/2021/07/01/geotermia-ed-egs-la-sismicita-indotta-dalle-operazioni-geotermiche/)
- INGV — Centro per il Monitoraggio delle attività di Sottosuolo (CMS), domande frequenti — [link](https://cms.ingv.it/faq)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Magnitudo del terremoto del 15 maggio 1951 — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- ISPRA, INGV, CNR, OGS, Dipartimento della Protezione Civile e Ministero dello Sviluppo Economico (2014). Rapporto sullo stato delle conoscenze riguardo alle possibili relazioni tra attività antropiche e sismicità indotta/innescata in Italia — [link](https://www.isprambiente.gov.it/it/archivio/notizie-e-novita-normative/notizie-ispra/2014/08/rapporto-sullo-stato-delle-conoscenze-riguardo-alle-possibili-relazioni-tra-attivita-antropiche-e-sismicita-indotta-innescata-in-italia)
- Ministero dello Sviluppo Economico (2014). Indirizzi e linee guida per il monitoraggio della sismicità, delle deformazioni del suolo e delle pressioni di poro nell’ambito delle attività antropiche — [link](https://cms.ingv.it/images/ILG_it.pdf)
- Dipartimento della Protezione Civile — La frana del Vajont — [link](https://servizio-nazionale.protezionecivile.gov.it/it/pagina-base/la-frana-del-vajont/)
- USGS — Oklahoma has had a surge of earthquakes since 2009. Are they due to fracking? — [link](https://www.usgs.gov/faqs/oklahoma-has-had-a-surge-earthquakes-2009-are-they-due-fracking)
- USGS — Myths and Misconceptions About Induced Earthquakes — [link](https://www.usgs.gov/programs/earthquake-hazards/myths-and-misconceptions-about-induced-earthquakes)
- USGS — How does the injection of fluid at depth cause earthquakes? — [link](https://www.usgs.gov/faqs/how-does-injection-fluid-depth-cause-earthquakes)
- Foulger, G. R., Wilson, M. P., Gluyas, J. G., Julian, B. R. e Davies, R. J. (2018). Global review of human-induced earthquakes. Earth-Science Reviews, 178, 438–514 — [link](https://doi.org/10.1016/j.earscirev.2017.07.008)
- Keranen, K. M. e altri (2014). Sharp increase in central Oklahoma seismicity since 2008 induced by massive wastewater injection. Science, 345, 448–451 (letto il riassunto) — [link](https://doi.org/10.1126/science.1255802)
- Skoumal, R. J., Barbour, A. J., Rubinstein, J. L. e Glasgow, M. E. (2024). Reduced Injection Rates and Shallower Depths Mitigated Induced Seismicity in Oklahoma. The Seismic Record, 4(4), 279–287 (letto il riassunto) — [link](https://doi.org/10.1785/0320240030)
- Braun, T., Schmidt, B. e Wassermann, J. (2023). Esempi nel mondo di sismicità indotta dalla produzione geotermica: considerazioni e proposte di monitoraggio sismico. Quaderni di Geofisica INGV, 187, 1–42 — [link](https://doi.org/10.13127/qdg/187)
- Ellsworth, W. L. e altri (2019). Triggering of the Pohang, Korea, Earthquake (Mw 5.5) by Enhanced Geothermal System Stimulation. Seismological Research Letters (letto il riassunto) — [link](https://doi.org/10.1785/0220190102)
- Improta, L., Valoroso, L., Piccinini, D. e Chiarabba, C. (2015). A detailed analysis of wastewater-induced seismicity in the Val d’Agri oil field (Italy). Geophysical Research Letters, 42(8), 2682–2690 (letto il riassunto) — [link](https://doi.org/10.1002/2015GL063369)
- Stabile, T. A. e altri (2014). Evidence of Low-Magnitude Continued Reservoir-Induced Seismicity Associated with the Pertusillo Artificial Lake (Southern Italy). Bulletin of the Seismological Society of America, 104(4), 1820–1828 (letto il riassunto) — [link](https://doi.org/10.1785/0120130333)
- Peruzza, L. e altri (2021). A revised image of the instrumental seismicity in the Lodi area (Po Plain, Italy). Solid Earth, 12, 2021–2039 — [link](https://doi.org/10.5194/se-12-2021-2021)
- Caloi, P. (1966). L’evento del Vajont nei suoi aspetti geodinamici. Annals of Geophysics, 19(1), 1–74 — [link](https://doi.org/10.4401/ag-5037)
- Wilkinson, M. e altri (2024). The plausibility of claimed induced seismicity. Scientific Reports, 14, 30846 (letto il riassunto) — [link](https://doi.org/10.1038/s41598-024-81632-3)

#### Le trincee che leggono i terremoti del passato

*La scienza di oggi* · [leggi l’articolo](contenuti/articoli/le-trincee-dei-terremoti-antichi.mdx)

- INGVterremoti (13 luglio 2017). Il terremoto del 30 ottobre 2016: trincee paleosismologiche sulla faglia — [link](https://ingvterremoti.com/2017/07/13/il-terremoto-del-30-ottobre-2016-trincee-paleosismologiche-sulla-faglia/)
- INGVterremoti (19 aprile 2019). Ricordando il terremoto del 6 aprile 2009: 3) Geologia e paleosismologia delle faglie abruzzesi — [link](https://ingvterremoti.com/2019/04/19/ricordando-il-terremoto-del-6-aprile-2009-3-geologia-e-paleosismologia-delle-faglie-abruzzesi/)
- INGVterremoti (24 novembre 2020). TERREMOTO80 – Il terremoto del 1980 in Irpinia e Basilicata e la nascita degli studi di Geologia del Terremoto e di Tettonica Attiva in Italia — [link](https://ingvterremoti.com/2020/11/24/terremoto80-il-terremoto-del-1980-in-irpinia-e-basilicata-e-la-nascita-degli-studi-di-geologia-del-terremoto-e-di-tettonica-attiva-in-italia/)
- INGVterremoti (2 settembre 2026). Faglie attive silenti riconosciute con dati geologici come lacune sismiche dell’Appennino centrale — [link](https://ingvterremoti.com/2026/09/02/la-sequenza-sismica-nellitalia-centrale-dalla-faglia-del-monte-vettore-monte-bove-allidentificazione-geologica-di-faglie-attive-silenti/)
- INGV, comunicato stampa (agosto 2026). Paleosismologia: un nuovo metodo probabilistico stima la magnitudo dei terremoti antichi a partire da tre misure geologiche — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/paleosismologia-un-nuovo-metodo-probabilistico-stima-la-magnitudo-dei-terremoti-antichi-a-partire-da-tre-misure-geologiche)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV. Terremoto del 14 gennaio 1703 — [link](https://emidius.mi.ingv.it/ASMI/event/17030114_1800_000)
- Guidoboni, E., Ferrari, G., Mariotti, D., Comastri, A., Tarabusi, G., Sgattoni, G. e Valensise, G. (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV. Voci del 99 a.C. (Norcia) e del 443 (Roma e Ravenna) — [link](https://doi.org/10.6092/ingv.it-cfti5)
- ISPRA (2022). ITHACA, Inventario delle faglie capaci in Italia. Guida alla consultazione e all’utilizzo — [link](https://sgi.isprambiente.it/ithacaweb/download/LLGG-ITHACA.pdf)
- Galadini, F. e Galli, P. (2003). Paleoseismology of silent faults in the Central Apennines (Italy): the Mt. Vettore and Laga Mts. faults. Annals of Geophysics, 46(5) — [link](https://doi.org/10.4401/ag-3457)
- Galli, P. e altri (2019). The Awakening of the Dormant Mount Vettore Fault (2016 Central Italy Earthquake, Mw 6.6): Paleoseismic Clues on Its Millennial Silences. Tectonics, 38(2), 687–705 — [link](https://doi.org/10.1029/2018TC005326)
- Cinti, F. R. e altri (2019). 22-kyr-Long Record of Surface Faulting Along the Source of the 30 October 2016 Earthquake (Central Apennines, Italy), From Integrated Paleoseismic Data Sets. Journal of Geophysical Research: Solid Earth, 124(8), 9021–9048 — [link](https://doi.org/10.1029/2019JB017757)
- Galli, P. e altri (2023). Paleoseismic evidence of five magnitude 7 earthquakes on the Norcia fault system in the past 8,000 years (Central Italy). Frontiers in Earth Science, 11, 1188602 — [link](https://doi.org/10.3389/feart.2023.1188602)
- Lombardi, A. M., Cinti, F. R. e Pantosti, D. (2025). Paleoearthquakes modelling and effects of uncertainties on probability assessment of next fault ruptures: the case of Central Italy surface faulting earthquakes. Geophysical Journal International, 241(2), 1327–1347 (riassunto) — [link](https://doi.org/10.1093/gji/ggaf105)
- Università di Oxford, Radiocarbon Accelerator Unit — Calibration (come si passa dalla misura del radiocarbonio a una data) — [link](https://radiocarbon.arch.ox.ac.uk/calibration)

#### Le scosse nascoste: cosa fa e non fa l’intelligenza artificiale

*La scienza di oggi* · [leggi l’articolo](contenuti/articoli/le-scosse-nascoste-e-l-intelligenza-artificiale.mdx)

- INGVvulcani (24 agosto 2026). Campi Flegrei – Il terremoto Md 4.7 del 31 luglio e lo sciame sismico che hanno scosso la Caldera flegrea: una nuova foto della sismicità — [link](https://ingvvulcani.com/2026/08/24/campi-flegrei-il-terremoto-md-4-7-del-31-luglio-e-lo-sciame-sismico-che-hanno-scosso-la-caldera-flegrea-una-nuova-foto-della-sismicita/)
- INGVterremoti (10 settembre 2025). Grazie all’Intelligenza Artificiale un aiuto per il monitoraggio della sismicità dei Campi Flegrei — [link](https://ingvterremoti.com/2025/09/10/grazie-allintelligenza-artificiale-un-aiuto-per-il-monitoraggio-della-sismicita-dei-campi-flegrei/)
- INGVterremoti (24 agosto 2026). Dieci anni dalla sequenza in Italia centrale: cosa abbiamo imparato dalla scienza — [link](https://ingvterremoti.com/2026/08/24/dieci-anni-dalla-sequenza-in-italia-centrale-cosa-abbiamo-imparato-dalla-scienza/)
- INGV — Catalogo dei terremoti (dati della figura, 15 agosto 2016 - 15 agosto 2017, scaricati il 24 dicembre 2026) — [link](https://terremoti.ingv.it/)
- Tan, Y. J., Waldhauser, F., Ellsworth, W. L. e altri (2021). Machine-Learning-Based High-Resolution Earthquake Catalog Reveals How Complex Fault Structures Were Activated during the 2016–2017 Central Italy Sequence. The Seismic Record, 1(1), 11–19 — [link](https://doi.org/10.1785/0320210001)
- Tan, Y. J., Waldhauser, F. ed Ellsworth, W. L. (2021). Machine-Learning-Based High-Resolution Earthquake Catalog For the 2016-2017 Central Italy Sequence, versione 1.1. Zenodo, licenza CC BY 4.0 (dati della figura) — [link](https://doi.org/10.5281/zenodo.4736089)
- Chiaraluce, L., Michele, M., Waldhauser, F. e altri (2022). A comprehensive suite of earthquake catalogues for the 2016-2017 Central Italy seismic sequence. Scientific Data, 9, 710 — [link](https://doi.org/10.1038/s41597-022-01827-z)
- Zhu, W. e Beroza, G. C. (2019). PhaseNet: a deep-neural-network-based seismic arrival-time picking method. Geophysical Journal International, 216(1), 261–273 (letta la versione degli autori) — [link](https://doi.org/10.1093/gji/ggy423)
- Michelini, A. e altri (2021). INSTANCE – the Italian seismic dataset for machine learning. Earth System Science Data, 13, 5509–5544 (letto il riassunto) — [link](https://doi.org/10.5194/essd-13-5509-2021)
- Caredda, E., Isken, M. P., Cesca, S., Errico, M., Zerbinato, G. e Morelli, A. (2025). Improving microearthquake detection in the Val d’Agri region (Southern Italy) with deep learning. Seismica, 4(2) — [link](https://seismica.library.mcgill.ca/article/view/1690)
- Chung, J., Yu, Y., Chiaraluce, L., Michele, M. e Beroza, G. C. (2026). Variability in Performance of a Machine Learning Seismicity Catalog: Central Italy, 2016–2017. Seismological Research Letters, 97(6), 3638–3646 (letti il riassunto e la versione preliminare) — [link](https://doi.org/10.1785/0220250453)
- Park, Y., Beroza, G. C. ed Ellsworth, W. L. (2023). A Mitigation Strategy for the Prediction Inconsistency of Neural Phase Pickers. Seismological Research Letters (letti il riassunto e l’inizio) — [link](https://doi.org/10.1785/0220230003)
- Cianetti, S., Lomax, A., Michelini, A. e Giunchi, C. (2026). Which is better: deep-learning or manual seismic arrival-time picking? Geophysical Journal International, 244(3), ggaf494 (letto il riassunto) — [link](https://doi.org/10.1093/gji/ggaf494)
- Tan, X., Tramelli, A., Gammaldi, S., Beroza, G. C., Ellsworth, W. L. e Marzocchi, W. (2025). A clearer view of the current phase of unrest at Campi Flegrei caldera. Science, 390(6768), 70–75 (letto il riassunto) — [link](https://doi.org/10.1126/science.adw9038)
- Mancini, S., Segou, M., Werner, M. J., Parsons, T., Beroza, G. e Chiaraluce, L. (2022). On the Use of High-Resolution and Deep-Learning Seismic Catalogs for Short-Term Earthquake Forecasts: Potential Benefits and Current Limitations. Journal of Geophysical Research: Solid Earth, 127(11), e2022JB025202 — [link](https://doi.org/10.1029/2022JB025202)
- Stockman, S., Lawson, D. J. e Werner, M. J. (2023). Forecasting the 2016–2017 Central Apennines Earthquake Sequence With a Neural Point Process. Earth’s Future, 11(9) (letto il riassunto) — [link](https://doi.org/10.1029/2023EF003777)
- Stockman, S., Lawson, D. e Werner, M. (2026). EarthquakeNPP: A Benchmark for Earthquake Forecasting with Neural Point Processes. Transactions on Machine Learning Research (letti il riassunto e l’introduzione) — [link](https://doi.org/10.48550/arXiv.2410.08226)

#### La fibra ottica che ascolta i terremoti

*La scienza di oggi* · [leggi l’articolo](contenuti/articoli/la-fibra-ottica-che-ascolta-i-terremoti.mdx)

- INGV (26 febbraio 2026). Fibra ottica: INGV e FiberCop siglano l’accordo per il monitoraggio sismico e vulcanico. Comunicato stampa — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/fibra-ottica-ingv-e-fibercop-siglano-l-accordo-per-il-monitoraggio-sismico-e-vulcanico)
- INGV — Terremoto del 12 settembre 2018, Ragalna (quello della figura) — [link](https://terremoti.ingv.it/event/20655981)
- INGV — Terremoto del 30 ottobre 2016, Norcia — [link](https://terremoti.ingv.it/event/8863681)
- INGV — Terremoto del 2 settembre 2017, mare di Malta — [link](https://terremoti.ingv.it/event/16925011)
- Jousset, P., Currenti, G., Chalari, A., Tilmann, F. e Zuccarello, L. (2022). Fibre-optic distributed acoustic sensing, seismological and infrasonic data set from Etna, Italy. GFZ Data Services, licenza CC BY 4.0 (dati della figura) — [link](https://doi.org/10.14470/4A7563971328)
- Jousset, P., Currenti, G., Schwarz, B. e altri (2022). Fibre optic distributed acoustic sensing of volcanic events. Nature Communications, 13, 1753 — [link](https://doi.org/10.1038/s41467-022-29184-w)
- Currenti, G., Allegra, M., Cannavò, F. e altri (2023). Distributed dynamic strain sensing of very long period and long period events on telecom fiber-optic cables at Vulcano, Italy. Scientific Reports, 13, 4641 — [link](https://doi.org/10.1038/s41598-023-31779-2)
- Donadello, S., Clivati, C., Govoni, A. e altri (2024). Seismic monitoring using the telecom fiber network. Communications Earth & Environment, 5, 178 — [link](https://doi.org/10.1038/s43247-024-01338-2)
- Lindsey, N. J. e Martin, E. R. (2021). Fiber-Optic Seismology. Annual Review of Earth and Planetary Sciences, 49, 309–336 — [link](https://doi.org/10.1146/annurev-earth-072420-065213)
- Marra, G., Clivati, C., Luckett, R. e altri (2018). Ultrastable laser interferometry for earthquake detection with terrestrial and submarine cables. Science, 361, 486–490 (letti il riassunto e il manoscritto accettato) — [link](https://doi.org/10.1126/science.aat4458)
- Marra, G., Fairweather, D. M., Kamalov, V. e altri (2022). Optical interferometry–based array of seafloor environmental sensors using a transoceanic submarine cable. Science, 376, 874–879 (letti il riassunto e il manoscritto accettato) — [link](https://doi.org/10.1126/science.abo1939)
- Jousset, P., Reinsch, T., Ryberg, T. e altri (2018). Dynamic strain determination using fibre-optic cables allows imaging of seismological and structural features. Nature Communications, 9, 2509 — [link](https://doi.org/10.1038/s41467-018-04860-y)
- Sladen, A., Rivet, D., Ampuero, J. P. e altri (2019). Distributed sensing of earthquakes and ocean-solid Earth interactions on seafloor telecom cables. Nature Communications, 10, 5777 — [link](https://doi.org/10.1038/s41467-019-13793-z)
- Corsaro, M., Allegra, M., Cannavò, F. e altri (2024). Distributed Fiber Optic Sensing and Artificial Intelligence: preliminary results on the Campi Flegrei caldera unrest. EGU General Assembly 2024 (riassunto di un convegno, risultati preliminari) — [link](https://doi.org/10.5194/egusphere-egu24-16414)
- Ben-Zeev, S. e Lior, I. (2025). Physics-based earthquake early warning using distributed acoustic sensing. Scientific Reports, 16, 2533 — [link](https://doi.org/10.1038/s41598-025-32269-3)
- Zhang, Y., Fang, Z., Wu, H. e altri (2026). Hiding an Ear in Plain Sight: On the Practicality and Implications of Acoustic Eavesdropping with Telecom Fiber Optic Cables. NDSS Symposium 2026 — [link](https://doi.org/10.14722/ndss.2026.240546)
- Smith, J. L., Lythgoe, K., Curtis, A. e altri (2026). Privacy Concerns of DAS: Eavesdropping using Neural Network Transcription. EGU General Assembly 2026 (riassunto di un convegno) — [link](https://doi.org/10.5194/egusphere-egu26-17496)
- Gou, Y., Nof, R. N., Pardini, B. e Allen, R. M. (2025). Integrating fiber-optic seismic arrays into earthquake early warning systems with the dEPIC framework. Scientific Reports, 16, 960 — [link](https://doi.org/10.1038/s41598-025-30568-3)
- Currenti, G., Pellegrino, D., Pulvirenti, M. S. e altri (2025). Installazione di dispositivi DAS per il potenziamento del monitoraggio dei Campi Flegrei (letto il riassunto) — [link](https://hdl.handle.net/20.500.11769/672709)

#### Esiste il «tempo da terremoto»?

*Miti e verità* · [leggi l’articolo](contenuti/articoli/tempo-da-terremoto.mdx)

- Aristotele, Meteorologica, libro II, capitolo 8 (traduzione inglese di E. W. Webster, The Internet Classics Archive, MIT) — [link](https://classics.mit.edu/Aristotle/meteorology.2.ii.html)
- Plinio il Vecchio, Naturalis historia, libro II, capitolo 81 (traduzione inglese di J. Bostock e H. T. Riley, 1855, Perseus Digital Library) — [link](https://www.perseus.tufts.edu/hopper/text?doc=Plin.+Nat.+2.81)
- La Nazione, «Basta “sismobufale” sul caldo: “Non esiste un tempo per le scosse”», intervista ad A. Amato (INGV), 5 agosto 2026 — [link](https://www.lanazione.it/lucca/cronaca/basta-sismobufale-sul-caldo-non-88a05f6c)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — [link](https://doi.org/10.13127/ISIDE)
- Hersbach, H. e altri (2020). The ERA5 global reanalysis. Quarterly Journal of the Royal Meteorological Society, 146 — [link](https://doi.org/10.1002/qj.3803)
- Zippenfenig, P. (2024). Open-Meteo.com Weather API. Zenodo (dati con licenza CC BY 4.0) — [link](https://doi.org/10.5281/zenodo.7970649)
- Gardner, J. K. & Knopoff, L. (1974). Is the sequence of earthquakes in Southern California, with aftershocks removed, Poissonian? Bulletin of the Seismological Society of America, 64(5) — [link](https://doi.org/10.1785/BSSA0640051363)
- van Stiphout, T., Zhuang, J. & Marsan, D. (2012). Seismicity declustering. Community Online Resource for Statistical Seismicity Analysis (CORSSA) — [link](https://doi.org/10.5078/corssa-52382934)
- Rydelek, P. A. & Sacks, I. S. (1989). Testing the completeness of earthquake catalogues and the hypothesis of self-similarity. Nature, 337 — [link](https://doi.org/10.1038/337251a0)
- Stutzmann, E. e altri (2009). Global climate imprint on seismic noise. Geochemistry, Geophysics, Geosystems, 10 — [link](https://doi.org/10.1029/2009GC002619)
- D’Agostino, N. e altri (2018). Crustal deformation and seismicity modulated by groundwater recharge of karst aquifers. Geophysical Research Letters, 45 — [link](https://doi.org/10.1029/2018GL079794)
- Hainzl, S. e altri (2006). Evidence for rainfall-triggered earthquake activity. Geophysical Research Letters, 33 — [link](https://doi.org/10.1029/2006GL027642)
- Bettinelli, P. e altri (2008). Seasonal variations of seismicity and geodetic strain in the Himalaya induced by surface hydrology. Earth and Planetary Science Letters, 266 — [link](https://doi.org/10.1016/j.epsl.2007.11.021)
- Ide, S., Yabe, S. & Tanaka, Y. (2016). Earthquake potential revealed by tidal influence on earthquake size–frequency statistics. Nature Geoscience, 9 — [link](https://doi.org/10.1038/ngeo2796)
- Allmann, B. P. & Shearer, P. M. (2009). Global variations of stress drop for moderate to large earthquakes. Journal of Geophysical Research, 114 — [link](https://doi.org/10.1029/2008JB005821)

#### La Luna e le maree

*Miti e verità* · [leggi l’articolo](contenuti/articoli/la-luna-e-le-maree.mdx)

- USGS — Can the position of the moon or the planets affect seismicity? (domande frequenti) — [link](https://www.usgs.gov/faqs/can-position-moon-or-planets-affect-seismicity-are-there-more-earthquakes-morningin-eveningat)
- INGV — Le maree solide muovono i continenti (comunicato stampa) — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/le-maree-solide-muovono-i-continenti-the-earth-s-tides-move-the-continents)
- INGV — Terremoto Mw 6,5 del 30 ottobre 2016, ore 07:40 italiane, 4 km a nord-est di Norcia (PG), catalogo dei terremoti — [link](https://terremoti.ingv.it/event/8863681)
- NOAA, National Ocean Service — What are spring and neap tides? — [link](https://oceanservice.noaa.gov/facts/springtide.html)
- NOAA, National Ocean Service — Frequency of Tides: the Lunar Day — [link](https://oceanservice.noaa.gov/education/tutorial_tides/tides05_lunarday.html)
- NASA (F. Espenak) — Phases of the Moon: 2001 to 2100 (date e ore delle fasi, in tempo universale) — [link](https://eclipse.gsfc.nasa.gov/phase/phases2001.html)
- Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV (dati della figura, licenza CC BY 4.0) — [link](https://doi.org/10.13127/HORUS)
- Gardner, J. K. & Knopoff, L. (1974). Is the sequence of earthquakes in Southern California, with aftershocks removed, Poissonian? Bulletin of the Seismological Society of America, 64(5) — [link](https://doi.org/10.1785/BSSA0640051363)
- Krásná, H., Böhm, J. & Schuh, H. (2013). Tidal Love and Shida numbers estimated by geodetic VLBI. Journal of Geodynamics, 70, 21–27 — [link](https://doi.org/10.1016/j.jog.2013.05.001)
- Arnaudon, L. e altri (1995). Effects of terrestrial tides on the LEP beam energy. Nuclear Instruments and Methods in Physics Research A, 357(2-3), 249–252 — [link](https://doi.org/10.1016/0168-9002%2894%2901526-0)
- Vidale, J. E., Agnew, D. C., Johnston, M. J. S. & Oppenheimer, D. H. (1998). Absence of earthquake correlation with Earth tides: An indication of high preseismic fault stress rate. Journal of Geophysical Research, 103(B10), 24567–24572 — [link](https://doi.org/10.1029/98JB00594)
- Beeler, N. M. & Lockner, D. A. (2003). Why earthquakes correlate weakly with the solid Earth tides: Effects of periodic stress on the rate and probability of earthquake occurrence. Journal of Geophysical Research, 108(B8) — [link](https://doi.org/10.1029/2001JB001518)
- Cochran, E. S., Vidale, J. E. & Tanaka, S. (2004). Earth Tides Can Trigger Shallow Thrust Fault Earthquakes. Science, 306(5699), 1164–1166 — [link](https://doi.org/10.1126/science.1103961)
- Métivier, L. e altri (2009). Evidence of earthquake triggering by the solid earth tides. Earth and Planetary Science Letters, 278(3-4), 370–375 — [link](https://doi.org/10.1016/j.epsl.2008.12.024)
- Wang, W. & Shearer, P. M. (2015). No clear evidence for localized tidal periodicities in earthquakes in the central Japan region. Journal of Geophysical Research: Solid Earth, 120(9), 6317–6328 — [link](https://doi.org/10.1002/2015JB011937)
- Ide, S., Yabe, S. & Tanaka, Y. (2016). Earthquake potential revealed by tidal influence on earthquake size–frequency statistics. Nature Geoscience, 9(11), 834–837 — [link](https://doi.org/10.1038/ngeo2796)
- Hough, S. E. (2018). Do Large (Magnitude ≥8) Global Earthquakes Occur on Preferred Days of the Calendar Year or Lunar Cycle? Seismological Research Letters, 89(2A), 577–581 — [link](https://doi.org/10.1785/0220170154)
- Scholz, C. H., Tan, Y. J. & Albino, F. (2019). The mechanism of tidal triggering of earthquakes at mid-ocean ridges. Nature Communications, 10, 2526 — [link](https://doi.org/10.1038/s41467-019-10605-2)
- Zaccagnino, D., Telesca, L. & Doglioni, C. (2022). Correlation between seismic activity and tidal stress perturbations highlights growing instability within the brittle crust. Scientific Reports, 12, 7109 — [link](https://doi.org/10.1038/s41598-022-11328-z)
- Rydelek, P. A., Sacks, I. S. & Scarpa, R. (1992). On tidal triggering of earthquakes at Campi Flegrei, Italy. Geophysical Journal International, 109(1), 125–135 — [link](https://doi.org/10.1111/j.1365-246X.1992.tb00083.x)
- Petrosino, S., Cusano, P. & Madonia, P. (2018). Tidal and hydrological periodicities of seismicity reveal new risk scenarios at Campi Flegrei caldera. Scientific Reports, 8, 13808 — [link](https://doi.org/10.1038/s41598-018-31760-4)

#### Lo stipite della porta e il «triangolo della vita»

*Miti e verità* · [leggi l’articolo](contenuti/articoli/stipite-e-triangolo-della-vita.mdx)

- Io non rischio (Dipartimento della Protezione Civile) — Terremoto, cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Dipartimento della Protezione Civile — Rischio sismico, Sei preparato? — [link](https://rischi.protezionecivile.it/it/sismico/sei-preparato/)
- Ministero dell’Interno, consigli dei Vigili del Fuoco — Che cosa fare se si è coinvolti in un terremoto — [link](https://www.interno.gov.it/it/cosa-fare-e-coinvolti-terremoto)
- Earthquake Country Alliance (Statewide California Earthquake Center) — Drop, Cover, and Hold On — [link](https://www.earthquakecountry.org/dropcoverholdon/)
- U.S. Geological Survey — What is the «Triangle of Life» and is it legitimate? (domande frequenti) — [link](https://www.usgs.gov/faqs/what-triangle-life-and-it-legitimate)
- National Emergency Management Agency, Nuova Zelanda — Consistent messages: Response, what to do in an earthquake (aggiornata il 4 novembre 2026) — [link](https://www.civildefence.govt.nz/guidance-training/consistent-messages/earthquake/response-what-to-do-in-an-earthquake)
- Japan Meteorological Agency — Come comportarsi quando si vede o si sente un avviso di allerta sismica precoce (pagina in giapponese) — [link](https://www.jma.go.jp/jma/kishou/know/jishin/eew/koudou/koudou.html)
- GNS Science — Canterbury quake the most damaging since 1931 (4 settembre 2010) — [link](https://www.gns.cri.nz/news/canterbury-quake-the-most-damaging-since-1931/)
- de Bruycker, M., Greco, D., Annino, I. e altri (1983). The 1980 earthquake in southern Italy: rescue of trapped victims and mortality. Bulletin of the World Health Organization, 61(6), 1021–1025 — [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC2536241/)
- Johnston, D. e altri (2014). The 2010/2011 Canterbury earthquakes: context and cause of injury. Natural Hazards, 73(2), 627–637 — [link](https://doi.org/10.1007/s11069-014-1094-7)
- Peek-Asa, C., Kraus, J. F., Bourque, L. B. e altri (1998). Fatal and hospitalized injuries resulting from the 1994 Northridge earthquake. International Journal of Epidemiology, 27(3), 459–465 — [link](https://doi.org/10.1093/ije/27.3.459)
- Mahue-Giangreco, M., Mack, W., Seligson, H. e Bourque, L. B. (2001). Risk factors associated with moderate and serious injuries attributable to the 1994 Northridge Earthquake. Annals of Epidemiology, 11(5), 347–357 — [link](https://doi.org/10.1016/s1047-2797%2801%2900220-4)
- Petal, M. (2006). The need for an evidence-basis for earthquake survival tips (presa di posizione pubblicata dalla Earthquake Country Alliance; copia dell’Internet Archive) — [link](https://web.archive.org/web/2008/http://www.earthquakecountry.info/dropcoverholdon/Petal_Rejoinder_to_Copp_0906.pdf)
- Mahdavifar, M. R., Izadkhah, Y. O. e Heshmati, V. (2009). Appropriate and Correct Reactions during Earthquakes: «Drop, Cover and Hold on» or «Triangle of Life». Journal of Seismology and Earthquake Engineering, 11(1), 41–48 — [link](https://www.jsee.ir/article_240585.html)
- Celikmen, M. F., Yilmaz, S., Tatliparmak, A. C. e Unal Colak, F. (2023). Drop, Cover, and Hold On versus Fetal Position in the Triangle of Life to Survive in an Earthquake: A Delphi Study. Prehospital and Disaster Medicine, 38(3), 287–293 — [link](https://doi.org/10.1017/s1049023x23000444)
- Prati, G., Saccinto, E., Pietrantoni, L. e Pérez-Testor, C. (2013). The 2012 Northern Italy Earthquakes: modelling human behaviour. Natural Hazards, 69, 99–113 — [link](https://doi.org/10.1007/s11069-013-0688-9)
- Del Papa, J., Vittorini, P., D’Aloisio, F. e altri (2019). Retrospective Analysis of Injuries and Hospitalizations of Patients Following the 2009 Earthquake of L’Aquila City. International Journal of Environmental Research and Public Health, 16(10), 1675 — [link](https://doi.org/10.3390/ijerph16101675)

#### I terremoti sono aumentati?

*Miti e verità* · [leggi l’articolo](contenuti/articoli/i-terremoti-sono-aumentati.mdx)

- INGV — «Nel 2025 localizzati in Italia oltre 15.000 eventi», comunicato stampa, 12 gennaio 2026 — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/terremoti-nel-2025-localizzati-in-italia-oltre-15-000-eventi)
- INGV — «2016, un anno di terremoti», nota per la stampa, 25 febbraio 2017 — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/note-stampa/2016-un-anno-di-terremoti)
- INGV — «1985-2025: 40 anni del Bollettino Sismico Italiano», blog INGVterremoti, 16 giugno 2025 — [link](https://ingvterremoti.com/2025/06/16/1985-2025-40-anni-del-bollettino-sismico-italiano/)
- Meletti, C. (INGV) — «Quanti terremoti avvengono ogni anno nel mondo?», blog INGVterremoti, 16 luglio 2019 — [link](https://ingvterremoti.com/2019/07/16/quanti-terremoti-avvengono-ogni-anno-nel-mondo/)
- INGV, Osservatorio Vesuviano — Bollettino di sorveglianza dei Campi Flegrei, settembre 2026 — [link](https://www.ov.ingv.it/index.php/monitoraggio-e-infrastrutture/bollettini-tutti/bollett-mensili-cf/anno-2026-3/2017-bollettino-mensile-campi-flegrei-2026-09/file)
- USGS — «Why are we having so many (or so few) earthquakes? Has naturally occurring earthquake activity been increasing?», domande frequenti — [link](https://www.usgs.gov/faqs/why-are-we-having-so-many-earthquakes-has-naturally-occurring-earthquake-activity-been)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV (dati, licenza CC BY 4.0) — [link](https://doi.org/10.13127/ISIDE)
- Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV (dati, licenza CC BY 4.0) — [link](https://doi.org/10.13127/HORUS)
- Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy from 1960 to present. Seismological Research Letters, 91(6) — [link](https://doi.org/10.1785/0220200148)
- Amato, A. & Mele, F. M. (2008). Performance of the INGV National Seismic Network from 1997 to 2007. Annals of Geophysics, 51(2/3) — [link](https://doi.org/10.4401/ag-4454)
- Schorlemmer, D., Mele, F. & Marzocchi, W. (2010). A completeness analysis of the National Seismic Network of Italy. Journal of Geophysical Research, 115, B04308 — [link](https://doi.org/10.1029/2008JB006097)
- Lolli, B., Vannucci, G. & Gasperini, P. (2025). Completeness and calibration of the Italian Seismological Instrumental and Parametric Database (ISIDe) before 16 April 2005. Acta Geophysica, 73 — [link](https://doi.org/10.1007/s11600-024-01395-3)
- Rovida, A., Locati, M., Camassi, R., Lolli, B. & Gasperini, P. (2020). The Italian earthquake catalogue CPTI15. Bulletin of Earthquake Engineering, 18(7) — [link](https://doi.org/10.1007/s10518-020-00818-y)
- Pignone, M. e altri (2022). Public earthquake communication in Italy through a multi-source social media platform: The INGVterremoti experience (2010–2022). Frontiers in Earth Science, 10 — [link](https://doi.org/10.3389/feart.2022.1003867)
- Gardner, J. K. & Knopoff, L. (1974). Is the sequence of earthquakes in Southern California, with aftershocks removed, Poissonian? Bulletin of the Seismological Society of America, 64(5) — [link](https://doi.org/10.1785/BSSA0640051363)

#### 11 maggio 2011: la profezia su Roma che Bendandi non aveva fatto

*Miti e verità* · [leggi l’articolo](contenuti/articoli/la-profezia-su-roma.mdx)

- INGV — Terremoto a Roma l’11 maggio 2011 (domande e risposte, 14 aprile 2011) — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/news/terremoto-a-roma-l11-maggio-2011)
- Dipartimento della Protezione Civile — 11 maggio: terremoto a Roma? Le risposte del Dipartimento. Protezione Civile Magazine, anno 1, n. 2, marzo-aprile 2011, pp. 12–15 — [link](https://www.protezionecivile.gov.it/static/3effa17b990b3fa182ff6d9a444041d9/unico_2_cor.pdf)
- INGV — Catalogo dei terremoti, servizio FDSN: eventi dell’11 maggio 2011 in Italia e mari vicini (consultato il 28 novembre 2026) — [link](https://webservices.ingv.it/fdsnws/event/1/query?starttime=2011-05-11T00:00:00&endtime=2011-05-12T00:00:00&minlat=35&maxlat=48&minlon=6&maxlon=19&format=text)
- Instituto Geográfico Nacional e Universidad Complutense de Madrid — Informe del sismo de Lorca del 11 de mayo de 2011 (luglio 2011) — [link](https://www.ign.es/web/resources/sismologia/www/lorca/Lorcainfo2011.pdf)
- Nostro, C., Amato, A., Cultrera, G., Margheriti, L., Selvaggi, G., Arcoraci, L., Casarotti, E., Di Stefano, R., Cerrato, S. e May 11 Team (2012). Turning the rumor of the May 11, 2011, earthquake prediction in Rome, Italy, into an information day on earthquake hazard. Annals of Geophysics, 55(3), 413–420 — [link](https://doi.org/10.4401/ag-5559)
- Lagorio, P. (2009). The epistolary archive of Raffaele Bendandi, a seismologist standing outside the institutions. Annals of Geophysics, 52(6), 651–656 — [link](https://doi.org/10.4401/ag-4621)
- Crescimbene, M., Todesco, M., La Longa, F., Ercolani, E. e Camassi, R. (2023). The whole story: Rumors and science communication in the aftermath of 2012 Emilia seismic sequence. Frontiers in Earth Science, 10, 1002648 — [link](https://doi.org/10.3389/feart.2022.1002648)
- Dallo, I., Elroy, O., Fallou, L., Komendantova, N. e Yosipof, A. (2023). Dynamics and characteristics of misinformation related to earthquake predictions on Twitter. Scientific Reports, 13, 13391 — [link](https://doi.org/10.1038/s41598-023-40399-9)
- Fallou, L., Bossu, R. e Cheny, J.-M. (2024). Prebunking earthquake predictions on social media. Frontiers in Communication, 9, 1391480 — [link](https://doi.org/10.3389/fcomm.2024.1391480)
- Toselli, P. (CeRaVoLC) — 11 maggio 2011, allarme terremoto a Roma: nascita e sviluppo di una leggenda metropolitana. Focus.it, 9 maggio 2011 — [link](https://www.focus.it/scienza/scienze/terremoti-leggende-metropolitane-roma-11-maggio-2011-metropolitani-541224-1554)

#### HAARP e le «armi sismiche»

*Miti e verità* · [leggi l’articolo](contenuti/articoli/haarp-e-le-armi-sismiche.mdx)

- HAARP, University of Alaska Fairbanks — Frequently Asked Questions (che cos’è, potenza, storia, elenco delle campagne; consultata il 25 dicembre 2026) — [link](https://haarp.gi.alaska.edu/faq)
- INGV, INGVterremoti (3 settembre 2017). Registrata anche dall’INGV l’esplosione di magnitudo 6.3 in Corea del Nord — [link](https://ingvterremoti.com/2017/09/03/registrata-anche-dallingv-lesplosione-di-magnitudo-6-3-in-corea-del-nord/)
- INGV — Evento del 3 settembre 2017 in Corea del Nord, catalogo dei terremoti (tipo di evento e magnitudo del Bresciano dal servizio web FDSN, consultato il 25 dicembre 2026) — [link](https://terremoti.ingv.it/event/16940981)
- USGS — Can we cause earthquakes? Is there any way to prevent earthquakes? — [link](https://www.usgs.gov/faqs/can-we-cause-earthquakes-there-any-way-prevent-earthquakes)
- USGS — Can nuclear explosions cause earthquakes? — [link](https://www.usgs.gov/faqs/can-nuclear-explosions-cause-earthquakes)
- USGS — How can you tell the difference between an explosion and an earthquake on a seismogram? — [link](https://www.usgs.gov/faqs/how-can-you-tell-difference-between-explosion-and-earthquake-a-seismogram)
- ITU, Unione internazionale delle telecomunicazioni (1992). Recommendation ITU-R P.527-3, Electrical characteristics of the surface of the Earth, figura 2 (edizione poi aggiornata; valori letti da noi sul grafico) — [link](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.527-3-199203-S!!PDF-E.pdf)
- Nazioni Unite (1976). Convention on the Prohibition of Military or Any Other Hostile Use of Environmental Modification Techniques (ENMOD) — [link](https://treaties.un.org/doc/Treaties/1978/10/19781005%2000-39%20AM/Ch_XXVI_01p.pdf)
- Environmental Modification Convention, testo con le «intese» del negoziato, che non fanno parte del trattato (Wikisource) — [link](https://en.wikisource.org/wiki/Environmental_Modification_Convention)
- Dipartimento della Difesa degli Stati Uniti (28 aprile 1997). Trascrizione delle risposte del segretario alla Difesa (copia dell’Internet Archive) — [link](https://web.archive.org/web/20041229222236/http://www.defenselink.mil/transcripts/1997/t042897_t0428coh.html)
- Brevetto degli Stati Uniti 4,686,605 (1987). Method and apparatus for altering a region in the earth’s atmosphere, ionosphere, and/or magnetosphere — [link](https://patents.google.com/patent/US4686605A/en)
- Kanamori, H. (1977). The energy release in great earthquakes. Journal of Geophysical Research, 82(20), 2981–2987 (letto il riassunto) — [link](https://doi.org/10.1029/JB082i020p02981)
- Moore, R. C., Inan, U. S., Bell, T. F. e Kennedy, E. J. (2007). ELF waves generated by modulated HF heating of the auroral electrojet and observed at a ground distance of ~4400 km. Journal of Geophysical Research, 112(A5) (letto il riassunto) — [link](https://doi.org/10.1029/2006JA012063)
- Tarasov, N. T. e Tarasova, N. V. (2004). Spatial-temporal structure of seismicity of the North Tien Shan and its change under effect of high energy electromagnetic pulses. Annals of Geophysics, 47(1) (letti riassunto, introduzione e conclusioni) — [link](https://doi.org/10.4401/ag-3272)
- Chelidze, T., De Rubeis, V., Matcharashvili, T. e Tosi, P. (2006). Influence of strong electromagnetic discharges on the dynamics of earthquakes time distribution in the Bishkek test area (Central Asia). Annals of Geophysics, 49(4/5) (letti riassunto e conclusioni) — [link](https://doi.org/10.4401/ag-3109)
- HAARP — Licenza sperimentale WI2XFX della Federal Communications Commission, 2021-2026 (potenze indicate come ERP, potenza efficace irradiata) — [link](https://haarp.gi.alaska.edu/sites/default/files/2021-08/WI2XFX-IRI-2026.pdf)
- Cohen, M. B. e Gołkowski, M. (2013). 100 days of ELF/VLF generation via HF heating with HAARP. Journal of Geophysical Research: Space Physics, 118(10), 6597–6607 (letto il riassunto) — [link](https://doi.org/10.1002/jgra.50558)
- Engdahl, E. R. (1972). Seismic effects of the MILROW and CANNIKIN nuclear explosions. Bulletin of the Seismological Society of America, 62(6), 1411–1423 (letto il riassunto) — [link](https://doi.org/10.1785/bssa0620061411)
- Sychev, V. N., Bogomolov, L. M. e Sycheva, N. A. (2019). Electromagnetic soundings of the earth crust and deformation processes in geosphere of the Bishkek geodynamic polygon (BGP). IOP Conference Series: Earth and Environmental Science, 324, 012008 (letti riassunto e conclusioni) — [link](https://doi.org/10.1088/1755-1315/324/1/012008)
- Full Fact (2025). No evidence Myanmar earthquake caused by HAARP research facility — [link](https://fullfact.org/world/haarp-earthquake-myanmar/)
- Popular Science (2008). The Military’s Mystery Machine (per il legame tra il brevetto e HAARP) — [link](https://www.popsci.com/military-aviation-space/article/2008-06/militarys-mystery-machine/)

#### Radon, animali, luci: i segnali «prima» dei terremoti

*Miti e verità* · [leggi l’articolo](contenuti/articoli/i-precursori-radon-animali-luci.mdx)

- Jordan, T. H. e altri (ICEF, 2011). Operational Earthquake Forecasting. State of Knowledge and Guidelines for Utilization. Rapporto della commissione internazionale nominata dalla Protezione Civile; pubblicato su Annals of Geophysics, 54(4), doi 10.4401/ag-5350 — [link](https://rischi.protezionecivile.gov.it/static/b263aeefdd6803efac719b5a4131b912/ICEF_FinalReport_enpdf.pdf)
- INGV — Terremoto Mw 6,5 del 30 ottobre 2016, ore 07:40 italiane, vicino a Norcia, catalogo dei terremoti (altre scosse della sequenza dallo stesso catalogo, consultato il 26 dicembre 2026) — [link](https://terremoti.ingv.it/event/8863681)
- INGV — IRON, la rete italiana per il monitoraggio del radon — [link](https://www.ingv.it/monitoraggio-e-infrastrutture/reti-di-monitoraggio/l-ingv-e-le-sue-reti/iron)
- Nardi, A. e Piersanti, A. (2021). Il ruolo dei precursori sismici e l’importanza di un precursore elettromagnetico. Quaderni di Geofisica, 174, INGV — [link](https://doi.org/10.13127/qdg/174)
- Istituto Superiore di Sanità — Cosa è il radon — [link](https://www.iss.it/radon/-/asset_publisher/L6pCAKa9c9V6/content/cosa-%C3%A8-il-radon)
- USGS — Can animals predict earthquakes? — [link](https://www.usgs.gov/faqs/can-animals-predict-earthquakes)
- USGS — What are earthquake lights? — [link](https://www.usgs.gov/faqs/what-are-earthquake-lights)
- Woith, H., Petersen, G. M., Hainzl, S. e Dahm, T. (2018). Review: Can Animals Predict Earthquakes? Bulletin of the Seismological Society of America, 108(3A), 1031–1045 (letto nel manoscritto ad accesso aperto del GFZ) — [link](https://doi.org/10.1785/0120170313)
- Wikelski, M. e altri (2020). Potential short-term earthquake forecasting by farm animal monitoring. Ethology, 126(9), 931–941 — [link](https://doi.org/10.1111/eth.13078)
- Zöller, G., Hainzl, S., Tilmann, F., Woith, H. e Dahm, T. (2021). Comment on «Potential short-term earthquake forecasting by farm animal monitoring». Ethology, 127(3), 302–306 — [link](https://doi.org/10.1111/eth.13105)
- Wikelski, M. e altri (2021). Response to Zöller et al.’s critique on «Potential short-term earthquake forecasting by farm animal monitoring». Ethology, 127(3), 307–308 (la risposta degli autori alla critica) — [link](https://doi.org/10.1111/eth.13122)
- Soldati, G., Cannelli, V. e Piersanti, A. (2020). Monitoring soil radon during the 2016–2017 central Italy sequence in light of seismicity. Scientific Reports, 10, 13137 — [link](https://doi.org/10.1038/s41598-020-69821-2)
- Riggio, A. e Santulin, M. (2015). Earthquake forecasting: a review of radon as seismic precursor. Bollettino di Geofisica Teorica ed Applicata, 56(2), 95–114 — [link](https://bgo.ogs.it/sites/default/files/pdf/bgta0148_RIGGIO.pdf)
- Thériault, R., St-Laurent, F., Freund, F. T. e Derr, J. S. (2014). Prevalence of Earthquake Lights Associated with Rift Environments. Seismological Research Letters, 85(1), 159–178 (letto attraverso il comunicato della Seismological Society of America) — [link](https://doi.org/10.1785/0220130059)
- Fidani, C. (2010). The earthquake lights (EQL) of the 6 April 2009 Aquila earthquake, in Central Italy. Natural Hazards and Earth System Sciences, 10(5), 967–978 (letto nel riassunto) — [link](https://doi.org/10.5194/nhess-10-967-2010)
- Wang, K., Chen, Q.-F., Sun, S. e Wang, A. (2006). Predicting the 1975 Haicheng Earthquake. Bulletin of the Seismological Society of America, 96(3), 757–795 (letto nel riassunto) — [link](https://doi.org/10.1785/0120050191)

#### Il «mal da terremoto»

*Vivere un terremoto* · [leggi l’articolo](contenuti/articoli/mal-da-terremoto.mdx)

- Miwa T., Matsuyoshi H., Nomura Y., Minoda R. (2021). Post-earthquake dizziness syndrome following the 2016 Kumamoto earthquakes, Japan. PLOS ONE 16(8): e0255816 — [link](https://doi.org/10.1371/journal.pone.0255816)
- Honma M., Endo N., Osada Y., Kim Y., Kuriyama K. (2012). Disturbances in equilibrium function after major earthquake. Scientific Reports 2: 749 — [link](https://doi.org/10.1038/srep00749)
- Miwa T. (2021). Vestibular function after the 2016 Kumamoto earthquakes: a retrospective chart review. Frontiers in Neurology 11: 626613 — [link](https://doi.org/10.3389/fneur.2020.626613)
- Bozduman Çelebi S. e altri (2024). Identifying predictors of persistent post-earthquake dizziness among adolescents after the 2023 earthquakes in Türkiye. Auris Nasus Larynx 51 — [link](https://doi.org/10.1016/j.anl.2024.10.013)
- Nomura Y., Toi T. (2014). Post Earthquake Dizziness Syndrome. Equilibrium Research 73(3): 167–173 — [link](https://doi.org/10.3757/jser.73.167)
- Cha Y.-H. (2009). Mal de debarquement. Seminars in Neurology 29(5): 520–527 — [link](https://doi.org/10.1055/s-0029-1241038)
- Cohen B., Yakushin S. B., Cho C. (2018). Hypothesis: the vestibular and cerebellar basis of the mal de debarquement syndrome. Frontiers in Neurology 9: 28 — [link](https://doi.org/10.3389/fneur.2018.00028)
- Staab J. P. e altri (2017). Diagnostic criteria for persistent postural-perceptual dizziness (PPPD): consensus document of the Bárány Society. Journal of Vestibular Research 27(4): 191–208 — [link](https://doi.org/10.3233/VES-170622)
- Allen T. I., Wald D. J., Worden C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology 16 — [link](https://doi.org/10.1007/s10950-012-9278-7)
- ISSalute (Istituto Superiore di Sanità) — Ictus: sintomi e cosa fare — [link](https://www.issalute.it/index.php/la-salute-dalla-a-alla-z-menu/i/ictus)

#### Paura, ansia e sonno dopo un terremoto

*Vivere un terremoto* · [leggi l’articolo](contenuti/articoli/paura-ansia-e-sonno.mdx)

- OMS e UNHCR (2015). mhGAP Humanitarian Intervention Guide, modulo «Acute Stress», pp. 13–15 (guida per il personale sanitario nelle emergenze, in inglese) — [link](https://www.unhcr.org/au/sites/en-au/files/legacy-pdf/5551b3fb4.pdf)
- OMS — Mental health in emergencies (scheda, in inglese) — [link](https://www.who.int/news-room/fact-sheets/detail/mental-health-in-emergencies)
- OMS — Post-traumatic stress disorder (scheda, in inglese) — [link](https://www.who.int/news-room/fact-sheets/detail/post-traumatic-stress-disorder)
- Royal College of Psychiatrists, Regno Unito (2023). Reagire dopo un evento traumatico (traduzione italiana) — [link](https://www.rcpsych.ac.uk/mental-health/translations/italian/coping-after-a-traumatic-event)
- NICE, Regno Unito (2018). Post-traumatic stress disorder, linea guida NG116, raccomandazioni — [link](https://www.nice.org.uk/guidance/ng116/chapter/Recommendations)
- Istituto Superiore di Sanità, EpiCentro — Studio CoMeTeS, sintesi «La salute mentale» — [link](https://www.epicentro.iss.it/passi/cometes/pdf/sintesiconclusiva_saluteMentale.pdf)
- Gigantesco, A., Istituto Superiore di Sanità (2013). Terremoto de L’Aquila: la salute mentale della popolazione secondo i dati Cometes. EpiCentro — [link](https://www.epicentro.iss.it/passi/cometes/Gigantesco)
- Istituto Superiore di Sanità, EpiCentro (2016). Lo sguardo di insieme delle sorveglianze (studio Istmo sull’Emilia) — [link](https://www.epicentro.iss.it/focus/terremoti/EsperienzeSorveglianze)
- ISSalute, Istituto Superiore di Sanità — Chi va al centro di igiene mentale è matto? — [link](https://www.issalute.it/index.php/falsi-miti-e-bufale/salute-mentale/chi-va-al-centro-di-igiene-mentale-e-matto)
- Dipartimento della Protezione Civile — Direttiva del 13 giugno 2006, criteri di massima sugli interventi psico-sociali nelle catastrofi — [link](https://www.protezionecivile.gov.it/it/normativa/direttiva-del-13-giugno-2006--criteri-di-massima-sugli-interventi-psico-sociali-nelle-catastrofi/)
- Dipartimento della Protezione Civile — Terremoto Abruzzo 2009, attività psico-sociali — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-abruzzo-2009/attivita-psico-sociali/)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Tempesta, D., Curcio, G., De Gennaro, L. e Ferrara, M. (2013). Long-Term Impact of Earthquakes on Sleep Quality. PLOS ONE, 8(2), e55936 (dati della figura) — [link](https://doi.org/10.1371/journal.pone.0055936)
- Dell’Osso, L., Carmassi, C., Massimetti, G. e altri (2011). Full and partial PTSD among young adult survivors 10 months after the L’Aquila 2009 earthquake: Gender differences. Journal of Affective Disorders, 131, 79–83 (letto il riassunto) — [link](https://doi.org/10.1016/j.jad.2010.11.023)
- Cofini, V., Carbonelli, A., Cecilia, M. R., Binkin, N. e di Orio, F. (2015). Post traumatic stress disorder and coping in a sample of adult survivors of the Italian earthquake. Psychiatry Research, 229, 353–358 (letto il riassunto) — [link](https://doi.org/10.1016/j.psychres.2015.06.041)
- Pino, O., Pelosi, A., Artoni, V. e Mari, M. (2021). Post-Traumatic Outcomes among Survivors of the Earthquake in Central Italy of August 24, 2016. Psychiatric Quarterly, 92, 1489–1511 — [link](https://doi.org/10.1007/s11126-021-09908-9)
- Altamore, F., Grappasonni, I., Laxhman, N. e altri (2020). Psychological symptoms and quality of life after repeated exposure to earthquake: A cohort study in Italy. PLOS ONE, 15(5), e0233172 — [link](https://doi.org/10.1371/journal.pone.0233172)
- Itoh, Y. e altri (2022). Associations Between the 2011 Great East Japan Earthquake and Tsunami and the Sleep and Mental Health of Japanese People: A 3-Wave Repeated Survey. Nature and Science of Sleep, 14, 61–73 — [link](https://doi.org/10.2147/NSS.S338095)
- Kato, H., Asukai, N., Miyake, Y., Minakawa, K. e Nishiyama, A. (1996). Post-traumatic symptoms among younger and elderly evacuees in the early stages following the 1995 Hanshin-Awaji earthquake in Japan. Acta Psychiatrica Scandinavica, 93, 477–481 (letto il riassunto) — [link](https://doi.org/10.1111/j.1600-0447.1996.tb10680.x)
- Dai, W. e altri (2016). The incidence of post-traumatic stress disorder among survivors after earthquakes: a systematic review and meta-analysis. BMC Psychiatry, 16, 188 (letto il riassunto) — [link](https://doi.org/10.1186/s12888-016-0891-9)

#### Anziani e persone con disabilità: prepararsi al terremoto

*Vivere un terremoto* · [leggi l’articolo](contenuti/articoli/anziani-e-disabilita.mdx)

- INGV — Terremoto Mw 6,1 del 6 aprile 2009, ore 03:32 italiane, 2 km a sud-ovest dell’Aquila, catalogo dei terremoti — [link](https://terremoti.ingv.it/event/1895389)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. e Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Dipartimento della Protezione Civile, decreto 10 marzo 2025 — Indicazioni operative per la pianificazione degli interventi di protezione civile a favore di persone con specifiche necessità. Gazzetta Ufficiale, Serie generale n. 68 del 22 marzo 2025 — [link](https://www.gazzettaufficiale.it/eli/gu/2025/03/22/68/sg/pdf)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto: cosa fare — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Dipartimento della Protezione Civile — Sai come prepararti a un’emergenza? (zaino di emergenza) — [link](https://www.protezionecivile.gov.it/it/approfondimento/sai-come-prepararti-unemergenza/)
- Dipartimento della Protezione Civile — What to do: assistance to sensorial disabled people (scheda in inglese) — [link](https://www.protezionecivile.gov.it/en/approfondimento/what-to-do---assistance-to-sensorial-disabled-people/)
- Dipartimento della Protezione Civile — Glossario, voce «Aree di attesa della popolazione» — [link](https://www.protezionecivile.gov.it/it/glossario/)
- Dipartimento dei Vigili del Fuoco (2004). Il soccorso alle persone disabili: indicazioni per la gestione dell’emergenza — [link](https://www.vigilfuoco.it/sites/default/files/2022-10/soccorso_disabili.pdf)
- Regione Marche — Linee guida per l’inclusione delle persone con disabilità nella pianificazione di protezione civile (Allegato 2 ai Piani comunali) — [link](https://www.regione.marche.it/portals/0/Protezione_Civile/Piani-Comunali/2026/Allegato_2_linee_guida_persone%20con%20disabilit%C3%A0.pdf)
- Ready.gov, governo degli Stati Uniti — Earthquakes, sezione «Using a Walker or Wheelchair?» — [link](https://www.ready.gov/earthquakes)
- UNISDR, Nazioni Unite (2014). Living with Disability and Disasters: UNISDR 2013 Survey on Living with Disabilities and Disasters, Key Findings — [link](https://civil-protection-knowledge-network.europa.eu/system/files/2024-11/2014-unisdr-living-with-disabilities-and-disasters_survey-report.pdf)
- Alexander, D. e Magni, M. (2013). Mortality in the L’Aquila (Central Italy) Earthquake of 6 April 2009. PLOS Currents Disasters, 5, doi 10.1371/50585b8e6efd1 — [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC3541886/)
- Tanida, N. (1996). What happened to elderly people in the great Hanshin earthquake. BMJ, 313, 1133–1135 (letto il riassunto) — [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC2352444/)
- Osaki, Y. e Minowa, M. (2001). Factors associated with earthquake deaths in the great Hanshin-Awaji earthquake, 1995. American Journal of Epidemiology, 153(2), 153–156 (letto il riassunto) — [link](https://doi.org/10.1093/aje/153.2.153)
- Chou, Y.-J. e altri (2004). Who is at risk of death in an earthquake? American Journal of Epidemiology, 160(7), 688–695 (letto il riassunto) — [link](https://doi.org/10.1093/aje/kwh270)
- Nakahara, S. e Ichikawa, M. (2013). Mortality in the 2011 tsunami in Japan. Journal of Epidemiology, 23(1), 70–73 — [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC3700238/)
- Fujii, K., Japan Disability Forum (2012). The Great East Japan Earthquake and Disabled Persons (relazione di un’associazione, con i dati della televisione pubblica NHK) — [link](https://www.dinf.ne.jp/doc/english/twg/escap_121031/fujii.html)
- Aida, J. e altri (2017). Risk of mortality during and after the 2011 Great East Japan Earthquake and Tsunami among older coastal residents. Scientific Reports, 7 (letto il riassunto) — [link](https://doi.org/10.1038/s41598-017-16636-3)

#### Come parlare di terremoti ai bambini

*Vivere un terremoto* · [leggi l’articolo](contenuti/articoli/parlare-di-terremoti-ai-bambini.mdx)

- OMS, War Trauma Foundation e World Vision (2011). Psychological first aid: Guide for field workers (guida per chi soccorre, in inglese; copia dell’Università di Washington) — [link](https://psychiatry.uw.edu/wp-content/uploads/2020/04/1.-WHO_PFA_2011.pdf)
- OMS e UNHCR (2015). mhGAP Humanitarian Intervention Guide, modulo «Acute Stress» (guida per il personale sanitario nelle emergenze, in inglese) — [link](https://www.unhcr.org/au/sites/en-au/files/legacy-pdf/5551b3fb4.pdf)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto — [link](https://www.iononrischio.gov.it/it/preparati/terremoto/)
- Dipartimento della Protezione Civile, Io non rischio — Terremoto: cosa fare — [link](https://www.iononrischio.gov.it/it/preparati/terremoto/cosa-fare/)
- 114 Emergenza Infanzia, Dipartimento per le Politiche della Famiglia — Chi siamo — [link](https://114.it/chi-siamo/)
- CDC, Stati Uniti — Helping Children Cope with a Disaster (in inglese) — [link](https://www.cdc.gov/children-and-school-preparedness/before-during-after/helping-children-cope.html)
- CDC, Stati Uniti — Before, During, and After an Emergency (in inglese) — [link](https://www.cdc.gov/children-and-school-preparedness/before-during-after/index.html)
- NICE, Regno Unito (2018). Post-traumatic stress disorder, linea guida NG116, raccomandazioni — [link](https://www.nice.org.uk/guidance/ng116/chapter/Recommendations)
- National Child Traumatic Stress Network, Stati Uniti (2007). Parent Guidelines for Helping Children after an Earthquake (in inglese) — [link](https://www.nctsn.org/resources/parent-guidelines-helping-children-after-earthquake)
- American Academy of Pediatrics, Stati Uniti (2021). Talking With Children About Disasters. HealthyChildren.org (in inglese) — [link](https://www.healthychildren.org/English/healthy-living/emotional-wellness/Pages/Talking-to-children-about-disasters.aspx)
- Save the Children Italia (associazione) — Come essere vicini ai vostri figli durante e dopo un’emergenza — [link](https://s3-www.savethechildren.it/public/files/uploads/pubblicazioni/come-essere-vicini-ai-vostri-figli-durante-e-dopo-unemergenza_0.pdf)
- Telefono Azzurro (associazione), consigli ai genitori riportati da AdnKronos Salute su Focus.it (31 ottobre 2016) — [link](https://www.focus.it/scienza/salute/terremoto-telefono-azzurro-come-vincere-le-paure-dei-bambini)
- Forresi, B., Soncini, F., Bottosso, E. e altri (2020). Post-traumatic stress disorder, emotional and behavioral difficulties in children and adolescents 2 years after the 2012 earthquake in Italy. European Child & Adolescent Psychiatry, 29, 227–238 (dati della figura; letti il manoscritto accettato e il riassunto) — [link](https://doi.org/10.1007/s00787-019-01370-0)
- Feo, P., Di Gioia, S., Carloni, E., Vitiello, B., Tozzi, A. E. e Vicari, S. (2014). Prevalence of psychiatric symptoms in children and adolescents one year after the 2009 L’Aquila earthquake. BMC Psychiatry, 14, 270 — [link](https://doi.org/10.1186/s12888-014-0270-3)
- INGV — Servizio eventi (FDSN), i terremoti del 20 e del 29 maggio 2012 — [link](https://webservices.ingv.it/fdsnws/event/1/)

</details>

<details>
<summary><strong>Fonti delle pagine e delle funzioni del sito — 79 fonti</strong></summary>

#### Cosa fare in caso di terremoto

- Io non rischio (Protezione Civile) — Cosa fare: terremoto — [link](https://iononrischio.protezionecivile.it/it/preparati/terremoto/cosa-fare/)
- Dipartimento della Protezione Civile — Se arriva il terremoto — [link](https://www.protezionecivile.gov.it/it/approfondimento/se-arriva-il-terremoto/)
- Dipartimento della Protezione Civile — Rischio sismico. Sei preparato? — [link](https://rischi.protezionecivile.it/it/sismico/sei-preparato/)
- Ministero dell’Interno — Che cosa fare se si è coinvolti in un terremoto? I consigli dei Vigili del Fuoco — [link](https://www.interno.gov.it/it/cosa-fare-e-coinvolti-terremoto)
- AREU Lombardia (agenzia che gestisce il 112) — Domande frequenti sull’app del 112 — [link](https://www.areu.lombardia.it/web/home/faq-where-are-u)
- Dipartimento della Protezione Civile — Scheda in Comunicazione Aumentativa e Alternativa sul terremoto (Istituto Leonarda Vaccari, revisione ISAAC Italy) — [link](https://www.protezionecivile.gov.it/static/e8131fdaea1248f821bcb3029623fb1e/scheda-caa-terremoto.pdf)

#### La casa ha dei danni

- Dipartimento della Protezione Civile — Se arriva il terremoto — [link](https://www.protezionecivile.gov.it/it/approfondimento/se-arriva-il-terremoto/)
- Dipartimento della Protezione Civile — La scheda AeDES — [link](https://www.protezionecivile.gov.it/it/approfondimento/scheda-aedes/)
- Dipartimento della Protezione Civile — Terremoto Emilia 2012, verifiche di agibilità ed esiti A–F (in inglese) — [link](https://emergenze.protezionecivile.gov.it/en/seismic/emilia-romagna-and-lombardy-earthquake-2012/safety-checks/)
- Dipartimento della Protezione Civile — Terremoto Centro Italia 2016, verifiche di agibilità — [link](https://emergenze.protezionecivile.gov.it/it/sismiche/terremoto-centro-italia-2016/verifiche-di-agibilita/)
- Dipartimento della Protezione Civile — Chiarimenti sul contributo di autonoma sistemazione (CAS) — [link](https://domande-risposte.protezionecivile.gov.it/it/approfondimento/terremoto-centro-italia-chiarimenti-cas/)
- Io non rischio — campagna di comunicazione sui rischi — [link](https://iononrischio.protezionecivile.it/)

#### È vero? Le voci sui terremoti

- A. Amato (INGV), Alcune riflessioni in caso di una sequenza sismica, INGVterremoti, 2019 — [link](https://ingvterremoti.com/2019/11/11/alcune-riflessioni-in-caso-di-una-sequenza-sismica-come-quella-di-sora-balsorano-del-7-novembre-2019/)
- INGV — FAQ, domande frequenti sui terremoti (Quale magnitudo?) — [link](https://ingvterremoti.com/faq/faq-domande-frequenti-sui-terremoti/)
- INGV — La magnitudo del terremoto del 30 ottobre 2016 — [link](https://ingvterremoti.com/2016/10/31/la-magnitudo-del-terremoto-del-30-ottobre-2016/)
- USGS — Earthquake Facts & Earthquake Fantasy (in inglese) — [link](https://www.usgs.gov/programs/earthquake-hazards/earthquake-facts-earthquake-fantasy)
- USGS — Can you predict earthquakes? (in inglese) — [link](https://www.usgs.gov/faqs/can-you-predict-earthquakes)
- Jordan, T. H. e altri (ICEF, 2011). Operational Earthquake Forecasting. State of Knowledge and Guidelines for Utilization. Rapporto della commissione internazionale nominata dalla Protezione Civile (in inglese) — [link](https://rischi.protezionecivile.gov.it/static/b263aeefdd6803efac719b5a4131b912/ICEF_FinalReport_enpdf.pdf)
- INGV — Nel 2025 localizzati in Italia oltre 15.000 eventi, comunicato stampa, 12 gennaio 2026 — [link](https://www.ingv.it/stampa-urp/ufficio-stampa/comunicati-stampa/terremoti-nel-2025-localizzati-in-italia-oltre-15-000-eventi)
- USGS — Why are we having so many earthquakes? Has naturally occurring earthquake activity been increasing? (in inglese) — [link](https://www.usgs.gov/faqs/why-are-we-having-so-many-earthquakes-has-naturally-occurring-earthquake-activity-been)
- Il Post — La bufala sul governo che avrebbe abbassato la magnitudo del terremoto, 2016 — [link](https://www.ilpost.it/2016/08/26/magnitudo-terremoto-bufala/)
- Focus — Terremoto: perché i dati sulle magnitudo sono diversi — [link](https://www.focus.it/scienza/scienze/terremoto-perche-i-dati-sulle-magnitudo-sono-diversi)
- Dipartimento della Protezione Civile — Domande e risposte sui Campi Flegrei — [link](https://rischi.protezionecivile.gov.it/it/vulcanico/vulcani-italia/campi-flegrei/il-bradisismo-ai-campi-flegrei/domande-e-risposte/domande-e-risposte-sul-rischio-vulcanico-e-il-bradisismo-ai-campi-flegrei/)

#### Terremoti, zone sismiche e storia dei comuni

- INGV — Istituto Nazionale di Geofisica e Vulcanologia, servizio FDSN degli eventi sismici (dati CC BY 4.0) — [link](https://terremoti.ingv.it/)
- Dipartimento della Protezione Civile — Classificazione sismica dei comuni (maggio 2025) — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- Dipartimento della Protezione Civile — Piani nazionali per il Vesuvio e per i Campi Flegrei (zone rossa e gialla) — [link](https://www.protezionecivile.gov.it/it/approfondimento/aggiornamento-del-piano-nazionale-di-protezione-civile-il-vesuvio/)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV). — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Guidoboni, E. e altri (2018). CFTI5Med, Catalogo dei Forti Terremoti in Italia (461 a.C.-1997) e nell’area Mediterranea (760 a.C.-1500). INGV — [link](https://doi.org/10.6092/ingv.it-cfti5)
- INGV, Database Fotografico Macrosismico — Scala MCS (descrizioni dei gradi) — [link](https://dfm.ingv.it/?page=scale.mcs)

#### Stime di quanto si è sentita una scossa

- Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16 — [link](https://doi.org/10.1007/s10950-012-9278-7)
- USGS — The Modified Mercalli Intensity Scale — [link](https://www.usgs.gov/programs/earthquake-hazards/modified-mercalli-intensity-scale)
- British Geological Survey — EMS-98, sintesi della scala (da Grünthal 1998) — [link](https://quakes.bgs.ac.uk/education/faqs/ems_synopsis.html)

#### Dati aperti

- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi — [link](https://doi.org/10.13127/ISIDE)
- Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV — [link](https://doi.org/10.13127/HORUS)
- Zippenfenig, P. (2024). Open-Meteo.com Weather API, archivio storico (rianalisi ERA5 del Copernicus Climate Change Service). Zenodo — [link](https://doi.org/10.5281/zenodo.7970649)
- Lanzano, G., Luzi, L., Russo, E., Felicetta, C., D’Amico, M. C., Sgobba, S. & Pacor, F. (2018). Engineering Strong Motion Database (ESM) flatfile. INGV (scaricato dal servizio web di ESM) — [link](https://doi.org/10.13127/esm/flatfile.1.0)
- Luzi, L., Lanzano, G., Felicetta, C., D’Amico, M. C., Russo, E., Sgobba, S., Pacor, F. & ORFEUS Working Group 5 (2020). Engineering Strong Motion Database (ESM), version 2.0. INGV — [link](https://doi.org/10.13127/esm.2)
- Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV — [link](https://doi.org/10.13127/HSIT/I.4)
- Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3) (la formula) — [link](https://doi.org/10.1007/s10950-012-9278-7)
- BSI Working Group (2015). Bollettino Sismico Italiano (BSI). INGV — [link](https://doi.org/10.13127/bsi)
- Dipartimento della Protezione Civile — Classificazione sismica: elenco dei comuni aggiornato a maggio 2025 e tabella degli atti regionali — [link](https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/)
- ISTAT — Popolazione residente per comune al 1° gennaio 2025 (POSAS) — [link](https://demo.istat.it/app/?i=POS&l=it)
- OPCM 3274 del 20 marzo 2003, Allegato A, «Classificazione sismica dei comuni italiani» (GU n. 105 dell’8 maggio 2003), copia in formato .xls pubblicata dall’INGV — [link](https://zonesismiche.mi.ingv.it/pcm3274.html)
- Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 \[dati\]. INGV — [link](https://doi.org/10.13127/sh/mps04/ag)
- ISTAT — 15° Censimento generale della popolazione e delle abitazioni 2011, Edifici residenziali per epoca di costruzione e materiale (DICA\_EDIFICIRES) — [link](https://esploradati.istat.it/databrowser/DWL/censtatv5db/Popolazione/DICA_EDIFICIRES-data.zip)
- DM 17 gennaio 2018, Norme Tecniche per le Costruzioni (NTC 2018), GU n. 42 del 20 febbraio 2018, S.O. n. 8 (formula \[3.2.0\] e tabelle 2.4.I, 2.4.II e 3.2.I) — [link](https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf)
- Vallée, M. & Douet, V. (2016). A new database of source time functions (STFs) extracted from the SCARDEC method. Physics of the Earth and Planetary Interiors, 257, 149–157. Database SCARDEC, IPGP — [link](https://doi.org/10.1016/j.pepi.2016.05.012)
- INGV — servizio web FDSN delle stazioni, rete IV (Rete Sismica Nazionale) — [link](https://webservices.ingv.it/fdsnws/station/1/)
- INGV — servizio web FDSN degli eventi (catalogo dei terremoti) — [link](https://webservices.ingv.it/fdsnws/event/1/)
- Martino, Prestininzi e Romeo (2014), Natural Hazards and Earth System Sciences 14, tabella 1 (catalogo CEDIT, Sapienza Università di Roma); epicentri e magnitudo dal catalogo CPTI15 v4.0 dell’INGV — [link](https://doi.org/10.5194/nhess-14-799-2014)
- Maramai, A., Graziani, L. e Brizuela, B. (2019). Italian Tsunami Effects Database (ITED), versione 1.0. INGV; dati dei maremoti dal catalogo EMTC 2.0 (Maramai, Brizuela e Graziani 2014) — [link](https://doi.org/10.13127/tsunami/ited.1.0)
- Serpelloni, E., Cavaliere, A., Martelli, L., Pintori, F., Anderlini, L., Borghi, A. e altri (2022). Surface Velocities and Strain-Rates in the Euro-Mediterranean Region From Massive GPS Data Processing. Frontiers in Earth Science 10:907897, velocità delle stazioni (dati supplementari, DataSheet4 su FigShare); terremoti dal catalogo INGV (servizio web FDSN) — [link](https://doi.org/10.3389/feart.2022.907897.s004)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1, INGV, https://doi.org/10.13127/diss3.3.1 (sorgenti composite, servizio WFS); terremoti dal catalogo INGV (servizio web FDSN) — [link](https://doi.org/10.13127/diss3.3.1)
- DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1, INGV, https://doi.org/10.13127/diss3.3.1 (sorgenti composite, individuali e dibattute, servizio WFS); Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/diss3.3.1)
- Meletti, C., Marzocchi, W., D’Amico, V., Lanzano, G., Luzi, L., Martinelli, F., Pace, B., Rovida, A., Taroni, M., Visini, F. e il Gruppo di Lavoro MPS19 (2022). MPS19 seismic hazard model of Italy results. INGV, Zenodo, https://doi.org/10.5281/zenodo.7032251; Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 \[dati\]. INGV, https://doi.org/10.13127/sh/mps04/ag — [link](https://doi.org/10.5281/zenodo.7032251)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV, https://doi.org/10.13127/CPTI/CPTI15.4 — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; elenco delle città: UNESCO World Heritage Centre, Late Baroque Towns of the Val di Noto (South-Eastern Sicily), https://whc.unesco.org/en/list/1024/ — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV, https://doi.org/10.13127/CPTI/CPTI15.4; il centro secondo Mallet: Burrato, P. & Valensise, G. (2008). Rise and fall of a hypothesized seismic gap: source complexity in the Mw 7.0 16 December 1857 southern Italy earthquake. Bulletin of the Seismological Society of America 98(1), 139-148 — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Meschis, M., Roberts, G.P., Mildon, Z.K., Robertson, J., Michetti, A.M. & Faure Walker, J.P. (2019). Slip on a mapped normal fault for the 28th December 1908 Messina earthquake (Mw 7.1) in Italy. Scientific Reports 9, 6481, file ESM1 (misure di Loperfido, 1909), https://doi.org/10.1038/s41598-019-42915-2 — [link](https://doi.org/10.1038/s41598-019-42915-2)
- Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 \[Data set\]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4 — [link](https://doi.org/10.13127/dbmi/dbmi15.4)
- INGV — servizio web FDSN degli eventi (catalogo dei terremoti) e Database Macrosismico Italiano DBMI15 v4.0 per le posizioni dei paesi — [link](https://webservices.ingv.it/fdsnws/event/1/)
- Dipartimento della Protezione Civile — Aggiornamento del piano nazionale di protezione civile: il Vesuvio; posizioni dei comuni dal Database Macrosismico Italiano DBMI15 v4.0 (INGV) — [link](https://www.protezionecivile.gov.it/it/approfondimento/aggiornamento-del-piano-nazionale-di-protezione-civile-il-vesuvio/)
- RING Working Group (2016). Combined static GPS offsets of the 2016 Mw 6.0 Amatrice (Central Italy) earthquake \[Data set\]. Zenodo, https://doi.org/10.5281/zenodo.7129160 — [link](https://doi.org/10.5281/zenodo.7129160)
- U.S. Geological Survey, Earthquake Hazards Program. Advanced National Seismic System (ANSS) Comprehensive Catalog, https://doi.org/10.5066/F7MS3QZH — [link](https://earthquake.usgs.gov/data/comcat/)
- Tempesta, D., Curcio, G., De Gennaro, L. e Ferrara, M. (2013). Long-Term Impact of Earthquakes on Sleep Quality. PLOS ONE, 8(2), e55936 — [link](https://doi.org/10.1371/journal.pone.0055936)
- Alexander, D. e Magni, M. (2013). Mortality in the L’Aquila (Central Italy) Earthquake of 6 April 2009. PLOS Currents Disasters, 5 — [link](https://pmc.ncbi.nlm.nih.gov/articles/PMC3541886/)
- Dipartimento della Protezione Civile, «Piani di protezione civile comunali: dati di dettaglio», ultimo aggiornamento settembre 2024 — [link](https://servizio-nazionale.protezionecivile.gov.it/it/approfondimento/piani-di-protezione-civile-comunali-dati-di-dettaglio/)
- INGV, Italian Seismological Instrumental and Parametric Database (ISIDe), servizio FDSN degli eventi; posizione di paesi e laghi © contributori di OpenStreetMap — [link](https://doi.org/10.13127/ISIDe)
- Galli e altri (2019), Tectonics, 38, 687–705; Galli e altri (2023), Frontiers in Earth Science, 11 — [link](https://doi.org/10.3389/feart.2023.1188602)
- Tan, Y. J., Waldhauser, F. e Ellsworth, W. (2021), catalogo su Zenodo; INGV, ISIDe, servizio FDSN degli eventi — [link](https://doi.org/10.5281/zenodo.4736089)
- INGV, Hai Sentito Il Terremoto (www.hsit.it); INGV, ISIDe, servizio FDSN degli eventi; coste Natural Earth — [link](https://doi.org/10.13127/HSIT)
- EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM) — [link](https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1)
- Serpelloni e altri (2022), Frontiers in Earth Science, dati supplementari su FigShare; DISS Working Group (2025), DISS 3.3.1; Rovida e altri (2022), CPTI15 v4.0, INGV; coste Natural Earth — [link](https://doi.org/10.3389/feart.2022.907897.s004)
- INGV, Italian Tsunami Effects Database (ITED); costa, Sciara del Fuoco e località © contributori di OpenStreetMap — [link](https://doi.org/10.13127/tsunami/ited.1.0)
- Jousset P., Currenti G., Chalari A., Tilmann F., Zuccarello L. (2022). Fibre-optic distributed acoustic sensing, seismological and infrasonic data set from Etna, Italy. GFZ Data Services, https://doi.org/10.14470/4A7563971328; catalogo dei terremoti INGV — [link](https://doi.org/10.14470/4A7563971328)
- Catalogo dei terremoti dell’Istituto Nazionale di Geofisica e Vulcanologia (INGV), servizio FDSN — [link](https://terremoti.ingv.it/)
- Istat, variabili censuarie del Censimento 2011 — [link](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/)
- HAARP, University of Alaska Fairbanks (potenza del trasmettitore); Kanamori (1977), Journal of Geophysical Research, 82, 2981 (energia) — [link](https://haarp.gi.alaska.edu/faq)
- Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV — [link](https://doi.org/10.13127/CPTI/CPTI15.4)
- Sei studi pubblicati sul Bulletin of Earthquake Engineering (2019–2022), elencati in fondo all’articolo — [link](https://doi.org/10.1007/s10518-021-01248-0)

</details>

<!-- CREDITI_FINE -->

## Licenze

- **Codice**: [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0). Puoi usarlo, studiarlo, modificarlo e
  ridistribuirlo. Se pubblichi un sito basato su questo codice, anche modificato, devi rendere disponibile il suo
  codice sorgente con la stessa licenza.
- **Testi** degli articoli e delle pagine informative: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.it).
  Puoi riusarli citando Quake Italia e con la stessa licenza.
- **Dati di terzi** (INGV, Protezione Civile, OpenStreetMap, Natural Earth): restano con le loro licenze.
- **Nome e logo** «Quake Italia» non sono coperti da queste licenze. Se pubblichi una versione modificata, usa un
  nome e un logo diversi, così nessuno la scambia per questo progetto.

Il codice è fornito «così com'è», senza garanzie. Per chi usa il sito valgono i Termini d'uso e la Privacy Policy
pubblicati sul sito.

## Contribuire

Segnalazioni e proposte sono benvenute, soprattutto da chi lavora con i terremoti: sismologi, geologi, tecnici,
protezione civile. Quake Italia è gratuito, senza pubblicità e senza guadagni. Ogni contributo, comprese le revisioni
degli articoli, è volontario, non retribuito e a titolo personale: non impegna l'ente per cui lavori.

- **Ogni contenuto scientifico cita una fonte verificabile.** Numeri, date e magnitudo «a memoria» non vengono accettati.
- **Testi chiari e mai allarmisti**, pensati per chi non fa ricerca e per chi usa poco la tecnologia.
- **Rispetto per gli enti.** Quake Italia non sostituisce nessuno: verso l'INGV e gli altri enti il tono è di
  ringraziamento, mai di confronto.
- **Prima di proporre una modifica**, `npm run build` deve passare.

Hai trovato un errore in un articolo? In fondo a ogni articolo c'è il link per segnalarlo.

## Sicurezza e contatti

Per i problemi di sicurezza **non aprire una segnalazione pubblica**: segui [SECURITY.md](SECURITY.md).
Per tutto il resto: contatti@quakeitalia.it.
