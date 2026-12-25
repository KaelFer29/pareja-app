import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect } from 'react';

type Subscribe = (coupleId: string, onChange: () => void) => () => void;

export function useRealtimeRefresh(
  coupleId: string | undefined,
  queryKey: QueryKey,
  subscribe: Subscribe,
) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!coupleId) return;

    return subscribe(coupleId, () => {
      queryClient.invalidateQueries({ queryKey });
    });
  }, [coupleId, queryClient, queryKey, subscribe]);
}
