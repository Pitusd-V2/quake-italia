# Aggiornare «La situazione» e il diario

Il riquadro «La situazione» (oggi solo nell’articolo sui Campi Flegrei) mostra i numeri dell’ultimo bollettino mensile
dell’Osservatorio Vesuviano. La versione breve, con i numeri segnati `breve: true`, compare anche nella scheda dei
terremoti dei Campi Flegrei, in «Il mio comune» e nella pagina iniziale di chi abita lì.

## Quando

Ogni mercoledì il controllo «Bollettini» su GitHub (`.github/workflows/bollettini.yml`) guarda se l’Osservatorio ha
pubblicato un bollettino mensile più nuovo. Se sì, apre una segnalazione: arriva per email, con il link al PDF.
Si può avviare anche a mano: GitHub → Actions → Bollettini → Run workflow. In locale: `node scripts/check-bulletins.mjs`.

Se un mese salta, il sito non mostra dati vecchi come se fossero nuovi: dopo 45 giorni dalla pubblicazione del
bollettino (`giorniValidita`) scrive da solo che potrebbero esserci numeri più nuovi, con il link ai bollettini ufficiali.

## Come (circa 15 minuti)

1. Chiedi a Claude: «È uscito il bollettino di … dei Campi Flegrei: aggiorna La situazione».
2. Claude legge il PDF per intero e prepara i numeri nuovi in `contenuti/articoli/campi-flegrei.mdx`, campo
   `situazione`: `periodo`, `url`, `pubblicato`, `letto`, i `dati` con la pagina del bollettino, la `valutazione`
   citata alla lettera. Aggiorna anche la fonte del bollettino tra le `fonti`.
3. Se nel bollettino c’è un **fatto importante**, si aggiunge una voce in cima al `diario`, con la sua fonte: cambio del
   livello di allerta, scossa più forte di quelle viste finora, cambio netto della velocità del suolo, studi importanti,
   cambi dei piani della Protezione Civile. Il normale aggiornamento mensile **non** è una voce del diario.
4. Se un fatto importante cambia quello che dice il testo (per esempio «la scossa più forte finora»), si corregge anche
   il testo, e se serve l’elenco in `src/learn/cfEvents.ts`.
5. Leggi le modifiche nell’anteprima, poi commit e push.

La build controlla che ogni numero abbia voce e valore, che il diario vada dal fatto più recente al più vecchio e che
ogni link del riquadro e del diario sia anche tra le fonti dell’articolo (così finisce nei crediti).
