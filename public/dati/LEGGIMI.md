# Quake Italia — Analisi di dati sismici italiani

Versione 1.1. A cura di Quake Italia (https://quakeitalia.it). Licenza dei file: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

*In English:* 8 small datasets derived from public Italian seismological data (INGV, Civil Protection, ISTAT, ESM, HSIT, Open-Meteo/ERA5): yearly earthquake counts with and without aftershocks, seasonality and weather tests, site amplification factors, felt-intensity versus a prediction equation, an Italian correction of that equation and the shaking levels used to name earthquakes, early versus final locations, seismic zones and population, building stock by era and seismic classification. Each dataset has CSV tables, the full JSON file and the script that rebuilds it. Descriptions are in Italian. Please cite the original data sources listed for each dataset.

## Prima di tutto: le fonti

Questi file non sono dati nuovi. Sono elaborazioni nostre di dati pubblici: cataloghi e banche dati dell’INGV, elenchi
della Protezione Civile e dell’ISTAT, dati meteo di Open-Meteo. **Per i dati grezzi, cita le fonti originali**, elencate
per ogni raccolta qui sotto. Cita questo pacchetto solo per le elaborazioni (conteggi, repliche tolte, incroci, stime).

Gli articoli di Quake Italia che usano questi dati spiegano cosa vogliono dire, e cosa non vogliono dire.

## Come citare

Quake Italia (2026). Quake Italia — Analisi di dati sismici italiani, versione 1.1 \[Data set\]. https://doi.org/10.5281/zenodo.24632929

Insieme alle fonti originali della raccolta che usi.

## Licenza

I file sono distribuiti con licenza CC BY 4.0: puoi usarli, anche per lavori tuoi, citando Quake Italia e le fonti
originali, che hanno a loro volta una licenza CC BY 4.0 (salvo dove è scritto diversamente) e vanno citate.

Per la raccolta `tempo-terremoto` (dati meteo): «Contains modified Copernicus Climate Change Service data [2026]. Neither the
European Commission nor ECMWF is responsible for any use that may be made of the Copernicus information or data it contains.»

Il codice degli script è nel repository del sito, con licenza AGPL-3.0: https://github.com/Pitusd-V2/quake-italia.

## Formato dei file

- **CSV**: UTF-8, valori separati da virgole, punto per i decimali, prima riga con i nomi delle colonne. Un campo vuoto
  vuol dire che il dato non c’è. In Excel: Dati → Da testo/CSV, origine UTF-8, delimitatore virgola.
- **JSON**: il file completo usato dai grafici del sito, con le richieste esatte alle fonti, i parametri e i numeri che
  non stanno nelle tabelle.
- Ogni raccolta si può rifare da zero con il suo script (Node.js 24, nessuna libreria esterna), che scarica gli stessi
  dati dalle fonti. I dati delle fonti possono cambiare nel tempo (revisioni dei cataloghi): conta la data di download.

## Le raccolte

### Terremoti per anno in Italia, 1960–2025

Codice: `aumentati` · Articolo: https://quakeitalia.it/capire/i-terremoti-sono-aumentati

Quanti terremoti ci sono stati ogni anno nel catalogo dell’INGV (1985–2025) e nel catalogo omogeneo HORUS (1960–2025), sopra varie soglie di magnitudo, con e senza repliche, separando i Campi Flegrei e le quattro grandi sequenze recenti.

**Fonti dei dati grezzi (da citare):**

- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi — https://doi.org/10.13127/ISIDE (licenza: CC BY 4.0)
- Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV — https://doi.org/10.13127/HORUS (licenza: CC BY 4.0)

**Dati scaricati:** catalogo INGV il 25 novembre 2026, HORUS il 25 novembre 2026.

**Cosa abbiamo fatto noi:**

- Conteggi per anno e per soglia di magnitudo; esplosioni, cave e altri eventi non sismici esclusi.
- Scosse dei Campi Flegrei (entro 8 km dal centro della caldera) e delle grandi sequenze di Umbria-Marche 1997, L’Aquila 2009, Emilia 2012 e Italia centrale 2016–2017 (entro 30 km e 365 giorni dalle scosse principali) contate a parte.
- Repliche tolte con il metodo di Gardner e Knopoff (1974), con le finestre di spazio e tempo nella forma di van Stiphout e altri (2012). Per il catalogo INGV solo dal 16 aprile 2005, quando cambiano la rete e la magnitudo.
- Per HORUS, solo la terraferma italiana: conteggi in magnitudo momento (Mw), con e senza repliche.

**Limiti da conoscere:**

- Non tutti gli anni sono completi a ogni soglia: la rete di oggi registra scosse molto più piccole di quella degli anni Ottanta. Le soglie di completezza di HORUS sono nella tabella 10 di Lolli e altri (2020); l’articolo le applica, i CSV no.
- Nel catalogo INGV la magnitudo preferita cambia tipo nel tempo (Md, poi ML e Mw): i conteggi prima e dopo il 2005 non sono direttamente confrontabili.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-aumentati-data.mjs

**File:** `aumentati.json` (tutto, comprese le richieste esatte) e 2 tabelle:

#### `aumentati-ingv-per-anno.csv` — Catalogo INGV, terremoti per anno (1985–2025), riquadro 35–48° N, 6–19° E

Le colonne ind25, ind3 e ind4 sono vuote prima del 2005; nel 2005 contano solo dal 16 aprile.

| Colonna | Significato |
| --- | --- |
| `anno` | anno (UTC) dell’ora origine |
| `totale` | terremoti dell’anno, di qualunque magnitudo |
| `m15` | terremoti di magnitudo 1,5 o più (magnitudo preferita del catalogo, di qualunque tipo) |
| `m2` | magnitudo 2 o più |
| `m25` | magnitudo 2,5 o più |
| `m3` | magnitudo 3 o più |
| `m4` | magnitudo 4 o più |
| `m5` | magnitudo 5 o più |
| `md` | terremoti con magnitudo preferita di durata (Md) |
| `ml` | terremoti con magnitudo preferita locale (ML) |
| `mw` | terremoti con magnitudo preferita momento (Mw e varianti) |
| `altre` | terremoti con altri tipi di magnitudo o senza tipo |
| `senzaMag` | terremoti senza magnitudo |
| `nonTerremoti` | eventi esclusi perché il catalogo li segna come non terremoti (esplosioni, cave…) |
| `cf` | terremoti entro 8 km dal centro della caldera dei Campi Flegrei (40,827° N, 14,139° E) |
| `cf25` | gli stessi, di magnitudo 2,5 o più |
| `seq` | terremoti delle quattro grandi sequenze (Campi Flegrei esclusi) |
| `seq25` | gli stessi, di magnitudo 2,5 o più |
| `seq4` | gli stessi, di magnitudo 4 o più |
| `resto` | tutti gli altri terremoti (né Campi Flegrei né grandi sequenze) |
| `resto25` | gli stessi, di magnitudo 2,5 o più |
| `resto4` | gli stessi, di magnitudo 4 o più |
| `ind25` | terremoti «indipendenti» (repliche tolte) di magnitudo 2,5 o più |
| `ind3` | indipendenti di magnitudo 3 o più |
| `ind4` | indipendenti di magnitudo 4 o più |
| `magMax` | la magnitudo più alta dell’anno |

#### `aumentati-horus-per-anno.csv` — Catalogo omogeneo HORUS (Mw), terraferma italiana, terremoti per anno (1960–2025)

Le repliche sono state cercate tra tutti gli eventi di Mw 2,5 o più, anche in mare, perché anche lì cadono repliche; poi si contano solo quelli in terraferma.

| Colonna | Significato |
| --- | --- |
| `anno` | anno (UTC) dell’ora origine |
| `w25` | terremoti in terraferma di Mw 2,5 o più, repliche comprese |
| `w3` | Mw 3 o più |
| `w35` | Mw 3,5 o più |
| `w4` | Mw 4 o più |
| `w45` | Mw 4,5 o più |
| `w5` | Mw 5 o più |
| `ind25` | terremoti in terraferma di Mw 2,5 o più, senza repliche |
| `ind3` | senza repliche, Mw 3 o più |
| `ind35` | senza repliche, Mw 3,5 o più |
| `ind4` | senza repliche, Mw 4 o più |
| `ind45` | senza repliche, Mw 4,5 o più |
| `ind5` | senza repliche, Mw 5 o più |
| `cf25` | terremoti di Mw 2,5 o più entro 8 km dal centro della caldera dei Campi Flegrei |
| `cf3` | gli stessi, Mw 3 o più |
| `cf4` | gli stessi, Mw 4 o più |
| `tutteIta` | tutti i terremoti in terraferma, di qualunque magnitudo |

### Terremoti, stagioni, ore del giorno e tempo meteorologico, 1985–2024

Codice: `tempo-terremoto` · Articolo: https://quakeitalia.it/capire/tempo-da-terremoto

Se i terremoti italiani preferiscono certi mesi, certe ore o un certo tempo: i conteggi per mese e per ora con il test statistico, e il confronto tra il tempo delle 24 ore prima di 171 terremoti e quello dei giorni vicini.

**Fonti dei dati grezzi (da citare):**

- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi — https://doi.org/10.13127/ISIDE (licenza: CC BY 4.0)
- Zippenfenig, P. (2024). Open-Meteo.com Weather API, archivio storico (rianalisi ERA5 del Copernicus Climate Change Service). Zenodo — https://doi.org/10.5281/zenodo.7970649 (licenza: CC BY 4.0 (Open-Meteo); ERA5: CC BY 4.0, Copernicus Climate Change Service)

**Dati scaricati:** 31 ottobre 2026.

**Cosa abbiamo fatto noi:**

- Repliche tolte con il metodo di Gardner e Knopoff (1974), con le finestre di spazio e tempo nella forma di van Stiphout e altri (2012). Le finestre sono uguali prima e dopo la scossa più forte.
- Conteggi per mese e per ora (ora italiana) e test del chi quadro con la probabilità calcolata «a rotazione»: 5000 calendari rimescolati che tengono interi i grappoli di scosse.
- Per i terremoti indipendenti di magnitudo 4 o più (entro 40 km di profondità): temperatura massima, vento medio e pioggia delle 24 ore prima della scossa, confrontati con le stesse 24 ore dei 15 giorni prima e dei 15 giorni dopo, nello stesso punto.

**Limiti da conoscere:**

- I dati meteo sono una rianalisi (una ricostruzione del tempo passato), non le misure di una stazione vicina all’epicentro.
- Nelle ore del giorno conta anche il rumore: di notte la rete «sente» meglio le scosse piccole. Per questo i conteggi per ora usano i terremoti di magnitudo 2,5 o più, e a parte ci sono tutte le scosse per fascia di magnitudo.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-weather-myth-data.mjs

**File:** `tempo-terremoto.json` (tutto, comprese le richieste esatte) e 4 tabelle:

#### `tempo-terremoto-mesi.csv` — Terremoti indipendenti di magnitudo 2,5 o più per mese, 2005–2024

| Colonna | Significato |
| --- | --- |
| `mese` | mese (1 = gennaio), in ora italiana |
| `scosse` | terremoti indipendenti (repliche tolte) di magnitudo 2,5 o più |
| `attese` | quante se ne aspetterebbero se le scosse non preferissero nessun mese (in proporzione ai giorni del mese) |

#### `tempo-terremoto-ore.csv` — Terremoti per ora del giorno (ora italiana)

| Colonna | Significato |
| --- | --- |
| `ora` | ora del giorno, da 0 a 23, in ora italiana |
| `indipendenti25` | terremoti indipendenti di magnitudo 2,5 o più, 2005–2024 |
| `tutteMeno1` | tutte le scosse 2015–2024 (repliche comprese) di magnitudo inferiore a 1 |
| `tutte1a2` | tutte le scosse 2015–2024, magnitudo da 1 a meno di 2 |
| `tutte2a3` | tutte le scosse 2015–2024, magnitudo da 2 a meno di 3 |
| `tutte3piu` | tutte le scosse 2015–2024, magnitudo 3 o più |

#### `tempo-terremoto-meteo.csv` — Il tempo delle 24 ore prima di 171 terremoti indipendenti di magnitudo 4 o più, rispetto ai 30 giorni vicini

Per ogni terremoto, la «posizione» delle 24 ore prima della scossa tra i 31 giorni: 0 = le più fredde (o le meno ventose), 1 = le più calde (o le più ventose). Se il tempo non c’entra, la media è vicina a 0,5 e i cinque quinti sono simili.

| Colonna | Significato |
| --- | --- |
| `grandezza` | caldo (temperatura massima a 2 m) o vento (velocità media a 10 m) |
| `terremoti` | terremoti con dati meteo completi |
| `media` | posizione media, da 0 a 1 |
| `incertezza95` | mezza ampiezza dell’intervallo al 95% della media, se le posizioni fossero a caso |
| `quinto1` | terremoti con posizione da 0 a 0,2 |
| `quinto2` | da 0,2 a 0,4 |
| `quinto3` | da 0,4 a 0,6 |
| `quinto4` | da 0,6 a 0,8 |
| `quinto5` | da 0,8 a 1 |

#### `tempo-terremoto-grandi.csv` — Il tempo prima dei terremoti di magnitudo 5,8 o più (catalogo così com’è, repliche comprese)

| Colonna | Significato |
| --- | --- |
| `data` | data, in ora italiana |
| `ora` | ora e minuti, in ora italiana |
| `luogo` | località come la scrive il catalogo INGV |
| `mag` | magnitudo preferita del catalogo |
| `tipoMag` | tipo di magnitudo |
| `tmax24h` | temperatura massima a 2 m nelle 24 ore prima (°C) |
| `ventoMedio24h` | velocità media del vento a 10 m nelle 24 ore prima (km/h) |
| `pioggia24h` | pioggia nelle 24 ore prima (mm) |
| `caldo` | posizione della temperatura tra i 31 giorni (0–1) |
| `vento` | posizione del vento tra i 31 giorni (0–1) |

### Quanto il terreno amplifica lo scuotimento, dalle registrazioni italiane

Codice: `sito` · Articolo: https://quakeitalia.it/capire/effetti-di-sito

Di quante volte, in media, lo scuotimento è più forte sui terreni soffici che sulla roccia, a parità di terremoto e di distanza: 2895 registrazioni di 40 terremoti italiani dal 2008, divise per categoria di sottosuolo (da A, roccia, a E).

**Fonti dei dati grezzi (da citare):**

- Lanzano, G., Luzi, L., Russo, E., Felicetta, C., D’Amico, M. C., Sgobba, S. & Pacor, F. (2018). Engineering Strong Motion Database (ESM) flatfile. INGV (scaricato dal servizio web di ESM) — https://doi.org/10.13127/esm/flatfile.1.0 (licenza: CC BY 4.0)
- Luzi, L., Lanzano, G., Felicetta, C., D’Amico, M. C., Russo, E., Sgobba, S., Pacor, F. & ORFEUS Working Group 5 (2020). Engineering Strong Motion Database (ESM), version 2.0. INGV — https://doi.org/10.13127/esm.2 (licenza: CC BY 4.0)

**Dati scaricati:** 7 novembre 2026.

**Cosa abbiamo fatto noi:**

- Scelta delle registrazioni: terremoti superficiali (fino a 30 km) in Italia di magnitudo 4,5 o più dal 2008, stazioni entro 150 km, categoria di sottosuolo nota, sensori non dentro edifici, una registrazione per stazione e terremoto.
- Una regressione toglie l’effetto del terremoto (un termine per ognuno) e della distanza, e stima un termine per ogni categoria rispetto alla roccia: ln Y = a\_terremoto + b·ln√(R² + h²) + c·R + s\_categoria, con R distanza Joyner-Boore, h = 6 km e s\_A = 0.
- Incertezza con il bootstrap per stazioni (500 ricampionamenti delle stazioni), intervallo al 90%; prove di robustezza su sottoinsiemi dei dati.

**Limiti da conoscere:**

- È un fattore medio per categoria: dentro la stessa categoria le stazioni sono molto diverse (vedi la tabella della dispersione). Non dice quanto amplifica il terreno sotto una casa precisa: per quello serve la microzonazione sismica.
- Le categorie D ed E hanno poche stazioni: i loro fattori sono incerti.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-sito-data.mjs

**File:** `sito.json` (tutto, comprese le richieste esatte) e 4 tabelle:

#### `sito-fattori.csv` — Fattore di amplificazione medio per categoria di sottosuolo, rispetto alla roccia (categoria A)

| Colonna | Significato |
| --- | --- |
| `grandezza` | pga (accelerazione di picco) o sa1 (accelerazione spettrale a 1 secondo), componente orizzontale RotD50 |
| `categoria` | categoria di sottosuolo dell’Eurocodice 8 e delle NTC, da A (roccia) a E |
| `fattore` | quante volte lo scuotimento medio è più forte che su roccia (A = 1) |
| `min90` | estremo inferiore dell’intervallo al 90% (bootstrap per stazioni) |
| `max90` | estremo superiore dell’intervallo al 90% |
| `registrazioni` | registrazioni usate della categoria |
| `stazioni` | stazioni della categoria |

#### `sito-dispersione.csv` — Quanto sono diverse le stazioni della stessa categoria (PGA)

Per ogni stazione con almeno 3 registrazioni: il fattore medio rispetto alla previsione «su roccia» del modello. Poi, per categoria, i percentili di questi fattori.

| Colonna | Significato |
| --- | --- |
| `categoria` | categoria di sottosuolo, da A a E |
| `stazioni` | stazioni con almeno 3 registrazioni |
| `p10` | 10° percentile del fattore di stazione |
| `p50` | mediana |
| `p90` | 90° percentile |

#### `sito-robustezza.csv` — Prove di robustezza: i fattori calcolati su sottoinsiemi dei dati

| Colonna | Significato |
| --- | --- |
| `prova` | nome breve della prova |
| `descrizione` | quali registrazioni tiene |
| `registrazioni` | registrazioni usate |
| `terremoti` | terremoti usati |
| `stazioniA` | stazioni su roccia (categoria A), il riferimento |
| `pgaB` | fattore per la PGA, categoria B |
| `pgaC` | fattore per la PGA, categoria C |
| `pgaD` | fattore per la PGA, categoria D |
| `pgaE` | fattore per la PGA, categoria E |
| `sa1B` | fattore per l’accelerazione spettrale a 1 s, categoria B |
| `sa1C` | fattore per l’accelerazione spettrale a 1 s, categoria C |
| `sa1D` | fattore per l’accelerazione spettrale a 1 s, categoria D |
| `sa1E` | fattore per l’accelerazione spettrale a 1 s, categoria E |

#### `sito-24-agosto-2016.csv` — Una scossa da vicino: accelerazioni di picco del 24 agosto 2016 (Mw 6,0, Amatrice) per distanza

| Colonna | Significato |
| --- | --- |
| `distanzaKm` | distanza Joyner-Boore dalla faglia (km) |
| `pgaCmS2` | accelerazione di picco orizzontale RotD50 (cm/s²) |
| `categoria` | categoria di sottosuolo della stazione |

### Intensità dai questionari e intensità prevista dalla formula, 2007–2024

Codice: `intensita` · Articolo: https://quakeitalia.it/capire/magnitudo-e-intensita

Quanto si è sentito un terremoto secondo i questionari dei cittadini («Hai Sentito Il Terremoto», INGV), confrontato con la formula internazionale da cui parte la stima del sito per «Si è sentita qui?»: per classe di magnitudo e, comune per comune, per quattro scosse. La correzione che il sito aggiunge è nella raccolta «nomi-scosse».

**Fonti dei dati grezzi (da citare):**

- Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV — https://doi.org/10.13127/HSIT/I.4 (licenza: CC BY 4.0)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi — https://doi.org/10.13127/ISIDE (licenza: CC BY 4.0)
- Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3) (la formula) — https://doi.org/10.1007/s10950-012-9278-7 (licenza: articolo scientifico: usiamo solo la formula)

