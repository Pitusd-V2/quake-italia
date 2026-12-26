/**
 * I dati della pagina «Dati aperti» (/dati) e del pacchetto per Zenodo, in un file di soli dati.
 *
 *  - ANALYSES: le raccolte con un'elaborazione nostra vera (conteggi, repliche tolte, incroci, regressioni). Sono quelle
 *    che pubblichiamo con licenza CC BY 4.0 e, dopo il caricamento su Zenodo, con un DOI. Per ognuna: le fonti dei dati
 *    grezzi (da citare per prime), cosa abbiamo fatto noi, lo script che rifà i conti e le tabelle CSV con le colonne.
 *  - EXTRACTS: i dati che sono soprattutto un estratto delle fonti (o un calcolo da manuale). Li elenchiamo con la fonte
 *    originale in primo piano: non sono «nostri» e non hanno un DOI nostro.
 *
 * `npm run dati` (scripts/build-open-data.mjs) legge questo file e src/data/learn/*.json e scrive public/dati/:
 * CSV, copie JSON e LEGGIMI.md. Un test controlla che public/dati sia aggiornato e che le colonne qui descritte siano
 * proprio quelle dei CSV. Niente import: questo file lo legge anche Node, senza passare dal build.
 */

export interface DataSource {
  /** Come citarla: autori, anno, titolo, editore. */
  nome: string;
  /** Il DOI o la pagina ufficiale. */
  url: string;
  licenza: string;
}

export interface Column {
  nome: string;
  descrizione: string;
}

export interface Table {
  /** Nome del file in public/dati/. */
  file: string;
  titolo: string;
  /** Avvertenze per chi usa la tabella (facoltative). */
  nota?: string;
  colonne: Column[];
}

export interface Analysis {
  /** Uguale al nome del file src/data/learn/<id>.json. */
  id: string;
  titolo: string;
  /** L'articolo di «Capire» che usa questi dati. */
  articolo: string;
  /** Cosa contiene, in una o due frasi. */
  contenuto: string;
  /** Le fonti dei dati grezzi: vanno citate anche loro. */
  fonti: DataSource[];
  /** Cosa abbiamo fatto noi: non è scritto nelle fonti. */
  elaborazione: string[];
  /** I limiti da conoscere prima di usare i numeri. */
  limiti: string[];
  script: string;
  tabelle: Table[];
}

export interface Extract {
  id: string;
  titolo: string;
  articolo: string;
  fonte: DataSource;
  /** Il calcolo semplice fatto da noi, se c'è. */
  calcolo?: string;
  script: string;
  /** false: niente copia da scaricare (i numeri sono trascritti da studi: si va alle fonti dell'articolo). */
  copia: boolean;
}

