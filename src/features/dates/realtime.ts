import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToImportantDates } from './api';
import { dateKeys } from './hooks';

export function useImportantDatesRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, dateKeys.all, subscribeToImportantDates);
}
