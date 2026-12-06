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
