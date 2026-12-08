# Caricare i dati aperti su Zenodo

**Stato:** versione 1.1 pubblicata l’8 dicembre 2026 — <https://zenodo.org/records/24988013> (DOI
`10.5281/zenodo.24988013`), con la nuova raccolta «nomi-scosse» e l’opera correlata `https://quakeitalia.it/dati`
(«Is documented by»). Versione 1.0 del 28 novembre 2026: <https://zenodo.org/records/24632930> (`10.5281/zenodo.24632930`).
DOI di tutte le versioni (quello del sito, in `OPEN_DATA.doi`): `10.5281/zenodo.24632929`, porta sempre all’ultima.

Il pacchetto da caricare è la cartella `public/dati/`, **senza la sottocartella `copie/`** (quelle sono copie di dati
INGV: restano solo sul sito). Lo scrive `npm run dati` a partire da `src/data/openData.ts` e `src/data/learn/*.json`.

Un record pubblicato su Zenodo **non si può più cancellare**: prima si prova su sandbox.zenodo.org, che è uguale ma
finto (i DOI della prova non valgono).

## 1. La prova sulla sandbox

1. Apri <https://sandbox.zenodo.org> e crea un account (è separato da quello vero).
2. «New upload», poi compila la scheda come al punto 3 e carica i file come al punto 4.
3. Controlla l’anteprima: i CSV si vedono come tabelle? La descrizione si legge bene? Poi pubblica la prova.

## 2. Il record vero: prima il DOI, poi i file

1. Su <https://zenodo.org> (si può entrare con GitHub o con ORCID) fai «New upload».
2. Nella sezione «Digital Object Identifier» scegli «No» alla domanda se hai già un DOI e premi **«Get a DOI now!»**:
   Zenodo ti riserva il DOI prima della pubblicazione.
3. Apri l’anteprima («Preview»): nel riquadro «Versions» c’è la frase «Cite all versions? You can cite all versions by
   using the DOI …». **Quello è il DOI da usare nel sito**: vale per tutte le versioni e porta sempre all’ultima, così
   non va cambiato a ogni aggiornamento. Scrivilo (nella forma `https://doi.org/10.5281/zenodo.…`) in
   `src/data/openData.ts`, campo `OPEN_DATA.doi`.
4. Esegui `npm run dati`: il DOI entra nella citazione di `LEGGIMI.md` e della pagina `/dati`.
5. Torna su Zenodo e carica i file (punto 4 qui sotto), poi pubblica.
6. Aggiungi il DOI anche a `CITATION.cff`, in `references` (vedi il commento in cima al file).

## 3. La scheda

| Campo | Cosa scrivere |
| --- | --- |
| Resource type | Dataset |
| Title | Quake Italia — Analisi di dati sismici italiani |
| Publication date | il giorno della pubblicazione |
| Creators | «Add creator» → tipo **Organization** → `Quake Italia`, scritto così (non l’indirizzo del sito): è il nome che compare nella citazione. Nessun nome di persona |
| Description | il testo qui sotto |
| Licenses | Creative Commons Attribution 4.0 International |
| Keywords | terremoti, sismologia, Italia, INGV, catalogo sismico, zone sismiche, effetti di sito, intensità macrosismica |
| Version | il valore di `OPEN_DATA.versione` (oggi 1.0) |
| Languages | Italian |
| Related works | l’elenco qui sotto |
| Publisher | lascia «Zenodo» |
| File | dopo il caricamento, scegli `LEGGIMI.md` come «Default preview»: è il file che Zenodo mostra per primo |
| Tutto il resto | vuoto: Funding, Alternative titles (facoltativo: il titolo in inglese), References, Software, Publication information, Conference, Domain specific fields |

### Description (descrizione)

Da incollare così com’è (i titoli sono quelli di `src/data/openData.ts`: se cambiano lì, aggiornali qui).

