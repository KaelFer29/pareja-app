import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToPet } from './api';
import { petKeys } from './hooks';

export function usePetRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, petKeys.all, subscribeToPet);
}
