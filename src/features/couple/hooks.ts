import { useQuery } from '@tanstack/react-query';

import { useRefreshingMutation } from '@/shared/hooks/use-couple-items';

import { createCouple, getMyCouple, joinCouple, updateStartedOn } from './api';

export const coupleKeys = {
  all: ['couple'] as const,
  mine: (userId: string) => [...coupleKeys.all, userId] as const,
};

const everything = () => coupleKeys.all;

export function useMyCouple(userId: string | null) {
  return useQuery({
    queryKey: coupleKeys.mine(userId ?? ''),
    queryFn: getMyCouple,
    enabled: !!userId,
  });
}

export function useCreateCouple() {
  return useRefreshingMutation(createCouple, everything);
}

export function useUpdateStartedOn() {
  return useRefreshingMutation(updateStartedOn, everything);
}

export function useJoinCouple() {
  return useRefreshingMutation(joinCouple, everything);
}
