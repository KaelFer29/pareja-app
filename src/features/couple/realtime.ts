import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToCoupleChanges } from './api';
import { coupleKeys } from './hooks';

export function useCoupleRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, coupleKeys.all, subscribeToCoupleChanges);
}
