/**
 * Difese sui dati che arrivano da fuori (INGV, Photon, barra degli indirizzi, localStorage).
 *
 * React mostra già i testi come testo (niente HTML eseguito), ma qui andiamo oltre:
 * se un servizio esterno venisse manomesso, non deve riuscire a farci mostrare
 * link, testi lunghissimi, caratteri invisibili o testo "girato" per ingannare.
 */

// Caratteri di controllo, invisibili (zero-width) e di direzione del testo (usati per mascherare link).
const BAD_CHARS = /[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁠-⁩﻿]/g;
// Indirizzi web dentro a un testo che dovrebbe essere solo un nome di luogo.
const URL_LIKE = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|net|org|io|xyz|top|ru|cn|info|biz|link|click)\b\S*/gi;

/** Testo pulito, senza link, di lunghezza massima `max`. */
export function cleanText(value: unknown, max = 120): string {
  if (value == null) return '';
  return String(value)
    .normalize('NFC')
    .replace(BAD_CHARS, '')
    // Pezzi di HTML: React non li eseguirebbe comunque, ma un nome di luogo non li contiene mai.
    .replace(/<[^>]*>?/g, '')
    .replace(/[<>]/g, '')
    .replace(URL_LIKE, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Identificativi degli eventi: solo lettere, numeri, "-" e "_". */
export const isSafeId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(id);

export const inRange = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;

export const isLat = (n: number) => inRange(n, -90, 90);
export const isLon = (n: number) => inRange(n, -180, 180);

/**
 * Gli unici siti verso cui Quake Italia mette link. Un link verso un altro dominio
 * (o non https) non viene mostrato come link: è una rete di sicurezza contro errori o manomissioni.
 */
export const ALLOWED_LINK_HOSTS = new Set([
  'terremoti.ingv.it',
  'webservices.ingv.it',
  'ingvterremoti.com',
  'catalogo.beniculturali.it',
  'whc.unesco.org',
  'www.treccani.it',
  'www.witpress.com',
  'emidius.mi.ingv.it',
  'www.hsit.it',
  'rischi.protezionecivile.gov.it',
  'iononrischio.protezionecivile.it',
  'www.it-alert.gov.it',
  'presidenza.governo.it',
  'creativecommons.org',
  'openfreemap.org',
  'www.openmaptiles.org',
  'www.openstreetmap.org',
  'eclipse.gsfc.nasa.gov',
  'oceanservice.noaa.gov',
  'e5k.github.io',
  'pubs.usgs.gov',
  'radiocarbon.arch.ox.ac.uk',
  'photon.komoot.io',
  'www.google.com',
  // Pagine legali (privacy)
  'www.garanteprivacy.it',
  'eur-lex.europa.eu',
  'www.ingv.it',
  'www.komoot.com',
  'www.cloudflare.com',
  'policies.google.com',
  'www.netlify.com',
  'docs.github.com',
  // Fonti di «Capire i terremoti»
  'www.usgs.gov',
  'doi.org',
  'dfm.ingv.it',
  'zonesismiche.mi.ingv.it',
  'www.earth-prints.org',
  // Fonti degli articoli su storia e vulcani
  'www.ov.ingv.it',
  'www.ct.ingv.it',
  'storing.ingv.it',
  'cfti.ingv.it',
  'collane-editoriali.ingv.it',
  'servizio-nazionale.protezionecivile.gov.it',
  'iononrischio.protezionecivile.gov.it',
  // Fonti della pagina «La casa ha dei danni»
  'www.protezionecivile.gov.it',
  'emergenze.protezionecivile.gov.it',
  'domande-risposte.protezionecivile.gov.it',
  // Fonti della pagina «È vero?»
  'www.ilpost.it',
  'www.focus.it',
  // Fonte dei paragoni «Così si è sentita» (scala EMS-98)
  'quakes.bgs.ac.uk',
  // Fonti di «Esiste il tempo da terremoto?» (testi antichi, giornale con l'intervista INGV, dati meteo)
  'classics.mit.edu',
  'www.perseus.tufts.edu',
  'www.lanazione.it',
  'open-meteo.com',
  'archive-api.open-meteo.com',
  // Fonte di «Il mal da terremoto» (segni dell'ictus)
  'www.issalute.it',
  // Fonte dell'articolo sui Campi Flegrei (fase 2 dell'allerta gialla)
  'www.agi.it',
  // Fonte di «Come l’INGV trova un terremoto» (scheda didattica dell'INGV di Pisa)
  'www.pi.ingv.it',
  // Fonte di «Le scosse nascoste» (rivista scientifica Seismica)
  'seismica.library.mcgill.ca',
  // Fonte di «Le faglie» (ITHACA, catalogo delle faglie capaci dell'ISPRA)
  'www.isprambiente.gov.it',
  // Fonti di «Le faglie attive d’Italia»: ITHACA 2.0 (pagina e guida dell'ISPRA) e servizio WFS del DISS
  'ithaca.isprambiente.it',
  'sgi.isprambiente.it',
  'services.seismofaults.eu',
  // Fonti di «La mappa di pericolosità»: Nature Italy (cronaca scientifica), abstract del convegno GNGTS, notizia sulla nuova mappa
  'www.nature.com',
  'gngts.ogs.it',
  'www.ilmeteo.net',
  // Fonti di «Effetti di sito», «Le zone sismiche» e «Magnitudo e intensità»: norme, atti ufficiali, rivista, dati
  'www.gazzettaufficiale.it',
  'www.normattiva.it',
  'sisma2016.gov.it',
  'www.regione.toscana.it',
  'demo.istat.it',
  'amq.aiqua.it',
  'e.hsit.it',
  // Fonti di «Cosa fare»: Protezione Civile (pagina sul rischio sismico), Vigili del Fuoco (Ministero dell'Interno), 112
  'rischi.protezionecivile.it',
  'www.interno.gov.it',
  'www.areu.lombardia.it',
  // Fonti di «Perché gli edifici crollano» e «Casa antisismica»: rivista, ISTAT, Ministero, ReLUIS
  'bgo.ogs.it',
  'esploradati.istat.it',
  'www.mit.gov.it',
  'www.reluis.it',
  'www.casaitalia.governo.it',
  'www.fiscooggi.it',
  'www.efficienzaenergetica.enea.it',
  // Fonti di «IT-alert»: Centro Allerta Tsunami, standard europeo, cronaca, guida di Android
  'cat.ingv.it',
  'www.etsi.org',
  'www.ansa.it',
  'support.google.com',
  'blog.google',
  'www.jma.go.jp',
  'pmc.ncbi.nlm.nih.gov',
  'web.archive.org',
  'www.civildefence.govt.nz',
  'www.earthquakecountry.org',
  'www.gns.cri.nz',
  'www.jsee.ir',
  'www.ign.es',
  'earthquake.usgs.gov',
  'scardec.projects.sismo.ipgp.fr',
  'nehrpsearch.nist.gov',
  'ambiente.regione.emilia-romagna.it',
  'earthquake.alaska.edu',
  'sigecweb.beniculturali.it',
  'www.aps.org',
  'www.iris.edu',
  // Fonti di «Si possono prevedere i terremoti?» (processo dell’Aquila, intelligenza artificiale)
  'eos.org',
  'www.aaas.org',
  'physicstoday.aip.org',
  'news.utexas.edu',
  // Fonte di «Cos’è un terremoto»: il rapporto di Reid del 1910, scansionato
  'archive.org',
  // Fonte di «Allerta precoce»: le pagine dei convegni INGV
  'istituto.ingv.it',
  // Fonte di «Tante piccole, poche grandi»: l'archivio dell'Università di Hokkaido (Utsu 1972)
  'hdl.handle.net',
  // Fonti di «Frane e terremoti»: riassunto EGU, rivista della Sapienza, CNR-IRPI, IdroGEO dell'ISPRA
  'meetingorganizer.copernicus.org',
  'rosa.uniroma1.it',
  'www.irpi.cnr.it',
  'idrogeo.isprambiente.it',
  // Fonte di «Tsunami nel Mediterraneo»: il programma tsunami dell'IOC-UNESCO
  'tsunami.ioc.unesco.org',
  // Fonte di «L’Appennino che si allarga»: il DISS dell'INGV (come stima la magnitudo massima)
  'diss.ingv.it',
  // Fonti di «Le faglie nascoste sotto la Pianura Padana»: il rapporto ICHESE (copia della Regione) e la relazione INGV su Cavone
  'mappegis.regione.emilia-romagna.it',
  'cms.ingv.it',
  // Il codice aperto del sito
  'github.com',
  'www.gnu.org',
  // Fonti di «1968, il Belice»: atti di Camera e Senato, Regione Siciliana, Fondazione Burri
  'www.parlamento.it',
  'leg13.camera.it',
  'www.regione.sicilia.it',
  'fondazioneburri.org',
  // Fonti di «1976, il Friuli»
  'documenti.camera.it',
  'openarchive.icomos.org',
  'www.consiglio.regione.fvg.it',
  'www.ogs.it',
  'lexview-int.regione.fvg.it',
  // Fonti di «1980, l’Irpinia»: Vigili del Fuoco e resoconti della Camera
  'www.vigilfuoco.it',
  'legislature.camera.it',
  // Fonti di «2002, Molise»
  'territorio.regione.emilia-romagna.it',
  'www.certifico.com',
  'www.istruzione.it',
  'reggiocalabria.ance.it',
  'www.camera.it',
  'ricerca.unich.it',
  // Fonti di «2012, l’Emilia»
  'www.regione.emilia-romagna.it',
  'politicheterritoriali.regione.emilia-romagna.it',
  'salute.regione.emilia-romagna.it',
  // Fonti di «2009, L’Aquila»
  'emergeo.ingv.it',
  // Fonti di «Il Vesuvio: cosa prevede il piano di emergenza»
  'mappe.protezionecivile.gov.it',
  'www.regione.piemonte.it',
  // Fonti di «L’Etna: i terremoti dei fianchi»
  'areaetnea-api.municipiumapp.it',
  'commissariosismaareaetnea.it',
  'ingvvulcani.com',
  // Fonti di «Satelliti e GPS»
  'sentiwiki.copernicus.eu',
  'land.copernicus.eu',
  // Fonti di «Anziani e persone con disabilità»
  'www.regione.marche.it',
  'civil-protection-knowledge-network.europa.eu',
  'www.dinf.ne.jp',
  'www.ready.gov',
  // Fonti di «Paura, ansia e sonno dopo un terremoto»
  'www.epicentro.iss.it',
  'www.who.int',
  'www.nice.org.uk',
  // «Come parlare di terremoti ai bambini» (n. 80)
  '114.it',
  'psychiatry.uw.edu',
  's3-www.savethechildren.it',
  'www.cdc.gov',
  'www.healthychildren.org',
  'www.iononrischio.gov.it',
  'www.nctsn.org',
  'iris.unimore.it',
  'www.rcpsych.ac.uk',
  'www.unhcr.org',
  // Fonti di «Il piano di protezione civile del tuo Comune»
  'amministrazionetrasparente.comune.fi.it',
  'www.comune.pozzuoli.na.it',
  // Fonti di «1783, la Calabria»: Lyell scansionato (Università dello Utah), riassunto di uno studio, rivista di conservazione
  'collections.lib.utah.edu',
  'ideas.repec.org',
  'ijcs.ro',
  // Fonti di «1997, Umbria e Marche»: Regione Umbria, rivista DigItalia sul restauro, cronaca
  'consiglio.regione.umbria.it',
  'digitalia.cultura.gov.it',
  'www.ewtnnews.com',
  'www.theartnewspaper.com',
  // Fonti di «L’assicurazione contro i terremoti»: Ministero delle Imprese, Governo, IVASS, Agenzia delle Entrate
  'www.mimit.gov.it',
  'www.governo.it',
  'www.ivass.it',
  'www.agenziaentrate.gov.it',
  // Fonti di «HAARP e le armi sismiche» e «Lo Stretto di Messina»
  'en.wikisource.org',
  'fullfact.org',
  'haarp.gi.alaska.edu',
  'patents.google.com',
  'treaties.un.org',
  'www.itu.int',
  'www.popsci.com',
  'www.protezionecivilesicilia.it',
  // Il processo «Grandi Rischi»: sentenze e studi
  'pure.iiasa.ac.at',
  'ricerca.univaq.it',
  'www.giurisprudenzapenale.com',
  'www.questionegiustizia.it',
  // Muratura e cemento armato: censimento e rapporto EEFIT
  'www.istat.it',
  'www.istructe.org',
  // Radon e salute: Istituto Superiore di Sanità
  'www.iss.it',
  // Previsione operativa: Centro Pericolosità Sismica, GeoNet, Scienza in rete
  'cps.ingv.it',
  'www.geonet.org.nz',
  'www.scienzainrete.it',
]);

export function isAllowedLink(href: string): boolean {
  try {
    const u = new URL(href);
    return u.protocol === 'https:' && ALLOWED_LINK_HOSTS.has(u.hostname) && !u.username && !u.password;
  } catch {
    return false;
  }
}