**Dati scaricati:** 7 novembre 2026.

**Cosa abbiamo fatto noi:**

- La distanza di ogni comune (municipio, coordinate ISTAT) dall’epicentro e dall’ipocentro.
- L’intensità prevista dalla formula di Allen, Wald e Worden (2012), versione con la distanza ipocentrale, e lo scarto tra intensità dei questionari e formula.
- Statistiche dello scarto per classe di magnitudo, per le scosse nella crosta (fino a 40 km) e i comuni entro 300 km; mediane per fasce di distanza per quattro scosse.

**Limiti da conoscere:**

- Nel database l’intensità 1 vuol dire «non sentito». I confronti li tengono: togliendoli, la formula sembrerebbe stimare troppo poco (lo mostra la selezione «soloSentiti», che è l’errore da non fare).
- Con pochi questionari l’intensità di un comune è incerta: usiamo solo i comuni con almeno 3 questionari (10 nella selezione «q10»).

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-intensita-data.mjs

**File:** `intensita.json` (tutto, comprese le richieste esatte) e 3 tabelle:

#### `intensita-confronto.csv` — Intensità dei questionari meno intensità della formula, per classe di magnitudo

Ogni riga del calcolo è una coppia comune–terremoto. Scarti in gradi della scala MCS: positivo vuol dire che la scossa si è sentita più di quanto dica la formula.

