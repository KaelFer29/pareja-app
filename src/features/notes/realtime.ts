import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToNotes } from './api';
import { noteKeys } from './hooks';

export function useNotesRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, noteKeys.all, subscribeToNotes);
}
