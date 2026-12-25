import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToEvents } from './api';
import { eventKeys } from './hooks';

export function useEventsRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, eventKeys.all, subscribeToEvents);
}