| Colonna | Significato |
| --- | --- |
| `selezione` | tutti (comuni con almeno 3 questionari), q10 (almeno 10), soloSentiti (almeno 3 e intensità 2 o più) |
| `magDa` | magnitudo da (compresa) |
| `magA` | magnitudo fino a (esclusa) |
| `terremoti` | terremoti nella classe |
| `coppie` | coppie comune–terremoto |
| `scartoMediano` | mediana dello scarto (gradi MCS) |
| `scartoMedio` | media dello scarto |
| `deviazioneStandard` | deviazione standard dello scarto |
| `entroUnGrado` | percentuale di coppie con scarto di un grado al massimo |
| `nonSentitoEntrambi` | percentuale in cui il comune dice «non sentito» e anche la formula dà meno di 1,5 |
| `nonSentito` | percentuale di coppie con intensità 1 («non sentito») |
| `distanzaMedianaKm` | distanza ipocentrale mediana (km) |

#### `intensita-quattro-scosse.csv` — Intensità per comune di quattro scosse (comuni con almeno 3 questionari)

| Colonna | Significato |
| --- | --- |
| `scossa` | ischia (21/8/2017), emilia (20/5/2012), norcia (30/10/2016), policastro (31/10/2022) |
| `distanzaKm` | distanza del comune dall’epicentro (km) |
| `intensita` | intensità MCS dai questionari (1 = non sentito) |
| `aSud` | 1 se il comune è più a sud dell’epicentro, 0 altrimenti |

