import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToPlaces } from './api';
import { placeKeys } from './hooks';

export function usePlacesRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, placeKeys.all, subscribeToPlaces);
}
