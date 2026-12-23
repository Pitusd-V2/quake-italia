/**
 * Registro pubblico delle correzioni importanti agli articoli e alle pagine informative (mostrato in /come-scriviamo).
 * Regola: gli errori non si cancellano di nascosto. Si aggiunge una voce qui, con la data, in cima all'elenco.
 */
export interface Correzione {
  /** AAAA-MM-GG */
  data: string;
  pagina: string;
  /** Indirizzo della pagina corretta. */
  link: string;
  prima: string;
  ora: string;
}

export const CORREZIONI: Correzione[] = [
  {
    data: '2026-12-23',
    pagina: 'Terremoti e vulcani',
    link: '/capire/terremoti-e-vulcani',
    prima: 'Diceva che per Ischia il livello di allerta è in preparazione.',
    ora: 'La pagina della Protezione Civile su Ischia indica il verde; altre sue pagine dicono che i livelli specifici per l’isola sono ancora in preparazione.',
  },
  {
    data: '2026-12-23',
    pagina: 'Frane e terremoti',
    link: '/capire/frane-e-terremoti',
    prima: 'Diceva che dopo il terremoto della Calabria del 1783 partì «la prima missione scientifica» per rilevare i danni.',
    ora: 'Partì una delle prime: il catalogo dell’INGV (CFTI5Med) la presenta come uno dei primi esempi.',
  },
  {
    data: '2026-12-23',
    pagina: 'Le faglie: come si rompe la crosta',
    link: '/capire/le-faglie',
    prima: 'Dava per certo che il terremoto della Calabria del 1783 avesse rotto la superficie lungo la faglia.',
    ora: 'L’interpretazione è discussa: i diversi modelli sono in «1783, la Calabria».',
  },
  {
    data: '2026-12-23',
    pagina: 'Il mio comune',
    link: '/il-mio-comune',
    prima: 'Diceva che ogni Comune ha un piano di protezione civile.',
    ora: 'Ogni Comune deve averne uno. A settembre 2024 non lo avevano 313 Comuni su 7.898 (Dipartimento della Protezione Civile).',
  },
  {
    data: '2026-12-23',
    pagina: 'Il «mal da terremoto»',
    link: '/capire/mal-da-terremoto',
    prima: 'Diceva che chi si sentiva in ansia aveva circa il triplo delle probabilità di provare il mal da terremoto.',
    ora: 'Lo studio (Miwa e altri, 2021) dà un odds ratio di circa 3. Lo ha provato il 42% delle persone: con un disturbo così comune non vuol dire probabilità tripla, la differenza è più piccola.',
  },
  {
    data: '2026-12-22',
    pagina: 'Le zone sismiche, spiegate',
    link: '/capire/le-zone-sismiche',
    prima: 'Diceva che a San Giuliano di Puglia, il 31 ottobre 2002, crollò un solo edificio, la scuola.',
    ora: 'Crollò l’edificio delle elementari e delle medie, e i giudici accertarono in paese altri due crolli totali, di edifici già in cattive condizioni.',
  },
  {
    data: '2026-12-12',
    pagina: 'Frane e terremoti',
    link: '/capire/frane-e-terremoti',
    prima: 'Diceva che a Scilla, il 6 febbraio 1783, l’onda di tsunami uccise «quasi 1.500 persone».',
    ora: 'Più di 1.500 persone, come scrivono Graziani, Maramai e Tinti (2006) nella revisione dei maremoti calabresi del 1783–1784.',
  },
  {
    data: '2026-12-12',
    pagina: 'Terremoti e vulcani',
    link: '/capire/terremoti-e-vulcani',
    prima: 'Diceva che a Stromboli l’ultimo maremoto è stato quello del 2002.',
    ora: 'Quello del 2002 è l’ultimo grande. Il 4 dicembre 2022 un flusso piroclastico entrato in mare ne ha generato uno piccolo, senza danni (Centro Allerta Tsunami dell’INGV).',
  },
  {
    data: '2026-12-08',
    pagina: 'Quando il terreno diventa liquido',
    link: '/capire/quando-il-terreno-diventa-liquido',
    prima: 'Diceva che nel catalogo CEDIT della Sapienza le liquefazioni sono «circa il 18%» degli effetti al suolo, senza dire di quale versione.',
    ora: 'Il 18% è della versione del 2014. Dopo l’aggiornamento del 2017, con la sequenza dell’Italia centrale, sono circa l’11% (Martino 2017).',
  },
  {
    data: '2026-12-08',
    pagina: 'Magnitudo e intensità: perché la stessa scossa fa effetti diversi',
    link: '/capire/magnitudo-e-intensita',
    prima: 'Diceva che gli effetti sulla natura, come frane e spaccature del terreno, «sono poco affidabili e servono solo come conferma», senza distinguere tra le scale.',
    ora: 'Vale per le scale MCS ed EMS-98. La scala ESI 2007, usata dall’ISPRA, è fatta per questi effetti: dal grado 8 al 10 caratterizzano l’intensità, per i gradi 11 e 12 sono lo strumento più affidabile.',
  },
  {
    data: '2026-12-08',
    pagina: 'Quanto dura un terremoto? e Cos’è un terremoto',
    link: '/capire/quanto-dura-un-terremoto',
    prima: 'Davano al terremoto dell’Irpinia del 1980 magnitudo 6,9, mentre gli altri articoli e le mappe del sito usano 6,8.',
    ora: 'Magnitudo momento 6,8 del catalogo CPTI15 dell’INGV, come nel resto del sito; si dice che altri studi danno 6,9.',
  },
  {
    data: '2026-12-06',
    pagina: 'Foreshock: le scosse che si riconoscono solo dopo',
    link: '/capire/foreshock',
    prima: 'Diceva che la sequenza del Pollino «si esaurì nel maggio 2013».',
    ora: 'Il maggio 2013 è la fine della parte principale secondo il metodo che l’INGV usa per delimitare le sequenze. Lo sciame nel suo insieme, iniziato nel 2010, è andato avanti più debole fino al 2014 (INGV, Speciale 2014).',
  },
  {
    data: '2026-12-06',
    pagina: 'Repliche e sequenze',
    link: '/capire/repliche-e-sequenze',
    prima: 'Diceva che lo sciame del Pollino, iniziato nell’ottobre 2010, «era ancora in corso nel 2015».',
    ora: 'Lo sciame è andato avanti dal 2010 al 2014. Lo studio citato, che lo diceva ancora in corso, era stato scritto nel 2014 con dati fino a marzo di quell’anno.',
  },
  {
    data: '2026-12-05',
    pagina: 'Campi Flegrei: la caldera che respira',
    link: '/capire/campi-flegrei',
    prima:
      'Diceva (anche nella correzione del 31 ottobre 2026) che il livello giallo è «diviso in due fasi» e che la fase 2 si chiama «disequilibrio medio»; il diario attribuiva queste frasi ad AGI, che non le scrive.',
    ora: 'Il livello è giallo, con lo stato del vulcano a «disequilibrio medio»; la «fase 2 di attenzione» è la fase operativa della protezione civile, non una parte del livello. Fonte del diario: la linea del tempo della Protezione Civile.',
  },
  {
    data: '2026-10-31',
    pagina: 'Campi Flegrei: la caldera che respira',
    link: '/capire/campi-flegrei',
    prima: 'Diceva che «a oggi non ci sono evidenze di risalita di magma».',
    ora:
      'Studi recenti, citati anche dall’Osservatorio Vesuviano, indicano magma in movimento intorno ai 4–8 km di profondità. L’articolo ora lo spiega, insieme al fatto che l’Osservatorio, nel bollettino di settembre 2026, non vede elementi che suggeriscano cambiamenti significativi a breve termine.',
  },
  {
    data: '2026-10-31',
    pagina: 'Campi Flegrei: la caldera che respira',
    link: '/capire/campi-flegrei',
    prima: 'Diceva che da novembre 2025 era stata adottata «la fase di attenzione»; sui gas citava solo il valore di CO₂, senza la tendenza.',
    ora: 'Precisato che il livello giallo è diviso in due fasi ed è in vigore la «fase 2». Precisato che il flusso di CO₂ di settembre 2026 è tra i più bassi degli ultimi mesi, pur restando elevato.',
  },
  {
    data: '2026-10-31',
    pagina: 'Il mio comune',
    link: '/il-mio-comune',
    prima: 'Diceva che la zona sismica «serve a decidere come vanno costruiti gli edifici».',
    ora: 'Dal 2009 non è più così: per progettare si usa la pericolosità calcolata punto per punto (Norme Tecniche per le Costruzioni). La zona serve a Regione e Genio civile per pianificare e controllare il territorio.',
  },
];
