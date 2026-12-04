/**
 * Numeri della figura «Le stesse zone, più volte» (articolo «I grandi terremoti della storia d’Italia»).
 * Dati: i terremoti di magnitudo momento 6 o più del catalogo CPTI15 dal 1600 al 2020
 * (src/data/learn/forti-mappa.json, da scripts/build-forti-mappa-data.mjs). Il catalogo è completo per questa soglia
 * dal 1620 circa (Rovida e altri, 2020).
 *
 * L’unica scelta nostra è raggruppare le «aree epicentrali» del catalogo in sette grandi zone: l’elenco qui sotto
 * dice dove va ciascuna. Le tre aree fuori dall’Italia (Carinzia, costa croata, Vallese) restano fuori.
 */
import forti from '../../data/learn/forti-mappa.json';

export const SOGLIA_ZONE = 6;

export const ZONE_STORICHE: { nome: string; aree: string[] }[] = [
  {
    nome: 'Alpi orientali e Prealpi venete',
    aree: ['Friuli', 'Carnia', 'Alpago Cansiglio', 'Asolano'],
  },
  {
    nome: 'Nord e Appennino settentrionale',
    aree: ['Liguria occidentale', 'Pianura emiliana', 'Faentino', 'Appennino forlivese', 'Mugello', 'Garfagnana', 'Colline Pisane'],
  },
  {
    nome: 'Appennino centrale',
    aree: [
      'Valnerina',
      'Aquilano',
      'Monti della Laga',
      'Marsica',
      'Maiella',
      'Appennino umbro-marchigiano',
      'Appennino marchigiano',
      'Fabrianese',
      'Valle Umbra',
      'Cagliese',
      'Sorano',
    ],
  },
  {
    nome: 'Appennino meridionale',
    aree: ['Irpinia', 'Irpinia-Basilicata', 'Sannio', 'Sannio-Irpinia', 'Molise', 'Basilicata', 'Vulture'],
  },
  {
    nome: 'Puglia',
    aree: ['Gargano', 'Capitanata', 'Tavoliere delle Puglie', 'Ionio settentrionale'],
  },
  {
    nome: 'Calabria e Stretto di Messina',
    aree: ['Calabria centrale', 'Calabria meridionale', 'Calabria settentrionale', 'Cosentino', 'Crotonese', 'Stretto di Messina'],
  },
  {
    nome: 'Sicilia',
    aree: ['Sicilia sud-orientale', 'Catanese', 'Golfo di Patti', 'Valle del Belice'],
  },
];

/** Aree del catalogo fuori dall’Italia: non entrano in nessuna zona. */
export const FUORI_ITALIA = ['Carinthia, Villach', 'Costa croata settentrionale', 'Vallese, Stalden-Visp'];

export interface EventoZona {
  anno: number;
  mese: number | null;
  giorno: number | null;
  area: string;
  mw: number;
}

const eventi = (forti.eventi as EventoZona[]).filter((e) => e.mw >= SOGLIA_ZONE);

/** Aree con terremoti di magnitudo 6 o più che non stanno in nessuna zona né tra quelle straniere (deve essere vuoto). */
export const areeSenzaZona = [...new Set(eventi.map((e) => e.area))].filter(
  (a) => !FUORI_ITALIA.includes(a) && !ZONE_STORICHE.some((z) => z.aree.includes(a)),
);

export const righeZone = ZONE_STORICHE.map((z) => ({
  nome: z.nome,
  eventi: eventi.filter((e) => z.aree.includes(e.area)).sort((a, b) => a.anno - b.anno),
}));

export const totaleZone = righeZone.reduce((n, r) => n + r.eventi.length, 0);
export const totaleFuori = eventi.filter((e) => FUORI_ITALIA.includes(e.area)).length;
export const anniZone = forti.anni as [number, number];
