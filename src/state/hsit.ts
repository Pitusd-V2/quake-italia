import { useQuery } from '@tanstack/react-query';
import { fetchHsitRisposte } from '../lib/hsit';
import type { Quake } from '../lib/types';

/** Nelle prime 24 ore le risposte arrivano di continuo: le rileggiamo ogni 5 minuti. Dopo, una volta basta. */
const AGGIORNA_MS = 5 * 60_000;
const FRESCA_MS = 24 * 3600_000;

/**
 * Le risposte ai questionari «Hai Sentito Il Terremoto?» per una scossa (vedi lib/hsit.ts). Una sola richiesta per
 * scheda: la scheda e il riquadro «Così si è sentita» leggono la stessa.
 */
export function useHsitRisposte(quake: Pick<Quake, 'id' | 'time'> | null) {
  const fresca = !!quake && Date.now() - quake.time.getTime() < FRESCA_MS;
  return useQuery({
    queryKey: ['hsit', quake?.id],
    queryFn: ({ signal }) => fetchHsitRisposte(quake!.id, signal),
    enabled: !!quake,
    staleTime: fresca ? AGGIORNA_MS - 30_000 : 60 * 60_000,
    refetchInterval: fresca ? AGGIORNA_MS : false,
    refetchIntervalInBackground: false,
    retry: 1,
  });
}
