import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useRefreshingMutation } from '@/shared/hooks/use-couple-items';

import { createCouple, getMyCouple, getStorageUsage, joinCouple, updateStartedOn } from './api';

export const coupleKeys = {
  all: ['couple'] as const,
  mine: (userId: string) => [...coupleKeys.all, userId] as const,
};

const STORAGE_USAGE_KEY = ['storage', 'usage'];
const RECOVERY_MS = 5_000;

const everything = () => coupleKeys.all;

export function useMyCouple(userId: string | null) {
  return useQuery({
    queryKey: coupleKeys.mine(userId ?? ''),
    queryFn: getMyCouple,
    enabled: !!userId,
    refetchInterval: ({ state }) => state.status === 'error' && RECOVERY_MS,
  });
}

export function useReloadCouple() {
  const queryClient = useQueryClient();
  return () => queryClient.resetQueries({ queryKey: coupleKeys.all });
}

export function useCreateCouple() {
  return useRefreshingMutation(createCouple, everything, { busyUntilRefreshed: true });
}

export function useUpdateStartedOn() {
  return useRefreshingMutation(updateStartedOn, everything, { busyUntilRefreshed: true });
}

export function useJoinCouple() {
  return useRefreshingMutation(joinCouple, everything, { busyUntilRefreshed: true });
}

export function useStorageUsage() {
  return useQuery({ queryKey: STORAGE_USAGE_KEY, queryFn: getStorageUsage });
}
