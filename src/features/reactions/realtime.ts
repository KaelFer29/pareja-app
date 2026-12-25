import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToReactions } from './api';
import { reactionKeys } from './hooks';

export function useReactionsRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, reactionKeys.all, subscribeToReactions);
}
