import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToTodos } from './api';
import { todoKeys } from './hooks';

export function useTodosRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, todoKeys.all, subscribeToTodos);
}
