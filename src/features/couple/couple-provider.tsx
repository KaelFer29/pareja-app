import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';

import {
  buildCouplePeople,
  PARTNER_FALLBACK_NAME,
  UNKNOWN_PERSON,
  type CouplePeople,
} from '@/shared/utils/couple-people';

import { useMyCouple, useReloadCouple } from './hooks';
import { useCoupleRealtime } from './realtime';
import type { Couple, CoupleMember } from './types';

type CoupleContextValue = {
  couple: Couple | null;
  partner: CoupleMember | null;
  people: CouplePeople;
  partnerName: string;
  memberName: (userId: string | null) => string;
  isComplete: boolean;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
  reload: () => void;
};

const CoupleContext = createContext<CoupleContextValue>({
  couple: null,
  partner: null,
  people: buildCouplePeople([], null),
  partnerName: PARTNER_FALLBACK_NAME,
  memberName: () => UNKNOWN_PERSON,
  isComplete: false,
  isLoading: false,
  error: null,
  refetch: () => {},
  reload: () => {},
});

type CoupleProviderProps = PropsWithChildren<{
  userId: string | null;
}>;

export function CoupleProvider({ userId, children }: CoupleProviderProps) {
  const query = useMyCouple(userId);
  const reload = useReloadCouple();
  const couple = query.data ?? null;
  const partner = couple?.members.find((member) => member.user_id !== userId) ?? null;
  const people = useMemo(
    () => buildCouplePeople(couple?.members ?? [], partner?.user_id),
    [couple, partner],
  );

  useCoupleRealtime(couple?.id);

  const value: CoupleContextValue = {
    couple,
    partner,
    people,
    partnerName: people.partner?.name ?? PARTNER_FALLBACK_NAME,
    memberName: (memberId) =>
      couple?.members.find((member) => member.user_id === memberId)?.profile?.display_name ||
      UNKNOWN_PERSON,
    isComplete: (couple?.members.length ?? 0) === 2,
    isLoading: query.isLoading,
    error: query.error,
    refetch: () => {
      query.refetch();
    },
    reload,
  };

  return <CoupleContext.Provider value={value}>{children}</CoupleContext.Provider>;
}

export function useCouple() {
  return useContext(CoupleContext);
}