#### `intensita-mediane.csv` — Intensità mediana per fascia di distanza, per le stesse quattro scosse

| Colonna | Significato |
| --- | --- |
| `scossa` | come nella tabella precedente |
| `daKm` | distanza dall’epicentro da (km, compresa) |
| `aKm` | fino a (km, esclusa) |
| `comuni` | comuni nella fascia |
| `intensitaMediana` | intensità MCS mediana |
| `sentito` | percentuale di comuni dove la scossa si è sentita (intensità 2 o più) |

### I nomi delle scosse e la correzione italiana della formula dell’intensità, 2007–2024

Codice: `nomi-scosse` · Articolo: https://quakeitalia.it/capire/magnitudo-e-intensita

Come il sito dà il nome a una scossa (Leggera, Moderata, Abbastanza forte…) e stima quanto si è sentita a casa tua: la formula di Allen, Wald e Worden (2012) corretta con i questionari «Hai Sentito Il Terremoto» dell’INGV, tarata sulle scosse fino al 2018 e verificata su quelle dal 2019.

**Fonti dei dati grezzi (da citare):**

- Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV — https://doi.org/10.13127/HSIT/I.4 (licenza: CC BY 4.0)
- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi — https://doi.org/10.13127/ISIDE (licenza: CC BY 4.0)
- Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3) (la formula) — https://doi.org/10.1007/s10950-012-9278-7 (licenza: articolo scientifico: usiamo solo la formula)

