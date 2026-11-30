/** Com'è fatto un articolo di «Capire» (i dati in cima ai file contenuti/articoli/*.mdx). Solo tipi. */

export interface Fonte {
  testo: string;
  url?: string;
}

export interface Revisione {
  nome: string;
  ruolo: string;
  data: string;
}

/** Un numero del riquadro «La situazione», copiato da un bollettino ufficiale. */
export interface DatoSituazione {
  voce: string;
  valore: string;
  nota?: string;
  /** La pagina del bollettino dove si legge, per chi vuole controllare. */
  pagina?: number;
  /** Da mostrare anche nella versione breve (scheda di un terremoto, «Il mio comune», pagina iniziale): al massimo 4. */
  breve?: boolean;
}

/**
 * «La situazione»: i numeri che cambiano ogni mese (articoli su fenomeni in corso, come i Campi Flegrei), tenuti in un
 * solo posto e presi da un solo bollettino ufficiale. Il testo dell'articolo spiega; il riquadro dà i numeri del momento.
 */
export interface Situazione {
  /** Il bollettino da cui vengono i numeri, per esteso. */
  bollettino: string;
  /** Il periodo che il bollettino descrive, in breve: «ottobre 2026». */
  periodo: string;
  url: string;
  /** Il giorno in cui l'ente ha pubblicato il bollettino (AAAA-MM-GG). */
  pubblicato: string;
  /** Il giorno in cui l'abbiamo letto e riportato qui (AAAA-MM-GG): è la data dell'aggiornamento. */
  letto: string;
  /** La pagina con l'elenco dei bollettini: il sito ci rimanda se i numeri sono vecchi. */
  elenco: string;
  /** Dopo quanti giorni dalla pubblicazione il sito avvisa che potrebbe esserci un bollettino più nuovo. */
  giorniValidita: number;
  dati: DatoSituazione[];
  /** La valutazione dell'ente, citata alla lettera. */
  valutazione?: { testo: string; pagina?: number };
}

/** Una voce del diario: un fatto importante, con la sua fonte ufficiale. Non una notizia di ogni giorno. */
export interface VoceDiario {
  /** Il giorno del fatto (AAAA-MM-GG). */
  data: string;
  testo: string;
  fonte: { testo: string; url: string };
}

export interface ArticleData {
  slug: string;
  titolo: string;
  sottotitolo: string;
  /** La domanda che le persone si fanno davvero e a cui l'articolo risponde: è il suo «ingresso» negli elenchi. */
  domanda: string;
  percorso: string;
  ordine: number;
  minuti: number;
  /** Data (AAAA-MM-GG) in cui l'articolo è stato scritto: quella del primo salvataggio nella storia del progetto (git). */
  scritto: string;
  /** Data (AAAA-MM-GG) dell'ultimo controllo a mano delle affermazioni sulle fonti. */
  verificato: string;
  /** Solo se un esperto esterno ha davvero rivisto l'articolo. */
  revisione?: Revisione;
  correlati: string[];
  paroleChiave: string[];
  riassuntoTitolo?: string;
  riassunto: string[];
  glossario: { termine: string; definizione: string }[];
  fonti: Fonte[];
  notaDati?: string;
  situazione?: Situazione;
  /** Dal fatto più recente al più vecchio. */
  diario?: VoceDiario[];
}

/** Quello che sta nel pacchetto principale dell'app: solo il necessario per elenchi, ricerca e Google. */
export type ArticleCard = Pick<
  ArticleData,
  'slug' | 'titolo' | 'sottotitolo' | 'domanda' | 'percorso' | 'ordine' | 'minuti' | 'scritto' | 'verificato' | 'revisione' | 'correlati' | 'paroleChiave'
> & {
  /** Le parti degli articoli «a strati», con i minuti di lettura di ognuna (calcolati al build). Vuoto per gli altri. */
  parti: Parte[];
  /** L'ultimo aggiornamento vero dei contenuti (riquadro «La situazione» o diario), se l'articolo ne ha. */
  aggiornato?: string;
  /** I numeri del riquadro, anche nel catalogo leggero: le altre pagine ne mostrano una versione breve. */
  situazione?: Situazione;
};

export interface Parte {
  n: number;
  /** «La storia», «Cosa dicono i dati», «Per chi vuole andare a fondo». */
  kicker: string;
  titolo: string;
  minuti: number;
}

/** Un pezzo del testo di un articolo, per la ricerca: il titolo del paragrafo e le sue frasi. */
export interface Sezione {
  titolo: string | null;
  /** La parte dell'articolo «a strati» a cui appartiene (La storia, Cosa dicono i dati…). */
  parte: string | null;
  testo: string;
}

/** Il testo di un articolo, come lo vede la ricerca (creato al build, scaricato solo quando si cerca). */
export interface ArticleText {
  slug: string;
  riassunto: string[];
  sezioni: Sezione[];
}

/** Una parola del glossario generale: la stessa parola può essere spiegata in più articoli. */
export interface GlossaryEntry {
  /** Per l'indirizzo: /capire/glossario#faglia-normale */
  id: string;
  termine: string;
  voci: { slug: string; definizione: string }[];
}
