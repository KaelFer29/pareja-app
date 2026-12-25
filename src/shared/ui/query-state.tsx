import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';

import { EmptyState } from './empty-state';
import { ErrorState, LoadingState } from './states';

type QueryStateProps<Data> = {
  query: { data: Data | undefined; isError: boolean; refetch: () => unknown };
  errorTitle: string;
  onRetry?: () => void;
  children: (data: Data) => ReactNode;
};

export function QueryState<Data>({
  query,
  errorTitle,
  onRetry = () => query.refetch(),
  children,
}: QueryStateProps<Data>) {
  if (query.isError) {
    return <ErrorState title={errorTitle} onRetry={onRetry} />;
  }

  if (query.data === undefined) {
    return <LoadingState />;
  }

  return children(query.data);
}

type ItemStateProps<Item> = {
  query: QueryStateProps<Item | null>['query'];
  errorTitle: string;
  missing: { icon: LucideIcon; title: string };
  children: (item: Item) => ReactNode;
};

export function ItemState<Item>({ query, missing, children, ...state }: ItemStateProps<Item>) {
  const { data, isError, refetch } = query;
  const neverLoaded = data === undefined;

  return (
    <QueryState {...state} query={{ data, refetch, isError: isError && neverLoaded }}>
      {(item) => (item === null ? <EmptyState {...missing} /> : children(item))}
    </QueryState>
  );
}