**Dati scaricati:** 8 dicembre 2026.

**Cosa abbiamo fatto noi:**

- La correzione: per ogni coppia comune–terremoto (comuni con almeno 3 questionari entro 150 km; scosse fino a 40 km di profondità, magnitudo da 2 a 6,5; solo 2007–2018) lo scarto tra intensità dei questionari e formula, stimato con i minimi quadrati come k0 + k1·M + k2·ln r + vulcano·(k3 + k4·ln r), con r la distanza dall’ipocentro in km. Risultato: k = 0,0932; −0,2273; 0,2759; −0,3642; −0,1062. «Vulcano» vale 1 per le scosse fino a 6 km di profondità ai Campi Flegrei, a Ischia, al Vesuvio e all’Etna.
- La correzione vale piena fino a 20 km dall’epicentro e si spegne a 50 km; da magnitudo 4,5 a 5 può abbassare la stima sempre meno, da 5 non la abbassa più. Per dire «possibili danni» a casa tua il sito usa la più alta tra formula corretta e formula da sola.
- Il nome di una scossa è il grado atteso a 3 km dall’epicentro: sotto II Microscossa, II–III Leggera, IV Moderata, V Abbastanza forte, VI Forte, VII e oltre Molto forte. Il nome non scende sotto Moderata da magnitudo 4, sotto Forte da 4,5 e sotto Molto forte da 5 (mezzo punto prima per le scosse fino a 5 km di profondità). Oltre 70 km di profondità: un grado in più, la mediana della differenza tra il grado più alto segnalato e la stima (34 scosse).
- La verifica, sulle scosse dal 2019 mai usate per tarare: per la correzione, la classe d’intensità di ogni coppia comune–terremoto; per i nomi, le scosse in terra del catalogo INGV (almeno 3 comuni entro 10 km) contro il grado più alto segnalato entro 10 km.

**Limiti da conoscere:**

- Lontano dall’epicentro rispondono soprattutto le persone che la scossa l’hanno sentita: per questo la correzione si spegne a 50 km (piena, tra 150 e 400 km avrebbe dato stime troppo alte nel 22% dei comuni invece del 12% sulle scosse fino al 2018, nel 12% invece del 5% su quelle dal 2019).
- Per i nomi, una scossa senza comuni vicini con almeno 3 questionari conta come «quasi nessuno l’ha sentita». Nelle sequenze lunghe le persone smettono di compilare il questionario: nel 2016–2017, 866 scosse di magnitudo 3–3,9 su 872 non hanno risposte vicine. Il gruppo più affidabile è quello «con risposte vicine».
- Le scosse di magnitudo 4 o più sono poche (27 in terra dal 2019) e i questionari misurano bene come si sente una scossa, meno bene i danni: per i danni valgono le soglie scelte dai casi veri, non questa prova.
- È una stima per il centro del comune: ai piani alti, su terreni morbidi o in case vecchie una scossa si sente di più.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-correzione-intensita.mjs

**File:** `nomi-scosse.json` (tutto, comprese le richieste esatte) e 3 tabelle:

#### `nomi-scosse-correzione.csv` — La correzione alla prova: classi d’intensità giuste, troppo alte e troppo basse

Ogni riga del calcolo è una coppia comune–terremoto (comuni con almeno 3 questionari, entro 400 km). Classi: II o meno, III, IV, V, VI o più. Percentuali.

| Colonna | Significato |
| --- | --- |
| `periodo` | 2007–2018 (taratura) o 2019–2024 (verifica) |
| `gruppo` | tutti, per distanza dall’epicentro, vulcani, magnitudo 4,5 o più |
| `coppie` | coppie comune–terremoto nel gruppo |
| `formulaGiusto` | formula di Allen, Wald e Worden da sola: classe giusta (%) |
| `formulaAlto` | formula da sola: classe troppo alta (%) |
| `formulaBasso` | formula da sola: classe troppo bassa (%) |
| `sitoGiusto` | formula del sito (con la correzione che si spegne tra 20 e 50 km): classe giusta (%) |
| `sitoAlto` | formula del sito: classe troppo alta (%) |
| `sitoBasso` | formula del sito: classe troppo bassa (%) |
| `pienaGiusto` | correzione piena, che non si spegne con la distanza: classe giusta (%) |
| `pienaAlto` | correzione piena: classe troppo alta (%) |
| `pienaBasso` | correzione piena: classe troppo bassa (%) |

#### `nomi-scosse-nomi.csv` — I nomi alla prova: prima (solo magnitudo) e ora

Scosse del catalogo INGV in terra, fino a 40 km di profondità, magnitudo 2 o più. Il nome è giusto se corrisponde al grado più alto segnalato nei comuni entro 10 km dall’epicentro (con almeno 3 questionari). Percentuali.

| Colonna | Significato |
| --- | --- |
| `periodo` | 2013–2018 o 2019–2024 |
| `gruppo` | tutte, per magnitudo, vulcani, con risposte vicine, senza la sequenza del Centro Italia 2016–2017 |
| `scosse` | scosse nel gruppo |
| `primaGiusto` | nomi usati fino a dicembre 2026 (solo magnitudo): giusto (%) |
| `primaAlto` | nomi di prima: troppo alto (%) |
| `primaBasso` | nomi di prima: troppo basso (%) |
| `oraGiusto` | nomi di ora: giusto (%) |
| `oraAlto` | nomi di ora: troppo alto (%) |
| `oraBasso` | nomi di ora: troppo basso (%) |

#### `nomi-scosse-profonde.csv` — Scosse profonde (oltre 70 km, magnitudo 3,5 o più): grado più alto segnalato e stima a 3 km dall’epicentro

| Colonna | Significato |
| --- | --- |
| `data` | data della scossa (UTC) |
| `magnitudo` | magnitudo (quella preferita dall’INGV) |
| `profonditaKm` | profondità (km) |
| `gradoMassimo` | grado MCS più alto tra i comuni con almeno 3 questionari |
| `stima3km` | grado stimato dalla formula del sito a 3 km dall’epicentro |

### Prime stime e localizzazione finale dei terremoti, 2024–2025

Codice: `localizzazione` · Articolo: https://quakeitalia.it/capire/come-si-trova-un-terremoto

Di quanto si spostano le prime localizzazioni automatiche e quella della sala di sorveglianza rispetto a quella finale del Bollettino Sismico Italiano, per tutte le scosse di magnitudo 3 o più del 2024 e del 2025; e una scossa raccontata da vicino (Pietrapaola, 1° agosto 2024).

**Fonti dei dati grezzi (da citare):**

- ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi — https://doi.org/10.13127/ISIDE (licenza: CC BY 4.0)
- BSI Working Group (2015). Bollettino Sismico Italiano (BSI). INGV — https://doi.org/10.13127/bsi (licenza: CC BY 4.0)

**Dati scaricati:** 4 novembre 2026.

**Cosa abbiamo fatto noi:**

- Per ogni scossa, tra tutte le localizzazioni che il catalogo conserva: la prima automatica, l’ultima automatica prima della revisione dei sismologi e la prima della sala di sorveglianza.
- Per ognuna: dopo quanti secondi è stata calcolata, di quanti km si sposta l’epicentro rispetto al Bollettino, quanto cambia la profondità, quante stazioni ha usato.

**Limiti da conoscere:**

- Solo le scosse che il Bollettino aveva già rivisto quando abbiamo scaricato i dati (254 su 406).
- Il tempo di ogni stima è quello di creazione scritto nel catalogo per quella localizzazione.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-location-data.mjs

**File:** `localizzazione.json` (tutto, comprese le richieste esatte) e 3 tabelle:

#### `localizzazione-confronti.csv` — Scosse di magnitudo 3 o più del 2024 e del 2025: prime stime rispetto al Bollettino Sismico Italiano

Tempi in secondi dopo l’ora origine del Bollettino; distanze dalla posizione finale del Bollettino. Campi vuoti: quella stima non c’è.

| Colonna | Significato |
| --- | --- |
| `mag` | magnitudo preferita |
| `magTipo` | tipo di magnitudo |
| `primaS` | prima localizzazione automatica: dopo quanti secondi |
| `primaKm` | prima automatica: distanza dell’epicentro da quello finale (km) |
| `primaProfKm` | prima automatica: differenza di profondità (km, in valore assoluto) |
| `primaStaz` | prima automatica: stazioni usate |
| `autoS` | ultima automatica prima della revisione: dopo quanti secondi |
| `autoKm` | ultima automatica: distanza dall’epicentro finale (km) |
| `autoProfKm` | ultima automatica: differenza di profondità (km) |
| `autoStaz` | ultima automatica: stazioni usate |
| `salaS` | prima localizzazione della sala di sorveglianza: dopo quanti secondi |
| `salaKm` | sala: distanza dall’epicentro finale (km) |
| `salaProfKm` | sala: differenza di profondità (km) |
| `salaStaz` | sala: stazioni usate |

