import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { subscribeToTodos } from './api';
import { todoKeys } from './hooks';

export function useTodosRealtime(coupleId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!coupleId) return;

    return subscribeToTodos(coupleId, () => {
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    });
  }, [coupleId, queryClient]);
}