/** Il pacchetto nel suo insieme: è la scheda che si compila su Zenodo (vedi docs/zenodo.md). */
export const OPEN_DATA = {
  titolo: 'Quake Italia — Analisi di dati sismici italiani',
  autore: 'Quake Italia',
  versione: '1.1',
  licenza: { nome: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/deed.it' },
  /**
   * Il DOI di Zenodo «di tutte le versioni» (concept DOI): porta sempre all'ultima versione, quindi non cambia quando ne
   * pubblichiamo una nuova. Con null la citazione usa l'indirizzo della pagina.
   */
  doi: 'https://doi.org/10.5281/zenodo.24632929' as string | null,
  repo: 'https://github.com/Pitusd-V2/quake-italia',
};

/* ---------- Fonti usate da più raccolte ---------- */

const INGV_FDSN: DataSource = {
  nome: 'ISIDe Working Group (2007). Italian Seismological Instrumental and Parametric Database (ISIDe). INGV — servizio web FDSN degli eventi',
  url: 'https://doi.org/10.13127/ISIDE',
  licenza: 'CC BY 4.0',
};
const OPCM_3274: DataSource = {
  nome: 'OPCM 3274 del 20 marzo 2003, Allegato A, «Classificazione sismica dei comuni italiani» (GU n. 105 dell’8 maggio 2003), copia in formato .xls pubblicata dall’INGV',
  url: 'https://zonesismiche.mi.ingv.it/pcm3274.html',
  licenza: 'atto normativo pubblico',
};
const GARDNER_KNOPOFF =
  'Repliche tolte con il metodo di Gardner e Knopoff (1974), con le finestre di spazio e tempo nella forma di van Stiphout e altri (2012).';

/* ---------- Le raccolte con un'elaborazione nostra ---------- */

export const ANALYSES: Analysis[] = [
  {
    id: 'aumentati',
    titolo: 'Terremoti per anno in Italia, 1960–2025',
    articolo: 'i-terremoti-sono-aumentati',
    contenuto:
      'Quanti terremoti ci sono stati ogni anno nel catalogo dell’INGV (1985–2025) e nel catalogo omogeneo HORUS (1960–2025), sopra varie soglie di magnitudo, con e senza repliche, separando i Campi Flegrei e le quattro grandi sequenze recenti.',
    fonti: [
      INGV_FDSN,
      {
        nome: 'Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV',
        url: 'https://doi.org/10.13127/HORUS',
        licenza: 'CC BY 4.0',
      },
    ],
    elaborazione: [
      'Conteggi per anno e per soglia di magnitudo; esplosioni, cave e altri eventi non sismici esclusi.',
      'Scosse dei Campi Flegrei (entro 8 km dal centro della caldera) e delle grandi sequenze di Umbria-Marche 1997, L’Aquila 2009, Emilia 2012 e Italia centrale 2016–2017 (entro 30 km e 365 giorni dalle scosse principali) contate a parte.',
      `${GARDNER_KNOPOFF} Per il catalogo INGV solo dal 16 aprile 2005, quando cambiano la rete e la magnitudo.`,
      'Per HORUS, solo la terraferma italiana: conteggi in magnitudo momento (Mw), con e senza repliche.',
    ],
    limiti: [
      'Non tutti gli anni sono completi a ogni soglia: la rete di oggi registra scosse molto più piccole di quella degli anni Ottanta. Le soglie di completezza di HORUS sono nella tabella 10 di Lolli e altri (2020); l’articolo le applica, i CSV no.',
      'Nel catalogo INGV la magnitudo preferita cambia tipo nel tempo (Md, poi ML e Mw): i conteggi prima e dopo il 2005 non sono direttamente confrontabili.',
    ],
    script: 'scripts/build-aumentati-data.mjs',
    tabelle: [
      {
        file: 'aumentati-ingv-per-anno.csv',
        titolo: 'Catalogo INGV, terremoti per anno (1985–2025), riquadro 35–48° N, 6–19° E',
        nota: 'Le colonne ind25, ind3 e ind4 sono vuote prima del 2005; nel 2005 contano solo dal 16 aprile.',
        colonne: [
          { nome: 'anno', descrizione: 'anno (UTC) dell’ora origine' },
          { nome: 'totale', descrizione: 'terremoti dell’anno, di qualunque magnitudo' },
          { nome: 'm15', descrizione: 'terremoti di magnitudo 1,5 o più (magnitudo preferita del catalogo, di qualunque tipo)' },
          { nome: 'm2', descrizione: 'magnitudo 2 o più' },
          { nome: 'm25', descrizione: 'magnitudo 2,5 o più' },
          { nome: 'm3', descrizione: 'magnitudo 3 o più' },
          { nome: 'm4', descrizione: 'magnitudo 4 o più' },
          { nome: 'm5', descrizione: 'magnitudo 5 o più' },
          { nome: 'md', descrizione: 'terremoti con magnitudo preferita di durata (Md)' },
          { nome: 'ml', descrizione: 'terremoti con magnitudo preferita locale (ML)' },
          { nome: 'mw', descrizione: 'terremoti con magnitudo preferita momento (Mw e varianti)' },
          { nome: 'altre', descrizione: 'terremoti con altri tipi di magnitudo o senza tipo' },
          { nome: 'senzaMag', descrizione: 'terremoti senza magnitudo' },
          { nome: 'nonTerremoti', descrizione: 'eventi esclusi perché il catalogo li segna come non terremoti (esplosioni, cave…)' },
          { nome: 'cf', descrizione: 'terremoti entro 8 km dal centro della caldera dei Campi Flegrei (40,827° N, 14,139° E)' },
          { nome: 'cf25', descrizione: 'gli stessi, di magnitudo 2,5 o più' },
          { nome: 'seq', descrizione: 'terremoti delle quattro grandi sequenze (Campi Flegrei esclusi)' },
          { nome: 'seq25', descrizione: 'gli stessi, di magnitudo 2,5 o più' },
          { nome: 'seq4', descrizione: 'gli stessi, di magnitudo 4 o più' },
          { nome: 'resto', descrizione: 'tutti gli altri terremoti (né Campi Flegrei né grandi sequenze)' },
          { nome: 'resto25', descrizione: 'gli stessi, di magnitudo 2,5 o più' },
          { nome: 'resto4', descrizione: 'gli stessi, di magnitudo 4 o più' },
          { nome: 'ind25', descrizione: 'terremoti «indipendenti» (repliche tolte) di magnitudo 2,5 o più' },
          { nome: 'ind3', descrizione: 'indipendenti di magnitudo 3 o più' },
          { nome: 'ind4', descrizione: 'indipendenti di magnitudo 4 o più' },
          { nome: 'magMax', descrizione: 'la magnitudo più alta dell’anno' },
        ],
      },
      {
        file: 'aumentati-horus-per-anno.csv',
        titolo: 'Catalogo omogeneo HORUS (Mw), terraferma italiana, terremoti per anno (1960–2025)',
        nota: 'Le repliche sono state cercate tra tutti gli eventi di Mw 2,5 o più, anche in mare, perché anche lì cadono repliche; poi si contano solo quelli in terraferma.',
        colonne: [
          { nome: 'anno', descrizione: 'anno (UTC) dell’ora origine' },
          { nome: 'w25', descrizione: 'terremoti in terraferma di Mw 2,5 o più, repliche comprese' },
          { nome: 'w3', descrizione: 'Mw 3 o più' },
          { nome: 'w35', descrizione: 'Mw 3,5 o più' },
          { nome: 'w4', descrizione: 'Mw 4 o più' },
          { nome: 'w45', descrizione: 'Mw 4,5 o più' },
          { nome: 'w5', descrizione: 'Mw 5 o più' },
          { nome: 'ind25', descrizione: 'terremoti in terraferma di Mw 2,5 o più, senza repliche' },
          { nome: 'ind3', descrizione: 'senza repliche, Mw 3 o più' },
          { nome: 'ind35', descrizione: 'senza repliche, Mw 3,5 o più' },
          { nome: 'ind4', descrizione: 'senza repliche, Mw 4 o più' },
          { nome: 'ind45', descrizione: 'senza repliche, Mw 4,5 o più' },
          { nome: 'ind5', descrizione: 'senza repliche, Mw 5 o più' },
          { nome: 'cf25', descrizione: 'terremoti di Mw 2,5 o più entro 8 km dal centro della caldera dei Campi Flegrei' },
          { nome: 'cf3', descrizione: 'gli stessi, Mw 3 o più' },
          { nome: 'cf4', descrizione: 'gli stessi, Mw 4 o più' },
          { nome: 'tutteIta', descrizione: 'tutti i terremoti in terraferma, di qualunque magnitudo' },
        ],
      },
    ],
  },
  {
    id: 'tempo-terremoto',
    titolo: 'Terremoti, stagioni, ore del giorno e tempo meteorologico, 1985–2024',
    articolo: 'tempo-da-terremoto',
    contenuto:
      'Se i terremoti italiani preferiscono certi mesi, certe ore o un certo tempo: i conteggi per mese e per ora con il test statistico, e il confronto tra il tempo delle 24 ore prima di 171 terremoti e quello dei giorni vicini.',
    fonti: [
      INGV_FDSN,
      {
        nome: 'Zippenfenig, P. (2024). Open-Meteo.com Weather API, archivio storico (rianalisi ERA5 del Copernicus Climate Change Service). Zenodo',
        url: 'https://doi.org/10.5281/zenodo.7970649',
        licenza: 'CC BY 4.0 (Open-Meteo); ERA5: CC BY 4.0, Copernicus Climate Change Service',
      },
    ],
    elaborazione: [
      `${GARDNER_KNOPOFF} Le finestre sono uguali prima e dopo la scossa più forte.`,
      'Conteggi per mese e per ora (ora italiana) e test del chi quadro con la probabilità calcolata «a rotazione»: 5000 calendari rimescolati che tengono interi i grappoli di scosse.',
      'Per i terremoti indipendenti di magnitudo 4 o più (entro 40 km di profondità): temperatura massima, vento medio e pioggia delle 24 ore prima della scossa, confrontati con le stesse 24 ore dei 15 giorni prima e dei 15 giorni dopo, nello stesso punto.',
    ],
    limiti: [
      'I dati meteo sono una rianalisi (una ricostruzione del tempo passato), non le misure di una stazione vicina all’epicentro.',
      'Nelle ore del giorno conta anche il rumore: di notte la rete «sente» meglio le scosse piccole. Per questo i conteggi per ora usano i terremoti di magnitudo 2,5 o più, e a parte ci sono tutte le scosse per fascia di magnitudo.',
    ],
    script: 'scripts/build-weather-myth-data.mjs',
    tabelle: [
      {
        file: 'tempo-terremoto-mesi.csv',
        titolo: 'Terremoti indipendenti di magnitudo 2,5 o più per mese, 2005–2024',
        colonne: [
          { nome: 'mese', descrizione: 'mese (1 = gennaio), in ora italiana' },
          { nome: 'scosse', descrizione: 'terremoti indipendenti (repliche tolte) di magnitudo 2,5 o più' },
          { nome: 'attese', descrizione: 'quante se ne aspetterebbero se le scosse non preferissero nessun mese (in proporzione ai giorni del mese)' },
        ],
      },
      {
        file: 'tempo-terremoto-ore.csv',
        titolo: 'Terremoti per ora del giorno (ora italiana)',
        colonne: [
          { nome: 'ora', descrizione: 'ora del giorno, da 0 a 23, in ora italiana' },
          { nome: 'indipendenti25', descrizione: 'terremoti indipendenti di magnitudo 2,5 o più, 2005–2024' },
          { nome: 'tutteMeno1', descrizione: 'tutte le scosse 2015–2024 (repliche comprese) di magnitudo inferiore a 1' },
          { nome: 'tutte1a2', descrizione: 'tutte le scosse 2015–2024, magnitudo da 1 a meno di 2' },
          { nome: 'tutte2a3', descrizione: 'tutte le scosse 2015–2024, magnitudo da 2 a meno di 3' },
          { nome: 'tutte3piu', descrizione: 'tutte le scosse 2015–2024, magnitudo 3 o più' },
        ],
      },
      {
        file: 'tempo-terremoto-meteo.csv',
        titolo: 'Il tempo delle 24 ore prima di 171 terremoti indipendenti di magnitudo 4 o più, rispetto ai 30 giorni vicini',
        nota: 'Per ogni terremoto, la «posizione» delle 24 ore prima della scossa tra i 31 giorni: 0 = le più fredde (o le meno ventose), 1 = le più calde (o le più ventose). Se il tempo non c’entra, la media è vicina a 0,5 e i cinque quinti sono simili.',
        colonne: [
          { nome: 'grandezza', descrizione: 'caldo (temperatura massima a 2 m) o vento (velocità media a 10 m)' },
          { nome: 'terremoti', descrizione: 'terremoti con dati meteo completi' },
          { nome: 'media', descrizione: 'posizione media, da 0 a 1' },
          { nome: 'incertezza95', descrizione: 'mezza ampiezza dell’intervallo al 95% della media, se le posizioni fossero a caso' },
          { nome: 'quinto1', descrizione: 'terremoti con posizione da 0 a 0,2' },
          { nome: 'quinto2', descrizione: 'da 0,2 a 0,4' },
          { nome: 'quinto3', descrizione: 'da 0,4 a 0,6' },
          { nome: 'quinto4', descrizione: 'da 0,6 a 0,8' },
          { nome: 'quinto5', descrizione: 'da 0,8 a 1' },
        ],
      },
      {
        file: 'tempo-terremoto-grandi.csv',
        titolo: 'Il tempo prima dei terremoti di magnitudo 5,8 o più (catalogo così com’è, repliche comprese)',
        colonne: [
          { nome: 'data', descrizione: 'data, in ora italiana' },
          { nome: 'ora', descrizione: 'ora e minuti, in ora italiana' },
          { nome: 'luogo', descrizione: 'località come la scrive il catalogo INGV' },
          { nome: 'mag', descrizione: 'magnitudo preferita del catalogo' },
          { nome: 'tipoMag', descrizione: 'tipo di magnitudo' },
          { nome: 'tmax24h', descrizione: 'temperatura massima a 2 m nelle 24 ore prima (°C)' },
          { nome: 'ventoMedio24h', descrizione: 'velocità media del vento a 10 m nelle 24 ore prima (km/h)' },
          { nome: 'pioggia24h', descrizione: 'pioggia nelle 24 ore prima (mm)' },
          { nome: 'caldo', descrizione: 'posizione della temperatura tra i 31 giorni (0–1)' },
          { nome: 'vento', descrizione: 'posizione del vento tra i 31 giorni (0–1)' },
        ],
      },
    ],
  },
  {
    id: 'sito',
    titolo: 'Quanto il terreno amplifica lo scuotimento, dalle registrazioni italiane',
    articolo: 'effetti-di-sito',
    contenuto:
      'Di quante volte, in media, lo scuotimento è più forte sui terreni soffici che sulla roccia, a parità di terremoto e di distanza: 2895 registrazioni di 40 terremoti italiani dal 2008, divise per categoria di sottosuolo (da A, roccia, a E).',
    fonti: [
      {
        nome: 'Lanzano, G., Luzi, L., Russo, E., Felicetta, C., D’Amico, M. C., Sgobba, S. & Pacor, F. (2018). Engineering Strong Motion Database (ESM) flatfile. INGV (scaricato dal servizio web di ESM)',
        url: 'https://doi.org/10.13127/esm/flatfile.1.0',
        licenza: 'CC BY 4.0',
      },
      {
        nome: 'Luzi, L., Lanzano, G., Felicetta, C., D’Amico, M. C., Russo, E., Sgobba, S., Pacor, F. & ORFEUS Working Group 5 (2020). Engineering Strong Motion Database (ESM), version 2.0. INGV',
        url: 'https://doi.org/10.13127/esm.2',
        licenza: 'CC BY 4.0',
      },
    ],
    elaborazione: [
      'Scelta delle registrazioni: terremoti superficiali (fino a 30 km) in Italia di magnitudo 4,5 o più dal 2008, stazioni entro 150 km, categoria di sottosuolo nota, sensori non dentro edifici, una registrazione per stazione e terremoto.',
      'Una regressione toglie l’effetto del terremoto (un termine per ognuno) e della distanza, e stima un termine per ogni categoria rispetto alla roccia: ln Y = a_terremoto + b·ln√(R² + h²) + c·R + s_categoria, con R distanza Joyner-Boore, h = 6 km e s_A = 0.',
      'Incertezza con il bootstrap per stazioni (500 ricampionamenti delle stazioni), intervallo al 90%; prove di robustezza su sottoinsiemi dei dati.',
    ],
    limiti: [
      'È un fattore medio per categoria: dentro la stessa categoria le stazioni sono molto diverse (vedi la tabella della dispersione). Non dice quanto amplifica il terreno sotto una casa precisa: per quello serve la microzonazione sismica.',
      'Le categorie D ed E hanno poche stazioni: i loro fattori sono incerti.',
    ],
    script: 'scripts/build-sito-data.mjs',
    tabelle: [
      {
        file: 'sito-fattori.csv',
        titolo: 'Fattore di amplificazione medio per categoria di sottosuolo, rispetto alla roccia (categoria A)',
        colonne: [
          { nome: 'grandezza', descrizione: 'pga (accelerazione di picco) o sa1 (accelerazione spettrale a 1 secondo), componente orizzontale RotD50' },
          { nome: 'categoria', descrizione: 'categoria di sottosuolo dell’Eurocodice 8 e delle NTC, da A (roccia) a E' },
          { nome: 'fattore', descrizione: 'quante volte lo scuotimento medio è più forte che su roccia (A = 1)' },
          { nome: 'min90', descrizione: 'estremo inferiore dell’intervallo al 90% (bootstrap per stazioni)' },
          { nome: 'max90', descrizione: 'estremo superiore dell’intervallo al 90%' },
          { nome: 'registrazioni', descrizione: 'registrazioni usate della categoria' },
          { nome: 'stazioni', descrizione: 'stazioni della categoria' },
        ],
      },
      {
        file: 'sito-dispersione.csv',
        titolo: 'Quanto sono diverse le stazioni della stessa categoria (PGA)',
        nota: 'Per ogni stazione con almeno 3 registrazioni: il fattore medio rispetto alla previsione «su roccia» del modello. Poi, per categoria, i percentili di questi fattori.',
        colonne: [
          { nome: 'categoria', descrizione: 'categoria di sottosuolo, da A a E' },
          { nome: 'stazioni', descrizione: 'stazioni con almeno 3 registrazioni' },
          { nome: 'p10', descrizione: '10° percentile del fattore di stazione' },
          { nome: 'p50', descrizione: 'mediana' },
          { nome: 'p90', descrizione: '90° percentile' },
        ],
      },
      {
        file: 'sito-robustezza.csv',
        titolo: 'Prove di robustezza: i fattori calcolati su sottoinsiemi dei dati',
        colonne: [
          { nome: 'prova', descrizione: 'nome breve della prova' },
          { nome: 'descrizione', descrizione: 'quali registrazioni tiene' },
          { nome: 'registrazioni', descrizione: 'registrazioni usate' },
          { nome: 'terremoti', descrizione: 'terremoti usati' },
          { nome: 'stazioniA', descrizione: 'stazioni su roccia (categoria A), il riferimento' },
          { nome: 'pgaB', descrizione: 'fattore per la PGA, categoria B' },
          { nome: 'pgaC', descrizione: 'fattore per la PGA, categoria C' },
          { nome: 'pgaD', descrizione: 'fattore per la PGA, categoria D' },
          { nome: 'pgaE', descrizione: 'fattore per la PGA, categoria E' },
          { nome: 'sa1B', descrizione: 'fattore per l’accelerazione spettrale a 1 s, categoria B' },
          { nome: 'sa1C', descrizione: 'fattore per l’accelerazione spettrale a 1 s, categoria C' },
          { nome: 'sa1D', descrizione: 'fattore per l’accelerazione spettrale a 1 s, categoria D' },
          { nome: 'sa1E', descrizione: 'fattore per l’accelerazione spettrale a 1 s, categoria E' },
        ],
      },
      {
        file: 'sito-24-agosto-2016.csv',
        titolo: 'Una scossa da vicino: accelerazioni di picco del 24 agosto 2016 (Mw 6,0, Amatrice) per distanza',
        colonne: [
          { nome: 'distanzaKm', descrizione: 'distanza Joyner-Boore dalla faglia (km)' },
          { nome: 'pgaCmS2', descrizione: 'accelerazione di picco orizzontale RotD50 (cm/s²)' },
          { nome: 'categoria', descrizione: 'categoria di sottosuolo della stazione' },
        ],
      },
    ],
  },
  {
    id: 'intensita',
    titolo: 'Intensità dai questionari e intensità prevista dalla formula, 2007–2024',
    articolo: 'magnitudo-e-intensita',
    contenuto:
      'Quanto si è sentito un terremoto secondo i questionari dei cittadini («Hai Sentito Il Terremoto», INGV), confrontato con la formula internazionale da cui parte la stima del sito per «Si è sentita qui?»: per classe di magnitudo e, comune per comune, per quattro scosse. La correzione che il sito aggiunge è nella raccolta «nomi-scosse».',
    fonti: [
      {
        nome: 'Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV',
        url: 'https://doi.org/10.13127/HSIT/I.4',
        licenza: 'CC BY 4.0',
      },
      INGV_FDSN,
      {
        nome: 'Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3) (la formula)',
        url: 'https://doi.org/10.1007/s10950-012-9278-7',
        licenza: 'articolo scientifico: usiamo solo la formula',
      },
    ],
    elaborazione: [
      'La distanza di ogni comune (municipio, coordinate ISTAT) dall’epicentro e dall’ipocentro.',
      'L’intensità prevista dalla formula di Allen, Wald e Worden (2012), versione con la distanza ipocentrale, e lo scarto tra intensità dei questionari e formula.',
      'Statistiche dello scarto per classe di magnitudo, per le scosse nella crosta (fino a 40 km) e i comuni entro 300 km; mediane per fasce di distanza per quattro scosse.',
    ],
    limiti: [
      'Nel database l’intensità 1 vuol dire «non sentito». I confronti li tengono: togliendoli, la formula sembrerebbe stimare troppo poco (lo mostra la selezione «soloSentiti», che è l’errore da non fare).',
      'Con pochi questionari l’intensità di un comune è incerta: usiamo solo i comuni con almeno 3 questionari (10 nella selezione «q10»).',
    ],
    script: 'scripts/build-intensita-data.mjs',
    tabelle: [
      {
        file: 'intensita-confronto.csv',
        titolo: 'Intensità dei questionari meno intensità della formula, per classe di magnitudo',
        nota: 'Ogni riga del calcolo è una coppia comune–terremoto. Scarti in gradi della scala MCS: positivo vuol dire che la scossa si è sentita più di quanto dica la formula.',
        colonne: [
          { nome: 'selezione', descrizione: 'tutti (comuni con almeno 3 questionari), q10 (almeno 10), soloSentiti (almeno 3 e intensità 2 o più)' },
          { nome: 'magDa', descrizione: 'magnitudo da (compresa)' },
          { nome: 'magA', descrizione: 'magnitudo fino a (esclusa)' },
          { nome: 'terremoti', descrizione: 'terremoti nella classe' },
          { nome: 'coppie', descrizione: 'coppie comune–terremoto' },
          { nome: 'scartoMediano', descrizione: 'mediana dello scarto (gradi MCS)' },
          { nome: 'scartoMedio', descrizione: 'media dello scarto' },
          { nome: 'deviazioneStandard', descrizione: 'deviazione standard dello scarto' },
          { nome: 'entroUnGrado', descrizione: 'percentuale di coppie con scarto di un grado al massimo' },
          { nome: 'nonSentitoEntrambi', descrizione: 'percentuale in cui il comune dice «non sentito» e anche la formula dà meno di 1,5' },
          { nome: 'nonSentito', descrizione: 'percentuale di coppie con intensità 1 («non sentito»)' },
          { nome: 'distanzaMedianaKm', descrizione: 'distanza ipocentrale mediana (km)' },
        ],
      },
      {
        file: 'intensita-quattro-scosse.csv',
        titolo: 'Intensità per comune di quattro scosse (comuni con almeno 3 questionari)',
        colonne: [
          { nome: 'scossa', descrizione: 'ischia (21/8/2017), emilia (20/5/2012), norcia (30/10/2016), policastro (31/10/2022)' },
          { nome: 'distanzaKm', descrizione: 'distanza del comune dall’epicentro (km)' },
          { nome: 'intensita', descrizione: 'intensità MCS dai questionari (1 = non sentito)' },
          { nome: 'aSud', descrizione: '1 se il comune è più a sud dell’epicentro, 0 altrimenti' },
        ],
      },
      {
        file: 'intensita-mediane.csv',
        titolo: 'Intensità mediana per fascia di distanza, per le stesse quattro scosse',
        colonne: [
          { nome: 'scossa', descrizione: 'come nella tabella precedente' },
          { nome: 'daKm', descrizione: 'distanza dall’epicentro da (km, compresa)' },
          { nome: 'aKm', descrizione: 'fino a (km, esclusa)' },
          { nome: 'comuni', descrizione: 'comuni nella fascia' },
          { nome: 'intensitaMediana', descrizione: 'intensità MCS mediana' },
          { nome: 'sentito', descrizione: 'percentuale di comuni dove la scossa si è sentita (intensità 2 o più)' },
        ],
      },
    ],
  },
  {
    id: 'nomi-scosse',
    titolo: 'I nomi delle scosse e la correzione italiana della formula dell’intensità, 2007–2024',
    articolo: 'magnitudo-e-intensita',
    contenuto:
      'Come il sito dà il nome a una scossa (Leggera, Moderata, Abbastanza forte…) e stima quanto si è sentita a casa tua: la formula di Allen, Wald e Worden (2012) corretta con i questionari «Hai Sentito Il Terremoto» dell’INGV, tarata sulle scosse fino al 2018 e verificata su quelle dal 2019.',
    fonti: [
      {
        nome: 'Tosi, P., De Rubeis, V., Sbarra, P. & Sorrentino, D. (2026). Hai Sentito Il Terremoto (HSIT) – Macroseismic intensity database 2007-2024, version 4. INGV',
        url: 'https://doi.org/10.13127/HSIT/I.4',
        licenza: 'CC BY 4.0',
      },
      INGV_FDSN,
      {
        nome: 'Allen, T. I., Wald, D. J. & Worden, C. B. (2012). Intensity attenuation for active crustal regions. Journal of Seismology, 16(3) (la formula)',
        url: 'https://doi.org/10.1007/s10950-012-9278-7',
        licenza: 'articolo scientifico: usiamo solo la formula',
      },
    ],
    elaborazione: [
      'La correzione: per ogni coppia comune–terremoto (comuni con almeno 3 questionari entro 150 km; scosse fino a 40 km di profondità, magnitudo da 2 a 6,5; solo 2007–2018) lo scarto tra intensità dei questionari e formula, stimato con i minimi quadrati come k0 + k1·M + k2·ln r + vulcano·(k3 + k4·ln r), con r la distanza dall’ipocentro in km. Risultato: k = 0,0932; −0,2273; 0,2759; −0,3642; −0,1062. «Vulcano» vale 1 per le scosse fino a 6 km di profondità ai Campi Flegrei, a Ischia, al Vesuvio e all’Etna.',
      'La correzione vale piena fino a 20 km dall’epicentro e si spegne a 50 km; da magnitudo 4,5 a 5 può abbassare la stima sempre meno, da 5 non la abbassa più. Per dire «possibili danni» a casa tua il sito usa la più alta tra formula corretta e formula da sola.',
      'Il nome di una scossa è il grado atteso a 3 km dall’epicentro: sotto II Microscossa, II–III Leggera, IV Moderata, V Abbastanza forte, VI Forte, VII e oltre Molto forte. Il nome non scende sotto Moderata da magnitudo 4, sotto Forte da 4,5 e sotto Molto forte da 5 (mezzo punto prima per le scosse fino a 5 km di profondità). Oltre 70 km di profondità: un grado in più, la mediana della differenza tra il grado più alto segnalato e la stima (34 scosse).',
      'La verifica, sulle scosse dal 2019 mai usate per tarare: per la correzione, la classe d’intensità di ogni coppia comune–terremoto; per i nomi, le scosse in terra del catalogo INGV (almeno 3 comuni entro 10 km) contro il grado più alto segnalato entro 10 km.',
    ],
    limiti: [
      'Lontano dall’epicentro rispondono soprattutto le persone che la scossa l’hanno sentita: per questo la correzione si spegne a 50 km (piena, tra 150 e 400 km avrebbe dato stime troppo alte nel 22% dei comuni invece del 12% sulle scosse fino al 2018, nel 12% invece del 5% su quelle dal 2019).',
      'Per i nomi, una scossa senza comuni vicini con almeno 3 questionari conta come «quasi nessuno l’ha sentita». Nelle sequenze lunghe le persone smettono di compilare il questionario: nel 2016–2017, 866 scosse di magnitudo 3–3,9 su 872 non hanno risposte vicine. Il gruppo più affidabile è quello «con risposte vicine».',
      'Le scosse di magnitudo 4 o più sono poche (27 in terra dal 2019) e i questionari misurano bene come si sente una scossa, meno bene i danni: per i danni valgono le soglie scelte dai casi veri, non questa prova.',
      'È una stima per il centro del comune: ai piani alti, su terreni morbidi o in case vecchie una scossa si sente di più.',
    ],
    script: 'scripts/build-correzione-intensita.mjs',
    tabelle: [
      {
        file: 'nomi-scosse-correzione.csv',
        titolo: 'La correzione alla prova: classi d’intensità giuste, troppo alte e troppo basse',
        nota: 'Ogni riga del calcolo è una coppia comune–terremoto (comuni con almeno 3 questionari, entro 400 km). Classi: II o meno, III, IV, V, VI o più. Percentuali.',
        colonne: [
          { nome: 'periodo', descrizione: '2007–2018 (taratura) o 2019–2024 (verifica)' },
          { nome: 'gruppo', descrizione: 'tutti, per distanza dall’epicentro, vulcani, magnitudo 4,5 o più' },
          { nome: 'coppie', descrizione: 'coppie comune–terremoto nel gruppo' },
          { nome: 'formulaGiusto', descrizione: 'formula di Allen, Wald e Worden da sola: classe giusta (%)' },
          { nome: 'formulaAlto', descrizione: 'formula da sola: classe troppo alta (%)' },
          { nome: 'formulaBasso', descrizione: 'formula da sola: classe troppo bassa (%)' },
          { nome: 'sitoGiusto', descrizione: 'formula del sito (con la correzione che si spegne tra 20 e 50 km): classe giusta (%)' },
          { nome: 'sitoAlto', descrizione: 'formula del sito: classe troppo alta (%)' },
          { nome: 'sitoBasso', descrizione: 'formula del sito: classe troppo bassa (%)' },
          { nome: 'pienaGiusto', descrizione: 'correzione piena, che non si spegne con la distanza: classe giusta (%)' },
          { nome: 'pienaAlto', descrizione: 'correzione piena: classe troppo alta (%)' },
          { nome: 'pienaBasso', descrizione: 'correzione piena: classe troppo bassa (%)' },
        ],
      },
      {
        file: 'nomi-scosse-nomi.csv',
        titolo: 'I nomi alla prova: prima (solo magnitudo) e ora',
        nota: 'Scosse del catalogo INGV in terra, fino a 40 km di profondità, magnitudo 2 o più. Il nome è giusto se corrisponde al grado più alto segnalato nei comuni entro 10 km dall’epicentro (con almeno 3 questionari). Percentuali.',
        colonne: [
          { nome: 'periodo', descrizione: '2013–2018 o 2019–2024' },
          { nome: 'gruppo', descrizione: 'tutte, per magnitudo, vulcani, con risposte vicine, senza la sequenza del Centro Italia 2016–2017' },
          { nome: 'scosse', descrizione: 'scosse nel gruppo' },
          { nome: 'primaGiusto', descrizione: 'nomi usati fino a dicembre 2026 (solo magnitudo): giusto (%)' },
          { nome: 'primaAlto', descrizione: 'nomi di prima: troppo alto (%)' },
          { nome: 'primaBasso', descrizione: 'nomi di prima: troppo basso (%)' },
          { nome: 'oraGiusto', descrizione: 'nomi di ora: giusto (%)' },
          { nome: 'oraAlto', descrizione: 'nomi di ora: troppo alto (%)' },
          { nome: 'oraBasso', descrizione: 'nomi di ora: troppo basso (%)' },
        ],
      },
      {
        file: 'nomi-scosse-profonde.csv',
        titolo: 'Scosse profonde (oltre 70 km, magnitudo 3,5 o più): grado più alto segnalato e stima a 3 km dall’epicentro',
        colonne: [
          { nome: 'data', descrizione: 'data della scossa (UTC)' },
          { nome: 'magnitudo', descrizione: 'magnitudo (quella preferita dall’INGV)' },
          { nome: 'profonditaKm', descrizione: 'profondità (km)' },
          { nome: 'gradoMassimo', descrizione: 'grado MCS più alto tra i comuni con almeno 3 questionari' },
          { nome: 'stima3km', descrizione: 'grado stimato dalla formula del sito a 3 km dall’epicentro' },
        ],
      },
    ],
  },
  {
    id: 'localizzazione',
    titolo: 'Prime stime e localizzazione finale dei terremoti, 2024–2025',
    articolo: 'come-si-trova-un-terremoto',
    contenuto:
      'Di quanto si spostano le prime localizzazioni automatiche e quella della sala di sorveglianza rispetto a quella finale del Bollettino Sismico Italiano, per tutte le scosse di magnitudo 3 o più del 2024 e del 2025; e una scossa raccontata da vicino (Pietrapaola, 1° agosto 2024).',
    fonti: [
      INGV_FDSN,
      {
        nome: 'BSI Working Group (2015). Bollettino Sismico Italiano (BSI). INGV',
        url: 'https://doi.org/10.13127/bsi',
        licenza: 'CC BY 4.0',
      },
    ],
    elaborazione: [
      'Per ogni scossa, tra tutte le localizzazioni che il catalogo conserva: la prima automatica, l’ultima automatica prima della revisione dei sismologi e la prima della sala di sorveglianza.',
      'Per ognuna: dopo quanti secondi è stata calcolata, di quanti km si sposta l’epicentro rispetto al Bollettino, quanto cambia la profondità, quante stazioni ha usato.',
    ],
    limiti: [
      'Solo le scosse che il Bollettino aveva già rivisto quando abbiamo scaricato i dati (254 su 406).',
      'Il tempo di ogni stima è quello di creazione scritto nel catalogo per quella localizzazione.',
    ],
    script: 'scripts/build-location-data.mjs',
    tabelle: [
      {
        file: 'localizzazione-confronti.csv',
        titolo: 'Scosse di magnitudo 3 o più del 2024 e del 2025: prime stime rispetto al Bollettino Sismico Italiano',
        nota: 'Tempi in secondi dopo l’ora origine del Bollettino; distanze dalla posizione finale del Bollettino. Campi vuoti: quella stima non c’è.',
        colonne: [
          { nome: 'mag', descrizione: 'magnitudo preferita' },
          { nome: 'magTipo', descrizione: 'tipo di magnitudo' },
          { nome: 'primaS', descrizione: 'prima localizzazione automatica: dopo quanti secondi' },
          { nome: 'primaKm', descrizione: 'prima automatica: distanza dell’epicentro da quello finale (km)' },
          { nome: 'primaProfKm', descrizione: 'prima automatica: differenza di profondità (km, in valore assoluto)' },
          { nome: 'primaStaz', descrizione: 'prima automatica: stazioni usate' },
          { nome: 'autoS', descrizione: 'ultima automatica prima della revisione: dopo quanti secondi' },
          { nome: 'autoKm', descrizione: 'ultima automatica: distanza dall’epicentro finale (km)' },
          { nome: 'autoProfKm', descrizione: 'ultima automatica: differenza di profondità (km)' },
          { nome: 'autoStaz', descrizione: 'ultima automatica: stazioni usate' },
          { nome: 'salaS', descrizione: 'prima localizzazione della sala di sorveglianza: dopo quanti secondi' },
          { nome: 'salaKm', descrizione: 'sala: distanza dall’epicentro finale (km)' },
          { nome: 'salaProfKm', descrizione: 'sala: differenza di profondità (km)' },
          { nome: 'salaStaz', descrizione: 'sala: stazioni usate' },
        ],
      },
      {
        file: 'localizzazione-pietrapaola.csv',
        titolo: 'Tutte le localizzazioni della scossa di Pietrapaola (CS), 1° agosto 2024, Mw 5,0',
        colonne: [
          { nome: 'tipo', descrizione: 'automatica, sala (sala di sorveglianza) o bollettino' },
          { nome: 'autore', descrizione: 'il programma o il gruppo che l’ha calcolata, come lo scrive il catalogo' },
          { nome: 'dopoSecondi', descrizione: 'dopo quanti secondi dall’ora origine finale' },
          { nome: 'stazioni', descrizione: 'stazioni usate' },
          { nome: 'profKm', descrizione: 'profondità (km)' },
          { nome: 'profIncKm', descrizione: 'incertezza sulla profondità (km), se c’è' },
          { nome: 'orizIncKm', descrizione: 'incertezza orizzontale (km), se c’è' },
          { nome: 'spostamentoKm', descrizione: 'distanza dall’epicentro finale del Bollettino (km)' },
        ],
      },
      {
        file: 'localizzazione-pietrapaola-arrivi.csv',
        titolo: 'Pietrapaola: arrivi delle onde P e S alle stazioni (localizzazione del Bollettino)',
        colonne: [
          { nome: 'stazione', descrizione: 'rete e codice della stazione' },
          { nome: 'distanzaKm', descrizione: 'distanza dall’epicentro (km)' },
          { nome: 'P', descrizione: 'arrivo dell’onda P, secondi dopo l’ora origine' },
          { nome: 'S', descrizione: 'arrivo dell’onda S, secondi dopo l’ora origine' },
        ],
      },
    ],
  },
  {
    id: 'zone',
    titolo: 'Zone sismiche dei comuni, abitanti e storia della classificazione',
    articolo: 'le-zone-sismiche',
    contenuto:
      'Quanti comuni e quanti abitanti ci sono in ogni zona sismica, Regione per Regione (maggio 2025); e come le categorie dei decreti fino al 1984 sono diventate le zone del 2003.',
    fonti: [
      {
        nome: 'Dipartimento della Protezione Civile — Classificazione sismica: elenco dei comuni aggiornato a maggio 2025 e tabella degli atti regionali',
        url: 'https://rischi.protezionecivile.gov.it/it/sismico/attivita/classificazione-sismica/',
        licenza: 'CC BY 4.0 — Fonte: Dipartimento della Protezione Civile-Presidenza del Consiglio dei Ministri',
      },
      {
        nome: 'ISTAT — Popolazione residente per comune al 1° gennaio 2025 (POSAS)',
        url: 'https://demo.istat.it/app/?i=POS&l=it',
        licenza: 'CC BY 4.0',
      },
      OPCM_3274,
      {
        nome: 'Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 [dati]. INGV',
        url: 'https://doi.org/10.13127/sh/mps04/ag',
        licenza: 'CC BY 4.0 (l’INGV chiede di non usarla a fini commerciali)',
      },
    ],
    elaborazione: [
      'Conteggi di comuni per zona e per Regione; la «zona principale» di un comune diviso tra più zone è la più pericolosa (il numero più basso).',
      'Unione con la popolazione ISTAT sul codice del comune.',
      'Passaggi dalle categorie del 1984 alle zone del 2003; quanti comuni di ogni Regione hanno ancora la zona del 2003 (unione sul nome del comune, perché i codici sono cambiati).',
      'Dalla mappa MPS04: la distanza tra i punti della griglia e i valori più alti (nel file JSON).',
    ],
    limiti: [
      'La zona serve alle norme e alle regole edilizie: non dice quando arriverà un terremoto né quanto è sicura una casa.',
      'Alcune Regioni dividono le zone in sottozone (per esempio 2A e 2B) con criteri propri: qui contano come la zona principale.',
    ],
    script: 'scripts/build-zone-data.mjs',
    tabelle: [
      {
        file: 'zone-regioni.csv',
        titolo: 'Comuni e abitanti per zona sismica, per Regione e Provincia autonoma (maggio 2025)',
        colonne: [
          { nome: 'regione', descrizione: 'Regione o Provincia autonoma che classifica i comuni' },
          { nome: 'attoTipo', descrizione: 'tipo dell’atto di classificazione in vigore' },
          { nome: 'attoNumero', descrizione: 'numero dell’atto' },
          { nome: 'attoData', descrizione: 'data dell’atto' },
          { nome: 'comuni', descrizione: 'comuni' },
          { nome: 'comuniZona1', descrizione: 'comuni in zona 1 (zona principale)' },
          { nome: 'comuniZona2', descrizione: 'comuni in zona 2' },
          { nome: 'comuniZona3', descrizione: 'comuni in zona 3' },
          { nome: 'comuniZona4', descrizione: 'comuni in zona 4' },
          { nome: 'abitantiZona1', descrizione: 'abitanti al 1° gennaio 2025 dei comuni in zona 1' },
          { nome: 'abitantiZona2', descrizione: 'abitanti dei comuni in zona 2' },
          { nome: 'abitantiZona3', descrizione: 'abitanti dei comuni in zona 3' },
          { nome: 'abitantiZona4', descrizione: 'abitanti dei comuni in zona 4' },
          { nome: 'abitantiComuniDivisi', descrizione: 'abitanti dei comuni divisi tra zone con numeri diversi (già contati nella zona principale)' },
          { nome: 'trovati2003', descrizione: 'comuni ritrovati per nome nell’elenco del 2003' },
          { nome: 'uguali2003', descrizione: 'comuni che hanno ancora la zona del 2003' },
          { nome: 'nonTrovati2003', descrizione: 'comuni non ritrovati nell’elenco del 2003 (nuovi, fusi o con nome cambiato)' },
        ],
      },
      {
        file: 'zone-storia.csv',
        titolo: 'Dalle categorie dei decreti fino al 1984 alle zone del 2003 (OPCM 3274, Allegato A)',
        nota: 'Comuni con i confini e i codici del 2001. I 10 comuni nuovi senza categoria del 1984 non sono nelle righe.',
        colonne: [
          { nome: 'categoria', descrizione: 'categoria sismica: I, II, III, oppure N.C. (non classificato)' },
          { nome: 'comuni1984', descrizione: 'comuni in questa categoria con i decreti fino al 1984' },
          { nome: 'comuniProposta1998', descrizione: 'comuni in questa categoria nella proposta del gruppo di lavoro del 1998' },
          { nome: 'aZona1', descrizione: 'comuni di questa categoria del 1984 messi in zona 1 nel 2003' },
          { nome: 'aZona2', descrizione: 'messi in zona 2' },
          { nome: 'aZona3', descrizione: 'messi in zona 3' },
          { nome: 'aZona4', descrizione: 'messi in zona 4' },
        ],
      },
    ],
  },
  {
    id: 'antisismica',
    titolo: 'Edifici residenziali per epoca e classificazione sismica del comune',
    articolo: 'casa-antisismica',
    contenuto:
      'Quanti edifici residenziali italiani sono stati costruiti in ogni epoca (censimento 2011), per materiale e secondo la classificazione sismica che il loro comune aveva fino al 1984 e nel 2003; e i periodi di ritorno delle norme tecniche del 2018.',
    fonti: [
      {
        nome: 'ISTAT — 15° Censimento generale della popolazione e delle abitazioni 2011, Edifici residenziali per epoca di costruzione e materiale (DICA_EDIFICIRES)',
        url: 'https://esploradati.istat.it/databrowser/DWL/censtatv5db/Popolazione/DICA_EDIFICIRES-data.zip',
        licenza: 'CC BY 4.0',
      },
      OPCM_3274,
      {
        nome: 'DM 17 gennaio 2018, Norme Tecniche per le Costruzioni (NTC 2018), GU n. 42 del 20 febbraio 2018, S.O. n. 8 (formula [3.2.0] e tabelle 2.4.I, 2.4.II e 3.2.I)',
        url: 'https://www.gazzettaufficiale.it/eli/gu/2018/02/20/42/so/8/sg/pdf',
        licenza: 'atto normativo pubblico',
      },
    ],
    elaborazione: [
      'L’unione dei due elenchi comune per comune: prima sul codice e il nome, poi solo sul nome, perché tra il 2001 e il 2011 molti comuni hanno cambiato provincia e codice. I comuni che non si ritrovano sono contati ed elencati nel file JSON.',
      'Somme e quote degli edifici per epoca, per gruppi di comuni secondo la categoria fino al 1984 e la zona del 2003.',
      'I periodi di ritorno dell’azione sismica con la formula delle NTC 2018: TR = −VR / ln(1 − PVR).',
    ],
    limiti: [
      'L’epoca di costruzione dice quali regole valevano allora nel comune, non com’è fatto davvero un edificio (né se è stato rinforzato dopo). Per una casa precisa serve la verifica di un tecnico abilitato.',
      'Il censimento conta gli edifici, non le abitazioni né le persone.',
      'Nel file JSON, la parte «pubblicati» contiene numeri copiati da norme e studi, con la fonte accanto: non sono calcoli nostri.',
    ],
    script: 'scripts/build-antisismica-data.mjs',
    tabelle: [
      {
        file: 'antisismica-epoche.csv',
        titolo: 'Edifici residenziali per epoca di costruzione e materiale, Italia (censimento 2011)',
        colonne: [
          { nome: 'epoca', descrizione: 'epoca di costruzione, come nel censimento («2006 e dopo» arriva al 9 ottobre 2011)' },
          { nome: 'muratura', descrizione: 'edifici in muratura portante' },
          { nome: 'cementoArmato', descrizione: 'edifici in calcestruzzo armato' },
          { nome: 'altro', descrizione: 'edifici di altro materiale' },
          { nome: 'tutti', descrizione: 'tutti gli edifici residenziali' },
        ],
      },
      {
        file: 'antisismica-gruppi.csv',
        titolo: 'Edifici residenziali per epoca, secondo la classificazione sismica del comune',
        nota: 'Le prime righe raggruppano i comuni per categoria fino al 1984; le righe con la freccia per passaggio dalla categoria del 1984 alla zona del 2003 (per esempio «N.C.→3»). Le epoche sono quelle del censimento.',
        colonne: [
          { nome: 'gruppo', descrizione: 'gruppo di comuni (vedi la nota)' },
          { nome: 'comuni', descrizione: 'comuni del gruppo' },
          { nome: 'edifici', descrizione: 'edifici residenziali del gruppo' },
          { nome: 'e1918', descrizione: 'edifici costruiti nel 1918 e prima' },
          { nome: 'e1919_1945', descrizione: '1919–1945' },
          { nome: 'e1946_1960', descrizione: '1946–1960' },
          { nome: 'e1961_1970', descrizione: '1961–1970' },
          { nome: 'e1971_1980', descrizione: '1971–1980' },
          { nome: 'e1981_1990', descrizione: '1981–1990' },
          { nome: 'e1991_2000', descrizione: '1991–2000' },
          { nome: 'e2001_2005', descrizione: '2001–2005' },
          { nome: 'e2006', descrizione: '2006 e dopo' },
        ],
      },
      {
        file: 'antisismica-periodi-ritorno.csv',
        titolo: 'Periodi di ritorno dell’azione sismica di progetto (NTC 2018, vita nominale 50 anni)',
        colonne: [
          { nome: 'classeUso', descrizione: 'classe d’uso dell’edificio (II = abitazioni ordinarie)' },
          { nome: 'coefficienteUso', descrizione: 'coefficiente d’uso CU' },
          { nome: 'vitaRiferimentoAnni', descrizione: 'vita di riferimento VR = 50 anni × CU' },
          { nome: 'SLO', descrizione: 'periodo di ritorno per lo stato limite di operatività (anni)' },
          { nome: 'SLD', descrizione: 'stato limite di danno (anni)' },
          { nome: 'SLV', descrizione: 'stato limite di salvaguardia della vita (anni)' },
          { nome: 'SLC', descrizione: 'stato limite di prevenzione del collasso (anni)' },
        ],
      },
    ],
  },
];

/* ---------- Estratti e calcoli da manuale ---------- */

export const EXTRACTS: Extract[] = [
  {
    id: 'magnitudo',
    titolo: 'Tutte le stime di magnitudo di sette terremoti italiani',
    articolo: 'perche-la-magnitudo-cambia',
    fonte: INGV_FDSN,
    script: 'scripts/build-magnitude-data.mjs',
    copia: true,
  },
  {
    id: 'seq-centro-italia',
    titolo: 'Sequenza dell’Italia centrale 2016–2017, scossa per scossa',
    articolo: 'repliche-e-sequenze',
    fonte: INGV_FDSN,
    script: 'scripts/build-sequence-data.mjs',
    copia: true,
  },
  {
    id: 'norcia2016',
    titolo: 'Sequenza dell’Italia centrale: scosse al giorno, agosto 2016 – febbraio 2017',
    articolo: 'repliche-e-sequenze',
    fonte: INGV_FDSN,
    script: 'scripts/build-learn-data.mjs',
    copia: true,
  },
  {
    id: 'seq-campi-flegrei',
    titolo: 'Campi Flegrei, scossa per scossa',
    articolo: 'campi-flegrei',
    fonte: INGV_FDSN,
    script: 'scripts/build-sequence-data.mjs',
    copia: true,
  },
  {
    id: 'campi-flegrei',
    titolo: 'Campi Flegrei: terremoti al mese dal 2000',
    articolo: 'campi-flegrei',
    fonte: INGV_FDSN,
    script: 'scripts/build-learn-data.mjs',
    copia: true,
  },
  {
    id: 'slab',
    titolo: 'Profondità dei terremoti lungo una sezione dallo Ionio al Tirreno',
    articolo: 'perche-l-italia-trema',
    fonte: INGV_FDSN,
    calcolo: 'Abbiamo solo proiettato gli ipocentri sulla sezione.',
    script: 'scripts/build-learn-data.mjs',
    copia: true,
  },
  {
    id: 'profondita',
    titolo: 'A che profondità avvengono i terremoti in Italia (2005–2025, magnitudo 2,5 o più)',
    articolo: 'cos-e-un-terremoto',
    fonte: INGV_FDSN,
    calcolo: 'Abbiamo solo contato i terremoti per fascia di profondità, tutti e solo quelli vicino a un comune italiano (sigla della provincia nel nome del luogo).',
    script: 'scripts/build-profondita-data.mjs',
    copia: true,
  },
  {
    id: 'vulcani-profondita',
    titolo: 'A che profondità tremano i vulcani italiani, e per confronto l’Appennino (2005–2025, magnitudo 1 o più)',
    articolo: 'terremoti-e-vulcani',
    fonte: INGV_FDSN,
    calcolo: 'Per ogni area (un punto e un raggio scelti da noi) abbiamo calcolato la profondità tipica (mediana), la fascia tra il 10° e il 90° percentile e la quota di terremoti entro 5 km.',
    script: 'scripts/build-vulcani-profondita-data.mjs',
    copia: true,
  },
  {
    id: 'durata-rottura',
    titolo: 'Quanto dura la rottura dei terremoti nel mondo, secondo la magnitudo (1992–2024)',
    articolo: 'quanto-dura-un-terremoto',
    fonte: {
      nome: 'Vallée, M. & Douet, V. (2016). A new database of source time functions (STFs) extracted from the SCARDEC method. Physics of the Earth and Planetary Interiors, 257, 149–157. Database SCARDEC, IPGP',
      url: 'https://doi.org/10.1016/j.pepi.2016.05.012',
      licenza: 'non indicata per i dati: pubblichiamo solo i valori calcolati da noi',
    },
    calcolo: 'Per ogni terremoto abbiamo misurato la durata della rottura come l’intervallo in cui il tasso di rilascio del momento sismico supera il 10% del suo massimo; poi, per fasce di magnitudo di 0,2, la durata tipica (mediana) e la fascia tra il 10° e il 90° percentile. I dati SCARDEC si scaricano dal sito del database.',
    script: 'scripts/build-durata-rottura-data.mjs',
    copia: false,
  },
  {
    id: 'stazioni',
    titolo: 'Le stazioni attive della Rete Sismica Nazionale e il tipo di strumento',
    articolo: 'onde-e-sismografi',
    fonte: {
      nome: 'INGV — servizio web FDSN delle stazioni, rete IV (Rete Sismica Nazionale)',
      url: 'https://webservices.ingv.it/fdsnws/station/1/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Canali ancora attivi il giorno della richiesta. Il tipo di stazione viene dal codice dei canali (convenzione SEED): larga banda se ha canali HH o BH, breve periodo se ha EH o SH, solo accelerometro se ha solo HN. Escluse le stazioni senza canali sismici. Le coste della mappa sono di Natural Earth (pubblico dominio).',
    script: 'scripts/build-stazioni-data.mjs',
    copia: true,
  },
  {
    id: 'sciami',
    titolo: 'Sciame del Pollino e sequenza della costa marchigiana: le scosse di magnitudo 2 o più in 36 mesi',
    articolo: 'gli-sciami-sismici',
    fonte: {
      nome: 'INGV — servizio web FDSN degli eventi (catalogo dei terremoti)',
      url: 'https://webservices.ingv.it/fdsnws/event/1/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Due rettangoli di latitudine e longitudine scelti da noi: Pollino (39,80–40,02° N, 15,85–16,20° E) dal 1° ottobre 2010 e costa marchigiana (43,80–44,20° N, 13,10–13,60° E) dal 1° ottobre 2022, 36 mesi ciascuno, magnitudo 2 o più. Per ogni caso: tempo in giorni dall’inizio e magnitudo di ogni scossa, scosse per mese, la più forte e quante scosse sono arrivate prima di lei. Le magnitudo sono quelle del catalogo, di tipo diverso (ML, Mw).',
    script: 'scripts/build-sciami-data.mjs',
    copia: true,
  },
  {
    id: 'frane',
    titolo: 'I terremoti italiani dal 1117 al 2012 che hanno fatto franare (catalogo CEDIT)',
    articolo: 'frane-e-terremoti',
    fonte: {
      nome: 'Martino, Prestininzi e Romeo (2014), Natural Hazards and Earth System Sciences 14, tabella 1 (catalogo CEDIT, Sapienza Università di Roma); epicentri e magnitudo dal catalogo CPTI15 v4.0 dell’INGV',
      url: 'https://doi.org/10.5194/nhess-14-799-2014',
      licenza: 'CC BY 3.0 (articolo); CC BY 4.0 (CPTI15)',
    },
    calcolo:
      'Dalla tabella 1 dell’articolo, estratta dal PDF, i terremoti con almeno una frana, con le località colpite e il numero di frane. Epicentro, area e magnitudo momento li prendiamo dal CPTI15, cercando il terremoto dello stesso giorno entro 80 km (in alcune righe della tabella stampata nome e coordinate non corrispondono). Per 5 terremoti antichi che nel CPTI15 non hanno la stessa data restano i valori della tabella.',
    script: 'scripts/build-frane-data.mjs',
    copia: true,
  },
  {
    id: 'tsunami',
    titolo: 'I luoghi della costa italiana dove è stato osservato un maremoto (ITED, maremoti certi o probabili)',
    articolo: 'tsunami-nel-mediterraneo',
    fonte: {
      nome: 'Maramai, A., Graziani, L. e Brizuela, B. (2019). Italian Tsunami Effects Database (ITED), versione 1.0. INGV; dati dei maremoti dal catalogo EMTC 2.0 (Maramai, Brizuela e Graziani 2014)',
      url: 'https://doi.org/10.13127/tsunami/ited.1.0',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Dal servizio OGC WFS dell’INGV (strato ited_v1), i punti di osservazione dei maremoti con affidabilità 3 («probabile») o 4 («certo») nel catalogo EMTC; esclusi quelli con affidabilità da 0 a 2. Per ogni maremoto: intensità più alta e run-up più alto tra i punti, numero di punti. Le cause EMTC sono raccolte in quattro gruppi (terremoto, frana, vulcano, non nota) e i nomi di zone e luoghi scritti in inglese sono tradotti.',
    script: 'scripts/build-tsunami-data.mjs',
    copia: true,
  },
  {
    id: 'appennino',
    titolo: 'Velocità GPS e terremoti lungo un profilo dal Tirreno all’Adriatico, tra L’Aquila e Norcia',
    articolo: 'appennino-che-si-allarga',
    fonte: {
      nome: 'Serpelloni, E., Cavaliere, A., Martelli, L., Pintori, F., Anderlini, L., Borghi, A. e altri (2022). Surface Velocities and Strain-Rates in the Euro-Mediterranean Region From Massive GPS Data Processing. Frontiers in Earth Science 10:907897, velocità delle stazioni (dati supplementari, DataSheet4 su FigShare); terremoti dal catalogo INGV (servizio web FDSN)',
      url: 'https://doi.org/10.3389/feart.2022.907897.s004',
      licenza: 'CC BY 4.0 (velocità GPS e catalogo INGV)',
    },
    calcolo:
      'Le velocità del file degli autori sono nel sistema globale ITRF: le portiamo «con l’Europa ferma» con il polo di rotazione della placca euroasiatica di ITRF2014 (Altamimi e altri 2017), lo stesso usato dagli autori per le loro mappe. Teniamo le stazioni con almeno 6 anni di misure dentro una striscia larga 100 km attorno a un profilo di 207 km, dalla costa laziale all’Adriatico, di traverso alla catena; per ognuna, la distanza lungo il profilo e la parte della velocità verso nord-est, con la sua incertezza. Nella stessa striscia, i terremoti INGV di magnitudo 3 o più dal 2005 al 2025, con la loro profondità. Le mediane dei due lati (0–100 km e da 140 km in poi) usano confini scelti guardando i dati.',
    script: 'scripts/build-appennino-data.mjs',
    copia: true,
  },
  {
    id: 'padana',
    titolo: 'Sorgenti sismiche sepolte sotto la Pianura Padana e scosse del 2012 lungo un taglio da sud a nord',
    articolo: 'faglie-nascoste-pianura-padana',
    fonte: {
      nome: 'DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1, INGV, https://doi.org/10.13127/diss3.3.1 (sorgenti composite, servizio WFS); terremoti dal catalogo INGV (servizio web FDSN)',
      url: 'https://doi.org/10.13127/diss3.3.1',
      licenza: 'CC BY 4.0 (DISS e catalogo INGV)',
    },
    calcolo:
      'Tagliamo la pianura lungo il meridiano 11,2° E, da 44,35° a 45,25° di latitudine. Per ogni sorgente composita attraversata, il bordo alto del piano va alla profondità minima e quello basso alla massima indicate dal DISS. Sullo stesso taglio mettiamo le scosse INGV di magnitudo 2,5 o più, da maggio a dicembre 2012, entro 15 km dal meridiano. Per la mappa teniamo il contorno e il bordo alto delle sorgenti che toccano il riquadro, semplificati per il disegno.',
    script: 'scripts/build-padana-data.mjs',
    copia: true,
  },
  {
    id: 'faglie-attive',
    titolo: 'Le sorgenti sismogenetiche del DISS e i terremoti di magnitudo 5,5 o più dal 1600 al 2020, con la distanza dalla sorgente più vicina',
    articolo: 'faglie-attive-d-italia',
    fonte: {
      nome: 'DISS Working Group (2025). Database of Individual Seismogenic Sources (DISS), versione 3.3.1, INGV, https://doi.org/10.13127/diss3.3.1 (sorgenti composite, individuali e dibattute, servizio WFS); Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV',
      url: 'https://doi.org/10.13127/diss3.3.1',
      licenza: 'CC BY 4.0 (DISS e CPTI15)',
    },
    calcolo:
      'Dal DISS teniamo le sorgenti che toccano il riquadro dell’Italia (6,5°–19° E, 36,3°–47,2° N), con il contorno semplificato per il disegno. Dal CPTI15 i terremoti di magnitudo momento 5,5 o più dal 1600 al 2020 con l’epicentro nel riquadro. Per ognuno misuriamo la distanza dell’epicentro dal contorno della sorgente DISS più vicina (zero se cade dentro), in chilometri su una proiezione piana locale. È un’analisi nostra: gli epicentri storici hanno un margine di errore di decine di chilometri e molte sorgenti sono state disegnate a partire da questi stessi terremoti, quindi la coincidenza non è una prova indipendente.',
    script: 'scripts/build-faglie-attive-data.mjs',
    copia: true,
  },
  {
    id: 'pericolosita',
    titolo: 'La mappa di pericolosità sismica del 2004 (MPS04) e quella del 2019 (MPS19), a confronto su celle di 0,1°',
    articolo: 'la-mappa-di-pericolosita',
    fonte: {
      nome: 'Meletti, C., Marzocchi, W., D’Amico, V., Lanzano, G., Luzi, L., Martinelli, F., Pace, B., Rovida, A., Taroni, M., Visini, F. e il Gruppo di Lavoro MPS19 (2022). MPS19 seismic hazard model of Italy results. INGV, Zenodo, https://doi.org/10.5281/zenodo.7032251; Gruppo di Lavoro MPS (2004). Pericolosità sismica di riferimento per il territorio nazionale MPS04 [dati]. INGV, https://doi.org/10.13127/sh/mps04/ag',
      url: 'https://doi.org/10.5281/zenodo.7032251',
      licenza: 'CC BY 4.0 (MPS19 e MPS04; per MPS04 l’INGV chiede di non usarla a fini commerciali)',
    },
    calcolo:
      'Dalle due mappe prendiamo l’accelerazione di picco su roccia con il 10% di probabilità di superamento in 50 anni: per MPS19 il foglio «mean» (la media) del file map_PGA.xlsx e, per le tabelle, i fogli del 16° e 84° percentile; per MPS04 il valore centrale (50° percentile) con il 16° e l’84° percentile. Le griglie non coincidono (MPS04 ha passo di circa 5,5 km, MPS19 di 0,05°): portiamo entrambe su celle di 0,1° facendo la media dei punti di ogni cella, e teniamo le celle su terra o a meno di 15 km dalla costa (terre di Natural Earth, pubblico dominio). Per ogni cella la differenza MPS19 meno MPS04 va in tre classi: più alta o più bassa di 0,03 g, o quasi uguale. Per sei luoghi di esempio diamo i valori del nodo più vicino di ciascuna mappa. Il file MPS04 dell’INGV non ha punti in Sardegna né in alcune celle di confine sulle Alpi. È un’analisi nostra: metodi e statistiche delle due mappe sono diversi (valore centrale contro media), quindi il confronto è solo un’indicazione.',
    script: 'scripts/build-pericolosita-data.mjs',
    copia: true,
  },
  {
    id: 'ricostruzione',
    titolo: 'Un terremoto del 1695 punto per punto (Asolano) e le osservazioni dei terremoti di magnitudo 5,5 o più prima del 1900 con l’incertezza sulla magnitudo',
    articolo: 'come-si-ricostruisce-un-terremoto-di-500-anni-fa',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV, https://doi.org/10.13127/CPTI/CPTI15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15)',
    },
    calcolo:
      'Dal DBMI15 teniamo le 107 osservazioni del terremoto dell’Asolano del 25 febbraio 1695 (località, coordinate, grado sulla scala Mercalli-Cancani-Sieberg) e le dividiamo in quattro classi di grado; 106 hanno le coordinate. Epicentro, magnitudo momento (6,4 ± 0,1, ricavata dagli effetti) e grado massimo sono quelli del CPTI15: non rifacciamo il calcolo del catalogo. Dal CPTI15 prendiamo anche tutti i terremoti di magnitudo momento 5,5 o più prima del 1900 la cui magnitudo è ricavata dagli effetti (tipo «Mdm»): per ognuno il numero di osservazioni e l’incertezza dichiarata sulla magnitudo. Le fasce di osservazioni (meno di 10, da 10 a 29, da 30 a 99, 100 o più) e la mediana dell’incertezza in ogni fascia sono un raggruppamento nostro. Le due inquadrature della mappa e i colori sono nostri.',
    script: 'scripts/build-ricostruzione-data.mjs',
    copia: true,
  },
  {
    id: 'valdinoto',
    titolo: 'Le scosse del 9 e dell’11 gennaio 1693 luogo per luogo e le città ricostruite nel Val di Noto',
    articolo: '1693-il-val-di-noto',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; elenco delle città: UNESCO World Heritage Centre, Late Baroque Towns of the Val di Noto (South-Eastern Sicily), https://whc.unesco.org/en/list/1024/',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15); dell’UNESCO riportiamo solo i nomi delle città',
    },
    calcolo:
      'Dal DBMI15 teniamo tutte le osservazioni delle scosse dell’11 gennaio 1693 (179 località) e del 9 gennaio (30), con coordinate e grado sulla scala Mercalli-Cancani-Sieberg, e le contiamo in quattro classi di grado scelte da noi. I gradi dell’11 gennaio comprendono anche l’effetto della scossa di due giorni prima. Per le otto città dell’elenco UNESCO e per tre di quelle rifondate in un altro posto (Noto, Avola, Grammichele) riportiamo il grado nelle due scosse; la posizione del 1693 è quella della località delle osservazioni, quella di oggi è la località con il nome attuale nelle osservazioni di terremoti successivi.',
    script: 'scripts/build-valdinoto-data.mjs',
    copia: true,
  },
  {
    id: 'basilicata1857',
    titolo: 'Il terremoto del 16 dicembre 1857 luogo per luogo e il centro secondo Mallet e secondo il catalogo',
    articolo: '1857-la-basilicata-e-mallet',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV, https://doi.org/10.13127/CPTI/CPTI15.4; il centro secondo Mallet: Burrato, P. & Valensise, G. (2008). Rise and fall of a hypothesized seismic gap: source complexity in the Mw 7.0 16 December 1857 southern Italy earthquake. Bulletin of the Seismological Society of America 98(1), 139-148',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); dello studio riportiamo solo il nome del luogo',
    },
    calcolo:
      'Dal DBMI15 teniamo tutte le 340 osservazioni del terremoto del 16 dicembre 1857, con coordinate e grado sulla scala Mercalli-Cancani-Sieberg, e le contiamo in classi scelte da noi; 26 luoghi non hanno un numero (solo «danni», «sentito» o «non sentito») e stanno in una classe a parte. Come centro secondo Mallet usiamo la località di Caggiano nel DBMI15: Mallet scrisse che il punto sopra l’origine passava quasi per Caggiano. L’epicentro è quello del CPTI15. La distanza tra i due punti (circa 38 km) è un calcolo nostro.',
    script: 'scripts/build-basilicata1857-data.mjs',
    copia: true,
  },
  {
    id: 'messina1908',
    titolo: 'Il terremoto del 28 dicembre 1908 luogo per luogo e le quote cambiate sulle sponde dello Stretto',
    articolo: '1908-messina-e-reggio-calabria',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Meschis, M., Roberts, G.P., Mildon, Z.K., Robertson, J., Michetti, A.M. & Faure Walker, J.P. (2019). Slip on a mapped normal fault for the 28th December 1908 Messina earthquake (Mw 7.1) in Italy. Scientific Reports 9, 6481, file ESM1 (misure di Loperfido, 1909), https://doi.org/10.1038/s41598-019-42915-2',
      url: 'https://doi.org/10.1038/s41598-019-42915-2',
      licenza: 'CC BY 4.0 (DBMI15 e materiale supplementare di Meschis e altri); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Dal DBMI15 teniamo tutte le 772 osservazioni del terremoto del 28 dicembre 1908, con coordinate e grado sulla scala Mercalli-Cancani-Sieberg, e le contiamo in classi scelte da noi; 6 luoghi non hanno un numero e stanno in una classe a parte. Dal file ESM1 prendiamo i 114 punti di livellazione con la variazione di quota misurata (Loperfido, 1909) e segniamo, senza scartarli, i 39 che gli autori dello studio tolgono dal loro modello. Convertiamo le coordinate da UTM 33N a latitudine e longitudine (ellissoide WGS84: il file non dichiara il sistema, lo scarto possibile è di qualche centinaio di metri) e arrotondiamo la variazione al centimetro. Le coste sono di Natural Earth 5.1.2 (scala 1:10 milioni, pubblico dominio), ritagliate sull’area delle mappe. Non usiamo nessun modello di faglia.',
    script: 'scripts/build-messina1908-data.mjs',
    copia: true,
  },
  {
    id: 'belice1968',
    titolo: 'Il Belice nel gennaio 1968: sei scosse paese per paese e i paesi ricostruiti altrove',
    articolo: '1968-il-belice',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Prendiamo le sei scosse tra il 14 e il 25 gennaio 1968 che nel DBMI15 hanno un quadro degli effetti e scriviamo l’ora italiana. Mostriamo i paesi con grado 8 o più in almeno una di esse, unendo i nomi che il database scrive in due modi (per esempio «Poggioreale» e «Poggioreale [vecchio]»). Le due scosse del 15 vengono da uno studio con la scala Mercalli-Cancani-Sieberg, le altre da uno studio con la scala MSK-64: non convertiamo i gradi. Per la scossa più forte contiamo i 162 luoghi per grado. Le posizioni dei paesi prima e dopo sono quelle del database e le distanze in linea d’aria sono calcolate da noi; l’epicentro è del catalogo CPTI15.',
    script: 'scripts/build-belice1968-data.mjs',
    copia: true,
  },
  {
    id: 'friuli1976',
    titolo: 'Il Friuli nel 1976: i gradi d’intensità del 6 maggio e del 15 settembre, luogo per luogo',
    articolo: '1976-il-friuli',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per la scossa del 6 maggio 1976 (770) e per quella delle 9:21 (ora di Greenwich) del 15 settembre (54) e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. Gli epicentri delle quattro scosse più forti sono del catalogo CPTI15. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni e serve solo per orientarsi. Colori, classi e inquadrature sono nostri.',
    script: 'scripts/build-friuli1976-data.mjs',
    copia: true,
  },
  {
    id: 'irpinia1980',
    titolo: 'L’Irpinia nel 1980: i gradi d’intensità del 23 novembre, luogo per luogo',
    articolo: '1980-l-irpinia',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i 1.394 luoghi del DBMI15 per la scossa del 23 novembre 1980 e li raggruppiamo in classi di grado; chi non ha un numero (quasi tutti luoghi dove non fu sentito) sta in una classe a parte. Contiamo i luoghi con grado 8 o più e 9 o più, per provincia e per comune, e la distanza in linea d’aria tra i due più lontani. L’epicentro è del catalogo CPTI15. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni e serve solo per orientarsi. Colori, classi e inquadrature sono nostri. I numeri sui soccorsi della stessa figura vengono da uno studio di de Bruycker e altri (1983) e non fanno parte di questo file.',
    script: 'scripts/build-irpinia1980-data.mjs',
    copia: true,
  },
  {
    id: 'molise2002',
    titolo: 'Il Molise nel 2002: i gradi d’intensità del 31 ottobre, luogo per luogo',
    articolo: '2002-molise',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 ed epicentro INGV); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i 51 luoghi del DBMI15 per la scossa del 31 ottobre 2002, li raggruppiamo in classi di grado e calcoliamo la distanza in linea d’aria di ognuno da San Giuliano di Puglia e dall’epicentro strumentale dell’INGV. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni e serve solo per orientarsi. Colori, classi e inquadrature sono nostri. Lo schema del paese nella stessa figura è un disegno nostro su due studi e non fa parte di questo file.',
    script: 'scripts/build-molise2002-data.mjs',
    copia: true,
  },
  {
    id: 'aquila2009',
    titolo: 'L’Aquila nel 2009: le scosse di magnitudo 2 o più entro 30 km',
    articolo: '2009-l-aquila',
    fonte: {
      nome: 'INGV — servizio web FDSN degli eventi (catalogo dei terremoti) e Database Macrosismico Italiano DBMI15 v4.0 per le posizioni dei paesi',
      url: 'https://webservices.ingv.it/fdsnws/event/1/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Tutte le scosse di magnitudo 2 o più del 2009 entro 30 km da un punto presso L’Aquila (42,35° N, 13,38° E). Le dividiamo in tre periodi (prima della scossa del 6 aprile, i 30 giorni successivi, il resto dell’anno) e le contiamo per settimana e per mese. Le magnitudo sono quelle del catalogo, di tipo diverso (ML, Mw). Le posizioni di cinque paesi vengono dal DBMI15.',
    script: 'scripts/build-aquila2009-data.mjs',
    copia: true,
  },
  {
    id: 'emilia2012',
    titolo: 'L’Emilia nel 2012: le scosse di magnitudo 4 o più tra il 19 maggio e il 4 giugno',
    articolo: '2012-l-emilia',
    fonte: {
      nome: 'INGV — servizio web FDSN degli eventi (catalogo dei terremoti)',
      url: 'https://webservices.ingv.it/fdsnws/event/1/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Tutte le scosse di magnitudo 4 o più tra il 19 maggio e il 4 giugno 2012 entro 40 km da un punto della zona colpita (44,88° N, 11,15° E), con ora, magnitudo e località del catalogo, contate per giorno (ora italiana). Le magnitudo sono di tipo diverso (ML, Mw). Lo schema del capannone nella stessa figura è un disegno nostro su uno studio e non fa parte di questo file.',
    script: 'scripts/build-emilia2012-data.mjs',
    copia: true,
  },
  {
    id: 'centroitalia2016',
    titolo: 'Il Centro Italia nel 2016–2017: i gradi d’intensità di quattro date e le scosse di sei mesi',
    articolo: '2016-2017-il-centro-italia',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e catalogo INGV)',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per il 24 agosto 2016 (221), il 26 ottobre (77), il 30 ottobre (379) e il 18 gennaio 2017 (280) e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. Le scosse di magnitudo 2,5 o più dal 20 agosto 2016 al 28 febbraio 2017, entro 40 km da un punto tra Norcia e Amatrice, vengono dal catalogo INGV e sono divise in tre periodi. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-centroitalia2016-data.mjs',
    copia: true,
  },
  {
    id: 'vesuvio',
    titolo: 'Il Vesuvio: i 25 comuni della zona rossa e le Regioni gemellate',
    articolo: 'il-vesuvio-il-piano-di-emergenza',
    fonte: {
      nome: 'Dipartimento della Protezione Civile — Aggiornamento del piano nazionale di protezione civile: il Vesuvio; posizioni dei comuni dal Database Macrosismico Italiano DBMI15 v4.0 (INGV)',
      url: 'https://www.protezionecivile.gov.it/it/approfondimento/aggiornamento-del-piano-nazionale-di-protezione-civile-il-vesuvio/',
      licenza: 'CC BY 4.0 (Dipartimento della Protezione Civile e DBMI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Ricopiamo l’elenco dei 25 comuni della zona rossa e delle Regioni e Province autonome gemellate dalla pagina del piano. Ogni comune è disegnato nel centro abitato registrato dal DBMI15 (per Napoli il quartiere di Barra, per Pollena Trocchia la frazione Pollena): non sono i confini della zona rossa. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni.',
    script: 'scripts/build-vesuvio-data.mjs',
    copia: true,
  },
  {
    id: 'etna',
    titolo: 'L’Etna: i gradi d’intensità del 26 dicembre 2018 e la storia sismica di cinque località',
    articolo: 'l-etna-i-terremoti-dei-fianchi',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo i 48 luoghi del DBMI15 per il terremoto del 26 dicembre 2018 e tutte le osservazioni del database per Fleri, Pennisi, Linera, Santa Venerina e Zafferana Etnea. Contiamo i terremoti del database con area epicentrale sull’Etna e intensità massima 7 o più. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-etna-data.mjs',
    copia: true,
  },
  {
    id: 'satelliti',
    titolo: 'La scossa del 24 agosto 2016 vista dalle stazioni GPS',
    articolo: 'satelliti-e-gps',
    fonte: {
      nome: 'RING Working Group (2016). Combined static GPS offsets of the 2016 Mw 6.0 Amatrice (Central Italy) earthquake [Data set]. Zenodo, https://doi.org/10.5281/zenodo.7129160',
      url: 'https://doi.org/10.5281/zenodo.7129160',
      licenza: 'CC BY 4.0 (spostamenti GPS); immagine radar di Marinkovic e Larsen CC0 (https://doi.org/10.5281/zenodo.61133), con dati Copernicus Sentinel modificati (2016); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo gli spostamenti di 106 stazioni GPS così come sono, con il loro margine d’errore. Dall’immagine radar ritagliamo la zona di Amatrice e la rimpiccioliamo, senza cambiare i colori. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni.',
    script: 'scripts/build-satelliti-data.mjs',
    copia: true,
  },
  {
    id: 'indotti',
    titolo: 'Oklahoma: terremoti di magnitudo 3 o più, anno per anno, 1990–2025',
    articolo: 'terremoti-causati-dall-uomo',
    fonte: {
      nome: 'U.S. Geological Survey, Earthquake Hazards Program. Advanced National Seismic System (ANSS) Comprehensive Catalog, https://doi.org/10.5066/F7MS3QZH',
      url: 'https://earthquake.usgs.gov/data/comcat/',
      licenza: 'Pubblico dominio (opera del governo degli Stati Uniti); confini Natural Earth di pubblico dominio',
    },
    calcolo:
      'Contiamo, anno per anno, i terremoti di magnitudo 3 o più con l’epicentro dentro i confini dell’Oklahoma. Il conteggio è nostro.',
    script: 'scripts/build-indotti-data.mjs',
    copia: true,
  },
  {
    id: 'sonno',
    titolo: 'Il sonno prima e dopo il terremoto dell’Aquila del 2009, e a distanze diverse',
    articolo: 'paura-ansia-e-sonno',
    fonte: {
      nome: 'Tempesta, D., Curcio, G., De Gennaro, L. e Ferrara, M. (2013). Long-Term Impact of Earthquakes on Sleep Quality. PLOS ONE, 8(2), e55936',
      url: 'https://doi.org/10.1371/journal.pone.0055936',
      licenza: 'CC BY',
    },
    calcolo: 'Abbiamo solo trascritto dalle tabelle 1 e 2 dello studio il numero di persone e il punteggio medio di ogni gruppo.',
    script: 'scripts/build-sonno-data.mjs',
    copia: true,
  },
  {
    id: 'anziani',
    titolo: 'L’Aquila 2009: vittime in più del previsto in due gruppi d’età',
    articolo: 'anziani-e-disabilita',
    fonte: {
      nome: 'Alexander, D. e Magni, M. (2013). Mortality in the L’Aquila (Central Italy) Earthquake of 6 April 2009. PLOS Currents Disasters, 5',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3541886/',
      licenza: 'CC BY 4.0',
    },
    calcolo: 'Abbiamo solo trascritto i numeri scritti nel testo dello studio.',
    script: 'scripts/build-anziani-data.mjs',
    copia: true,
  },
  {
    id: 'avezzano1915',
    titolo: 'La Marsica nel 1915: i gradi d’intensità del 13 gennaio, luogo per luogo',
    articolo: '1915-avezzano',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i 1.041 luoghi del DBMI15 per la scossa del 13 gennaio 1915 e li raggruppiamo in classi di grado; chi non ha un numero (compresi i luoghi dove non fu sentita) sta in una classe a parte. Due luoghi senza coordinate sono contati ma non disegnati. Epicentro e magnitudo sono del catalogo CPTI15. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni e serve solo per orientarsi. Colori, classi e inquadrature sono nostri.',
    script: 'scripts/build-avezzano1915-data.mjs',
    copia: true,
  },
  {
    id: 'piani',
    titolo: 'I Comuni con un piano di protezione civile, regione per regione',
    articolo: 'il-piano-del-comune',
    fonte: {
      nome: 'Dipartimento della Protezione Civile, «Piani di protezione civile comunali: dati di dettaglio», ultimo aggiornamento settembre 2024',
      url: 'https://servizio-nazionale.protezionecivile.gov.it/it/approfondimento/piani-di-protezione-civile-comunali-dati-di-dettaglio/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Riportiamo, per le 19 regioni e le due province autonome, il numero di Comuni e di quelli con un piano così come li pubblica il Dipartimento; lo script controlla che le somme coincidano con il totale dichiarato. Le percentuali le calcoliamo dai due numeri. Le aree di emergenza descritte nella stessa figura sono un riassunto nostro della direttiva del 30 aprile 2021 e non fanno parte di questo file.',
    script: 'scripts/build-piani-data.mjs',
    copia: true,
  },
  {
    id: 'calabria1783',
    titolo: 'La Calabria nel 1783: i gradi d’intensità delle cinque scosse principali, luogo per luogo',
    articolo: '1783-la-calabria',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per le scosse del 5, 6 e 7 febbraio, del 1º marzo e del 28 marzo 1783 e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. Epicentro e magnitudo delle tre scosse più forti sono del catalogo CPTI15. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni e serve solo per orientarsi. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-calabria1783-data.mjs',
    copia: true,
  },
  {
    id: 'ischia',
    titolo: 'Ischia: i gradi d’intensità del 28 luglio 1883 e del 21 agosto 2017, luogo per luogo',
    articolo: 'ischia-vulcano-e-terremoti',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0; coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per le due scosse e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. La mappa mostra solo l’isola, il file tutti i luoghi. I due studi usano scale diverse (MCS per il 1883, EMS-98 per il 2017): non li convertiamo. La costa è ritagliata dalla linea di Natural Earth 1:10 milioni, molto semplificata per un’isola piccola. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-ischia-data.mjs',
    copia: true,
  },
  {
    id: 'umbriamarche1997',
    titolo: 'Umbria e Marche nel 1997: i gradi d’intensità di cinque scosse, luogo per luogo',
    articolo: '1997-umbria-e-marche',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15)',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per le due scosse del 26 settembre e per quelle del 3, 6 (7 ottobre, ora italiana) e 14 ottobre 1997 e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. Epicentro e magnitudo delle tre scosse più forti sono del catalogo CPTI15. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-umbriamarche1997-data.mjs',
    copia: true,
  },
  {
    id: 'luna',
    titolo: 'Terremoti sulla terraferma italiana (1960–2025) secondo la fase della Luna',
    articolo: 'la-luna-e-le-maree',
    fonte: {
      nome: 'Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV',
      url: 'https://doi.org/10.13127/HORUS',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Per i terremoti di magnitudo 3 o più e 4 o più sulla terraferma italiana calcoliamo la fase della Luna (angolo tra Luna e Sole, serie di Meeus) in otto parti uguali, con e senza le repliche (Gardner e Knopoff 1974), e il numero atteso se la fase non contasse.',
    script: 'scripts/build-luna-data.mjs',
    copia: true,
  },
  {
    id: 'collialbani',
    titolo: 'I terremoti intorno ai Colli Albani dal 2005',
    articolo: 'i-colli-albani',
    fonte: {
      nome: 'INGV, Italian Seismological Instrumental and Parametric Database (ISIDe), servizio FDSN degli eventi; posizione di paesi e laghi © contributori di OpenStreetMap',
      url: 'https://doi.org/10.13127/ISIDe',
      licenza: 'CC BY 4.0 (catalogo); ODbL (OpenStreetMap)',
    },
    calcolo:
      'Scegliamo i terremoti in un riquadro intorno ai Colli Albani (41,63–41,87 N, 12,55–12,90 E) dal 16 aprile 2005 al 30 novembre 2026 e li contiamo per anno. Il riquadro è nostro, non è il confine del vulcano.',
    script: 'scripts/build-collialbani-data.mjs',
    copia: true,
  },
  {
    id: 'trincee',
    titolo: 'Le rotture trovate nelle trincee sul Monte Vettore e sulla faglia di Norcia',
    articolo: 'le-trincee-dei-terremoti-antichi',
    fonte: {
      nome: 'Galli e altri (2019), Tectonics, 38, 687–705; Galli e altri (2023), Frontiers in Earth Science, 11',
      url: 'https://doi.org/10.3389/feart.2023.1188602',
      licenza: 'quelle degli studi: Frontiers CC BY 4.0; Tectonics © American Geophysical Union',
    },
    calcolo:
      'Le date delle rotture sono trascritte a mano dai due studi; quelle più antiche del Monte Vettore sono lette da un grafico e approssimate. Il disegno è nostro. Per usarle, vai agli studi.',
    script: 'scripts/build-trincee-data.mjs',
    copia: false,
  },
  {
    id: 'intelligenza',
    titolo: 'La sequenza del Centro Italia in due cataloghi: INGV e apprendimento automatico',
    articolo: 'le-scosse-nascoste-e-l-intelligenza-artificiale',
    fonte: {
      nome: 'Tan, Y. J., Waldhauser, F. e Ellsworth, W. (2021), catalogo su Zenodo; INGV, ISIDe, servizio FDSN degli eventi',
      url: 'https://doi.org/10.5281/zenodo.4736089',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Contiamo le scosse dei due cataloghi dal 15 agosto 2016 al 15 agosto 2017 per classi di magnitudo e, in una sezione verticale scelta da noi tra Norcia e il Monte Vettore, per quadretti di 250 metri.',
    script: 'scripts/build-intelligenza-data.mjs',
    copia: true,
  },
  {
    id: 'marche2022',
    titolo: 'La scossa del 2022 al largo delle Marche: questionari e sequenza',
    articolo: '2022-la-costa-marchigiana',
    fonte: {
      nome: 'INGV, Hai Sentito Il Terremoto (www.hsit.it); INGV, ISIDe, servizio FDSN degli eventi; coste Natural Earth',
      url: 'https://doi.org/10.13127/HSIT',
      licenza: 'uso informativo e non commerciale, dati non modificati (questionari); CC BY 4.0 (catalogo)',
    },
    calcolo:
      'Teniamo i comuni con almeno 3 questionari, con il grado calcolato dall’INGV, e le scosse in un riquadro intorno all’epicentro nei primi 30 giorni, contate per giorno.',
    script: 'scripts/build-marche2022-data.mjs',
    copia: false,
  },
  {
    id: 'marsili',
    titolo: 'Il profilo del fondale attraverso il Marsili',
    articolo: 'il-marsili',
    fonte: {
      nome: 'EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM)',
      url: 'https://doi.org/10.12770/cf51df64-56f9-4a99-b1aa-36b8d7b743a1',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Prendiamo la profondità lungo una linea scelta da noi, da ovest nel Tirreno attraverso il punto più alto del vulcano fino alla costa della Calabria, con un punto ogni mezzo chilometro circa.',
    script: 'scripts/build-marsili-data.mjs',
    copia: true,
  },
  {
    id: 'nordest',
    titolo: 'Friuli e Alpi orientali: GPS, sorgenti sismogenetiche e terremoti forti',
    articolo: 'friuli-e-alpi-orientali',
    fonte: {
      nome: 'Serpelloni e altri (2022), Frontiers in Earth Science, dati supplementari su FigShare; DISS Working Group (2025), DISS 3.3.1; Rovida e altri (2022), CPTI15 v4.0, INGV; coste Natural Earth',
      url: 'https://doi.org/10.3389/feart.2022.907897.s004',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Portiamo le velocità GPS con l’Europa ferma e prendiamo la parte verso nord nelle stazioni di una striscia da sud a nord lungo il meridiano 12,9° E; aggiungiamo le sorgenti del DISS e i terremoti di Mw 5,5 o più del Nord-Est.',
    script: 'scripts/build-nordest-data.mjs',
    copia: true,
  },
  {
    id: 'stromboli',
    titolo: 'Le onde di Stromboli del 30 dicembre 2002: dove arrivò l’acqua',
    articolo: '2002-le-onde-di-stromboli',
    fonte: {
      nome: 'INGV, Italian Tsunami Effects Database (ITED); costa, Sciara del Fuoco e località © contributori di OpenStreetMap',
      url: 'https://doi.org/10.13127/tsunami/ited.1.0',
      licenza: 'CC BY 4.0 (database); ODbL (OpenStreetMap)',
    },
    calcolo:
      'Le altezze sono quelle del database. Per la mappa mettiamo ogni località sul punto della costa più vicino alla sua posizione in OpenStreetMap.',
    script: 'scripts/build-stromboli-data.mjs',
    copia: true,
  },
  {
    id: 'stretto',
    titolo: 'Stretto di Messina e Sicilia orientale: GPS, sorgenti sismogenetiche e terremoti forti',
    articolo: 'lo-stretto-di-messina-e-la-sicilia-orientale',
    fonte: {
      nome: 'Serpelloni e altri (2022), Frontiers in Earth Science, dati supplementari su FigShare; DISS Working Group (2025), DISS 3.3.1; Rovida e altri (2022), CPTI15 v4.0, INGV; coste Natural Earth',
      url: 'https://doi.org/10.3389/feart.2022.907897.s004',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Portiamo le velocità delle stazioni GPS con l’Europa ferma, facciamo la mediana per le due sponde dello Stretto in due riquadri scelti da noi e la loro differenza. Sorgenti e terremoti sono quelli del DISS e del CPTI15 (Mw 5,5 o più dal 1600).',
    script: 'scripts/build-stretto-data.mjs',
    copia: true,
  },
  {
    id: 'italia1456',
    titolo: '1456: i gradi d’intensità della scossa del 5 dicembre, luogo per luogo',
    articolo: '1456-italia-centro-meridionale',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV, https://doi.org/10.13127/CPTI/CPTI15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per la scossa del 5 dicembre 1456 e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. Epicentro e magnitudo sono del catalogo CPTI15. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-italia1456-data.mjs',
    copia: true,
  },
  {
    id: 'irpinia1930',
    titolo: '1930: i gradi d’intensità del terremoto del 23 luglio, luogo per luogo',
    articolo: '1930-irpinia-e-vulture',
    fonte: {
      nome: 'Locati M., Camassi R., Rovida A., Ercolani E., Bernardini F., Castelli V., Caracciolo C.H., Tertulliani A., Rossi A., Azzaro R., D’Amico S., Antonucci A. (2022). Database Macrosismico Italiano (DBMI15), versione 4.0 [Data set]. Istituto Nazionale di Geofisica e Vulcanologia (INGV), https://doi.org/10.13127/dbmi/dbmi15.4; Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV, https://doi.org/10.13127/CPTI/CPTI15.4',
      url: 'https://doi.org/10.13127/dbmi/dbmi15.4',
      licenza: 'CC BY 4.0 (DBMI15 e CPTI15); coste Natural Earth di pubblico dominio',
    },
    calcolo:
      'Prendiamo tutti i luoghi del DBMI15 per la scossa del 23 luglio 1930 e li raggruppiamo in classi di grado; chi non ha un numero sta in una classe a parte. Epicentro e magnitudo sono del catalogo CPTI15. Colori, classi e inquadratura sono nostri.',
    script: 'scripts/build-irpinia1930-data.mjs',
    copia: true,
  },
  {
    id: 'fibra',
    titolo: 'Etna, 2018: lo stesso terremoto su un cavo in fibra ottica e su un geofono',
    articolo: 'la-fibra-ottica-che-ascolta-i-terremoti',
    fonte: {
      nome: 'Jousset P., Currenti G., Chalari A., Tilmann F., Zuccarello L. (2022). Fibre-optic distributed acoustic sensing, seismological and infrasonic data set from Etna, Italy. GFZ Data Services, https://doi.org/10.14470/4A7563971328; catalogo dei terremoti INGV',
      url: 'https://doi.org/10.14470/4A7563971328',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Scarichiamo 25 secondi attorno a una scossa di magnitudo 2,2: tutti i punti del cavo e un geofono accanto. Teniamo le vibrazioni tra 2 e 15 hertz, un valore ogni 20 millisecondi, e portiamo ogni traccia alla stessa altezza massima. Il filtro e la scelta dei punti sono nostri.',
    script: 'scripts/build-fibra-data.mjs',
    copia: true,
  },
  {
    id: 'sequenza2009',
    titolo: 'L’Aquila: le scosse giorno per giorno prima del 6 aprile 2009',
    articolo: 'il-processo-grandi-rischi',
    fonte: {
      nome: 'Catalogo dei terremoti dell’Istituto Nazionale di Geofisica e Vulcanologia (INGV), servizio FDSN',
      url: 'https://terremoti.ingv.it/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Contiamo, giorno per giorno in ora UTC, tutte le scosse localizzate entro 30 km dall’Aquila dal 1° dicembre 2008 fino alla scossa principale del 6 aprile 2009 esclusa. Il periodo e il raggio li abbiamo scelti noi.',
    script: 'scripts/build-sequenza2009-data.mjs',
    copia: true,
  },
  {
    id: 'profondi',
    titolo: 'Le scosse sotto la Calabria e il Tirreno, viste in sezione',
    articolo: 'la-placca-che-sprofonda',
    fonte: {
      nome: 'Catalogo dei terremoti dell’Istituto Nazionale di Geofisica e Vulcanologia (INGV), servizio FDSN',
      url: 'https://terremoti.ingv.it/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Teniamo le scosse di magnitudo 2,5 o più dal 2006 al 2025 entro 80 km da una linea dal mar Ionio al Tirreno e le proiettiamo sulla linea. La linea, la fascia e la soglia le abbiamo scelte noi.',
    script: 'scripts/build-profondi-data.mjs',
    copia: true,
  },
  {
    id: 'indovinare',
    titolo: 'Indovinare a caso un terremoto in Italia',
    articolo: 'i-precursori-radon-animali-luci',
    fonte: {
      nome: 'Catalogo dei terremoti dell’Istituto Nazionale di Geofisica e Vulcanologia (INGV), servizio FDSN',
      url: 'https://terremoti.ingv.it/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Dividiamo il periodo 2006-2025 in finestre uguali e consecutive di 1, 7 e 30 giorni e contiamo quelle con almeno una scossa di magnitudo 4 o 5 in un rettangolo che contiene l’Italia.',
    script: 'scripts/build-indovinare-data.mjs',
    copia: true,
  },
  {
    id: 'case',
    titolo: 'Le case italiane: materiale ed epoca di costruzione',
    articolo: 'muratura-cemento-armato-edifici-storici',
    fonte: {
      nome: 'Istat, variabili censuarie del Censimento 2011',
      url: 'https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Sommiamo tutte le sezioni di censimento: edifici residenziali per materiale e per epoca di costruzione.',
    script: 'scripts/build-case-data.mjs',
    copia: true,
  },
  {
    id: 'haarp',
    titolo: 'HAARP e i terremoti: un paragone fra energie',
    articolo: 'haarp-e-le-armi-sismiche',
    fonte: {
      nome: 'HAARP, University of Alaska Fairbanks (potenza del trasmettitore); Kanamori (1977), Journal of Geophysical Research, 82, 2981 (energia)',
      url: 'https://haarp.gi.alaska.edu/faq',
      licenza: 'dati citati dalle fonti; calcolo nostro',
    },
    calcolo:
      'Dalla magnitudo momento ricaviamo l’energia delle onde sismiche (log10 E = 1,5 Mw + 4,8) e la dividiamo per 3,6 megawatt: è il tempo per cui il trasmettitore dovrebbe restare acceso a tutta potenza.',
    script: 'scripts/build-haarp-data.mjs',
    copia: true,
  },
  {
    id: 'bath',
    titolo: 'La replica più forte nelle sequenze italiane con scossa principale di magnitudo 5,5 o più (1960–2025)',
    articolo: 'repliche-e-sequenze',
    fonte: {
      nome: 'Lolli, B., Randazzo, D., Vannucci, G. & Gasperini, P. (2020). The Homogenized instRUmental Seismic catalog (HORUS) of Italy. INGV',
      url: 'https://doi.org/10.13127/HORUS',
      licenza: 'CC BY 4.0',
    },
    calcolo:
      'Scosse principali di magnitudo momento 5,5 o più sulla terraferma italiana; sequenze definite con le finestre di Gardner e Knopoff (1974). Per ognuna la replica più forte (magnitudo 4 o più) e la scossa più forte prima, nella stessa finestra.',
    script: 'scripts/build-bath-data.mjs',
    copia: true,
  },
  {
    id: 'forti-mappa',
    titolo: 'I terremoti di magnitudo 5,5 o più in Italia dal 1600 al 2020 (catalogo CPTI15)',
    articolo: 'perche-l-italia-trema',
    fonte: {
      nome: 'Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV',
      url: 'https://doi.org/10.13127/CPTI/CPTI15.4',
      licenza: 'CC BY 4.0',
    },
    calcolo: 'Abbiamo solo scelto i terremoti con magnitudo momento 5,5 o più, dal 1600 al 2020, con l’epicentro dentro il riquadro della mappa.',
    script: 'scripts/build-forti-mappa-data.mjs',
    copia: true,
  },
  {
    id: 'gr-italia',
    titolo: 'Terremoti del 2025 contati per magnitudo',
    articolo: 'tante-piccole-poche-grandi',
    fonte: INGV_FDSN,
    calcolo: 'Calcolo da manuale: valore b con il metodo di Aki e Utsu e magnitudo di completezza con la massima curvatura (più 0,2).',
    script: 'scripts/build-learn-data.mjs',
    copia: true,
  },
  {
    id: 'faglie',
    titolo: 'Meccanismi focali dei terremoti di magnitudo 3,5 o più, 2006–2025',
    articolo: 'le-faglie',
    fonte: INGV_FDSN,
    calcolo: 'Il tipo di faglia viene dall’angolo di scorrimento (rake), con la convenzione di Aki e Richards. Le coste della mappa sono di Natural Earth (pubblico dominio).',
    script: 'scripts/build-fault-data.mjs',
    copia: true,
  },
  {
    id: 'cpti15',
    titolo: 'I terremoti più forti della storia d’Italia',
    articolo: 'grandi-terremoti-della-storia',
    fonte: {
      nome: 'Rovida, A., Locati, M., Camassi, R., Lolli, B., Gasperini, P. & Antonucci, A. (2022). Catalogo Parametrico dei Terremoti Italiani (CPTI15), versione 4.0. INGV',
      url: 'https://doi.org/10.13127/CPTI/CPTI15.4',
      licenza: 'CC BY 4.0, citazione obbligatoria',
    },
    script: 'scripts/build-history-data.py',
    copia: true,
  },
  {
    id: 'crolli',
    titolo: 'Danni agli edifici e curve di fragilità',
    articolo: 'perche-gli-edifici-crollano',
    fonte: {
      nome: 'Sei studi pubblicati sul Bulletin of Earthquake Engineering (2019–2022), elencati in fondo all’articolo',
      url: 'https://doi.org/10.1007/s10518-021-01248-0',
      licenza: 'quelle degli studi',
    },
    calcolo: 'I numeri sono trascritti a mano dagli studi, con la fonte accanto a ogni valore; noi abbiamo solo ridisegnato le curve con i loro parametri. Per usarli, vai agli studi.',
    script: 'scripts/build-crolli-data.mjs',
    copia: false,
  },
];

/** Una data di download: una stringa ISO, o una per fonte ({ fdsn: '…', horus: '…' }). */
export type Downloaded = string | Record<string, string> | null;

/** L'anno del download più recente tra le raccolte: è l'anno della citazione. */
export function latestYear(dates: Downloaded[]): number {
  const all = dates.flatMap((d) => (d === null ? [] : typeof d === 'string' ? [d] : Object.values(d)));
  return Math.max(...all.map((d) => Number(d.slice(0, 4))));
}

/** La citazione del pacchetto: con il DOI quando c'è, altrimenti con l'indirizzo della pagina. */
export function citationOf(year: number, site: string): string {
  return `${OPEN_DATA.autore} (${year}). ${OPEN_DATA.titolo}, versione ${OPEN_DATA.versione} [Data set]. ${OPEN_DATA.doi ?? `${site}/dati`}`;
}

/** La raccolta (con elaborazione nostra o estratto) che usa un articolo, se c'è: per il link «Scarica i dati». */
export function dataForArticle(slug: string): { id: string } | undefined {
  return ANALYSES.find((a) => a.articolo === slug) ?? EXTRACTS.find((e) => e.articolo === slug && e.copia);
}