> Elaborazioni di dati sismici pubblici italiani, preparate per gli articoli di Quake Italia (https://quakeitalia.it).
> Non sono dati nuovi: per i dati grezzi vanno citate le fonti originali (INGV, Dipartimento della Protezione Civile,
> ISTAT, database ESM, «Hai Sentito Il Terremoto», Open-Meteo/ERA5), elencate per ogni raccolta nel file LEGGIMI.md e
> tra le opere correlate.
>
> Otto raccolte, ognuna con tabelle CSV, il file JSON completo e lo script che la ricostruisce:
> - Terremoti per anno in Italia, 1960–2025
> - Terremoti, stagioni, ore del giorno e tempo meteorologico, 1985–2024
> - Quanto il terreno amplifica lo scuotimento, dalle registrazioni italiane
> - Intensità dai questionari e intensità prevista dalla formula, 2007–2024
> - I nomi delle scosse e la correzione italiana della formula dell’intensità, 2007–2024
> - Prime stime e localizzazione finale dei terremoti, 2024–2025
> - Zone sismiche dei comuni, abitanti e storia della classificazione
> - Edifici residenziali per epoca e classificazione sismica del comune
>
> In English: eight small datasets derived from public Italian seismological data: yearly earthquake counts with and
> without aftershocks, seasonality and weather tests, site amplification factors, felt intensity versus a prediction
> equation, an Italian correction of that equation and the shaking levels used to name earthquakes, early versus final
> locations, seismic zones and population, building stock by era and seismic classification. Descriptions are in
> Italian (LEGGIMI.md). Please cite the original data sources listed for each dataset.
>
> Versione 1.1: nuova raccolta «I nomi delle scosse e la correzione italiana della formula dell’intensità»; nella
> raccolta «Intensità» cambia solo la descrizione della formula.

### Related works (opere correlate)

Una riga per ognuna: «Add related work», incolla l’identificativo, scegli la relazione e il tipo.

| Identificativo | Relazione | Tipo |
| --- | --- | --- |
| `10.13127/ISIDE` | Is derived from | Dataset |
| `10.13127/HORUS` | Is derived from | Dataset |
| `10.5281/zenodo.7970649` | Is derived from | Software |
| `10.13127/esm/flatfile.1.0` | Is derived from | Dataset |
| `10.13127/esm.2` | Is derived from | Dataset |
| `10.13127/HSIT/I.4` | Is derived from | Dataset |
| `10.13127/bsi` | Is derived from | Dataset |
| `10.13127/sh/mps04/ag` | Is derived from | Dataset |
| `https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/` | Is derived from | Dataset |
| `https://demo.istat.it/app/?i=POS&l=it` | Is derived from | Dataset |
| `https://esploradati.istat.it/databrowser/DWL/censtatv5db/Popolazione/DICA_EDIFICIRES-data.zip` | Is derived from | Dataset |
| `https://zonesismiche.mi.ingv.it/pcm3274.html` | Is derived from | Other |
| `10.1007/s10950-012-9278-7` | References | Publication / Journal article |
| `https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf` | References | Other |
| `https://github.com/Pitusd-V2/quake-italia` | Is supplemented by | Software |
| `https://quakeitalia.it/dati` | Is documented by | Other — solo quando il sito è online |

Sono le fonti di `src/data/openData.ts`: se ne aggiungi una lì, aggiungila anche qui.

## 4. I file

Seleziona tutti i file di `public/dati/` (il `LEGGIMI.md`, i `.csv` e i `.json`), **non** la cartella `copie/`, e
trascinali nella sezione «Files». Zenodo non tiene le cartelle: i nomi sono già pensati per stare tutti insieme.

## Quando i dati cambiano

Te lo dice la build: un test confronta i file di `public/dati` con quelli pubblicati su Zenodo (i codici md5 sono in
`src/data/zenodoPublished.json`) e si ferma se sono diversi ma la versione è ancora la stessa. Allora:

1. alza `OPEN_DATA.versione` in `src/data/openData.ts` (1.0 → 1.1) ed esegui `npm run dati`;
2. su Zenodo «New version» dallo stesso record, sostituisci i file (senza `copie/`) e pubblica;
3. esegui `npm run dati:pubblicato`: registra i file appena pubblicati, così il controllo riparte da lì. Il DOI «di tutte le
versioni» (concept DOI) resta lo stesso; ogni versione ne ha anche uno suo.
