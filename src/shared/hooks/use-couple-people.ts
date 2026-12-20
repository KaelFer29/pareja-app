import { useMemo } from 'react';

import { buildCouplePeople, type PeopleMember } from '@/shared/utils/couple-people';

export function useCouplePeople(
  members: PeopleMember[] | undefined,
  partnerId: string | null | undefined,
) {
  return useMemo(() => buildCouplePeople(members ?? [], partnerId), [members, partnerId]);
}