#### `localizzazione-pietrapaola.csv` — Tutte le localizzazioni della scossa di Pietrapaola (CS), 1° agosto 2024, Mw 5,0

| Colonna | Significato |
| --- | --- |
| `tipo` | automatica, sala (sala di sorveglianza) o bollettino |
| `autore` | il programma o il gruppo che l’ha calcolata, come lo scrive il catalogo |
| `dopoSecondi` | dopo quanti secondi dall’ora origine finale |
| `stazioni` | stazioni usate |
| `profKm` | profondità (km) |
| `profIncKm` | incertezza sulla profondità (km), se c’è |
| `orizIncKm` | incertezza orizzontale (km), se c’è |
| `spostamentoKm` | distanza dall’epicentro finale del Bollettino (km) |

#### `localizzazione-pietrapaola-arrivi.csv` — Pietrapaola: arrivi delle onde P e S alle stazioni (localizzazione del Bollettino)

| Colonna | Significato |
| --- | --- |
| `stazione` | rete e codice della stazione |
| `distanzaKm` | distanza dall’epicentro (km) |
| `P` | arrivo dell’onda P, secondi dopo l’ora origine |
| `S` | arrivo dell’onda S, secondi dopo l’ora origine |

### Zone sismiche dei comuni, abitanti e storia della classificazione

Codice: `zone` · Articolo: https://quakeitalia.it/capire/le-zone-sismiche

Quanti comuni e quanti abitanti ci sono in ogni zona sismica, Regione per Regione (maggio 2025); e come le categorie dei decreti fino al 1984 sono diventate le zone del 2003.

**Fonti dei dati grezzi (da citare):**

- Dipartimento della Protezione Civile — Classificazione sismica: elenco dei comuni aggiornato a maggio 2025 e tabella degli atti regionali — https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/ (licenza: CC BY 4.0 — Fonte: Dipartimento della Protezione Civile-Presidenza del Consiglio dei Ministri)
- ISTAT — Popolazione residente per comune al 1° gennaio 2025 (POSAS) — https://demo.istat.it/app/?i=POS&l=it (licenza: CC BY 4.0)
- OPCM 3274 del 20 marzo 2003, Allegato A, «Classificazione sismica dei comuni italiani» (GU n. 105 dell’8 maggio 2003), copia in formato .xls pubblicata dall’INGV — https://zonesismiche.mi.ingv.it/pcm3274.html (licenza: atto normativo pubblico)
- Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 \[dati\]. INGV — https://doi.org/10.13127/sh/mps04/ag (licenza: CC BY 4.0 (l’INGV chiede di non usarla a fini commerciali))

**Dati scaricati:** 8 novembre 2026.

**Cosa abbiamo fatto noi:**

- Conteggi di comuni per zona e per Regione; la «zona principale» di un comune diviso tra più zone è la più pericolosa (il numero più basso).
- Unione con la popolazione ISTAT sul codice del comune.
- Passaggi dalle categorie del 1984 alle zone del 2003; quanti comuni di ogni Regione hanno ancora la zona del 2003 (unione sul nome del comune, perché i codici sono cambiati).
- Dalla mappa MPS04: la distanza tra i punti della griglia e i valori più alti (nel file JSON).

**Limiti da conoscere:**

- La zona serve alle norme e alle regole edilizie: non dice quando arriverà un terremoto né quanto è sicura una casa.
- Alcune Regioni dividono le zone in sottozone (per esempio 2A e 2B) con criteri propri: qui contano come la zona principale.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-zone-data.mjs

**File:** `zone.json` (tutto, comprese le richieste esatte) e 2 tabelle:

#### `zone-regioni.csv` — Comuni e abitanti per zona sismica, per Regione e Provincia autonoma (maggio 2025)

| Colonna | Significato |
| --- | --- |
| `regione` | Regione o Provincia autonoma che classifica i comuni |
| `attoTipo` | tipo dell’atto di classificazione in vigore |
| `attoNumero` | numero dell’atto |
| `attoData` | data dell’atto |
| `comuni` | comuni |
| `comuniZona1` | comuni in zona 1 (zona principale) |
| `comuniZona2` | comuni in zona 2 |
| `comuniZona3` | comuni in zona 3 |
| `comuniZona4` | comuni in zona 4 |
| `abitantiZona1` | abitanti al 1° gennaio 2025 dei comuni in zona 1 |
| `abitantiZona2` | abitanti dei comuni in zona 2 |
| `abitantiZona3` | abitanti dei comuni in zona 3 |
| `abitantiZona4` | abitanti dei comuni in zona 4 |
| `abitantiComuniDivisi` | abitanti dei comuni divisi tra zone con numeri diversi (già contati nella zona principale) |
| `trovati2003` | comuni ritrovati per nome nell’elenco del 2003 |
| `uguali2003` | comuni che hanno ancora la zona del 2003 |
| `nonTrovati2003` | comuni non ritrovati nell’elenco del 2003 (nuovi, fusi o con nome cambiato) |

#### `zone-storia.csv` — Dalle categorie dei decreti fino al 1984 alle zone del 2003 (OPCM 3274, Allegato A)

