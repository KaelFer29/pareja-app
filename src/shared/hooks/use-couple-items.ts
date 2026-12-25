import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';

type ItemKeys = {
  all: QueryKey;
  detail: (id: string) => QueryKey;
};

export function createItemKeys(name: string) {
  const all = [name] as const;
  return {
    all,
    list: (coupleId: string) => [...all, 'list', coupleId] as const,
    detail: (id: string) => [...all, 'detail', id] as const,
  };
}

export function useCoupleQuery<Data>(
  coupleId: string | undefined,
  queryKey: (coupleId: string) => QueryKey,
  load: (coupleId: string) => Promise<Data>,
) {
  return useQuery({
    queryKey: queryKey(coupleId ?? ''),
    queryFn: () => load(coupleId ?? ''),
    enabled: !!coupleId,
  });
}

export function useItem<Item>(id: string, keys: ItemKeys, load: (id: string) => Promise<Item>) {
  return useQuery({ queryKey: keys.detail(id), queryFn: () => load(id) });
}

export function useSaveItem<Input, Item extends { id: string }>(
  save: (input: Input) => Promise<Item>,
  keys: ItemKeys,
  staleKey: (item: Item) => QueryKey,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: save,
    onSuccess: (item) => {
      queryClient.setQueryData(keys.detail(item.id), item);
      queryClient.invalidateQueries({ queryKey: staleKey(item) });
    },
  });
}

export function useRemoveItem(remove: (id: string) => Promise<unknown>, keys: ItemKeys) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: remove,
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: keys.detail(id) });
      queryClient.invalidateQueries({ queryKey: keys.all });
    },
  });
}

export function useRefreshingMutation<Input, Result>(
  save: (input: Input) => Promise<Result>,
  staleKey: (result: Result) => QueryKey,
  { busyUntilRefreshed = false } = {},
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: save,
    onSuccess: (result) => {
      const refreshed = queryClient.invalidateQueries({ queryKey: staleKey(result) });
      return busyUntilRefreshed ? refreshed : undefined;
    },
  });
}