Comuni con i confini e i codici del 2001. I 10 comuni nuovi senza categoria del 1984 non sono nelle righe.

| Colonna | Significato |
| --- | --- |
| `categoria` | categoria sismica: I, II, III, oppure N.C. (non classificato) |
| `comuni1984` | comuni in questa categoria con i decreti fino al 1984 |
| `comuniProposta1998` | comuni in questa categoria nella proposta del gruppo di lavoro del 1998 |
| `aZona1` | comuni di questa categoria del 1984 messi in zona 1 nel 2003 |
| `aZona2` | messi in zona 2 |
| `aZona3` | messi in zona 3 |
| `aZona4` | messi in zona 4 |

### Edifici residenziali per epoca e classificazione sismica del comune

Codice: `antisismica` · Articolo: https://quakeitalia.it/capire/casa-antisismica

Quanti edifici residenziali italiani sono stati costruiti in ogni epoca (censimento 2011), per materiale e secondo la classificazione sismica che il loro comune aveva fino al 1984 e nel 2003; e i periodi di ritorno delle norme tecniche del 2018.

**Fonti dei dati grezzi (da citare):**

- ISTAT — 15° Censimento generale della popolazione e delle abitazioni 2011, Edifici residenziali per epoca di costruzione e materiale (DICA\_EDIFICIRES) — https://esploradati.istat.it/databrowser/DWL/censtatv5db/Popolazione/DICA_EDIFICIRES-data.zip (licenza: CC BY 4.0)
- OPCM 3274 del 20 marzo 2003, Allegato A, «Classificazione sismica dei comuni italiani» (GU n. 105 dell’8 maggio 2003), copia in formato .xls pubblicata dall’INGV — https://zonesismiche.mi.ingv.it/pcm3274.html (licenza: atto normativo pubblico)
- DM 17 gennaio 2018, Norme Tecniche per le Costruzioni (NTC 2018), GU n. 42 del 20 febbraio 2018, S.O. n. 8 (formula \[3.2.0\] e tabelle 2.4.I, 2.4.II e 3.2.I) — https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf (licenza: atto normativo pubblico)

**Dati scaricati:** 21 novembre 2026.

**Cosa abbiamo fatto noi:**

- L’unione dei due elenchi comune per comune: prima sul codice e il nome, poi solo sul nome, perché tra il 2001 e il 2011 molti comuni hanno cambiato provincia e codice. I comuni che non si ritrovano sono contati ed elencati nel file JSON.
- Somme e quote degli edifici per epoca, per gruppi di comuni secondo la categoria fino al 1984 e la zona del 2003.
- I periodi di ritorno dell’azione sismica con la formula delle NTC 2018: TR = −VR / ln(1 − PVR).

**Limiti da conoscere:**

- L’epoca di costruzione dice quali regole valevano allora nel comune, non com’è fatto davvero un edificio (né se è stato rinforzato dopo). Per una casa precisa serve la verifica di un tecnico abilitato.
- Il censimento conta gli edifici, non le abitazioni né le persone.
- Nel file JSON, la parte «pubblicati» contiene numeri copiati da norme e studi, con la fonte accanto: non sono calcoli nostri.

**Script:** https://github.com/Pitusd-V2/quake-italia/blob/main/scripts/build-antisismica-data.mjs

**File:** `antisismica.json` (tutto, comprese le richieste esatte) e 3 tabelle:

#### `antisismica-epoche.csv` — Edifici residenziali per epoca di costruzione e materiale, Italia (censimento 2011)

| Colonna | Significato |
| --- | --- |
| `epoca` | epoca di costruzione, come nel censimento («2006 e dopo» arriva al 9 ottobre 2011) |
| `muratura` | edifici in muratura portante |
| `cementoArmato` | edifici in calcestruzzo armato |
| `altro` | edifici di altro materiale |
| `tutti` | tutti gli edifici residenziali |

#### `antisismica-gruppi.csv` — Edifici residenziali per epoca, secondo la classificazione sismica del comune

Le prime righe raggruppano i comuni per categoria fino al 1984; le righe con la freccia per passaggio dalla categoria del 1984 alla zona del 2003 (per esempio «N.C.→3»). Le epoche sono quelle del censimento.

| Colonna | Significato |
| --- | --- |
| `gruppo` | gruppo di comuni (vedi la nota) |
| `comuni` | comuni del gruppo |
| `edifici` | edifici residenziali del gruppo |
| `e1918` | edifici costruiti nel 1918 e prima |
| `e1919_1945` | 1919–1945 |
| `e1946_1960` | 1946–1960 |
| `e1961_1970` | 1961–1970 |
| `e1971_1980` | 1971–1980 |
| `e1981_1990` | 1981–1990 |
| `e1991_2000` | 1991–2000 |
| `e2001_2005` | 2001–2005 |
| `e2006` | 2006 e dopo |

#### `antisismica-periodi-ritorno.csv` — Periodi di ritorno dell’azione sismica di progetto (NTC 2018, vita nominale 50 anni)

| Colonna | Significato |
| --- | --- |
| `classeUso` | classe d’uso dell’edificio (II = abitazioni ordinarie) |
| `coefficienteUso` | coefficiente d’uso CU |
| `vitaRiferimentoAnni` | vita di riferimento VR = 50 anni × CU |
| `SLO` | periodo di ritorno per lo stato limite di operatività (anni) |
| `SLD` | stato limite di danno (anni) |
| `SLV` | stato limite di salvaguardia della vita (anni) |
| `SLC` | stato limite di prevenzione del collasso (anni) |
