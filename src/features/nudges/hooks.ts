import { useQuery } from '@tanstack/react-query';

import { getLastReceivedNudge } from './api';

export const nudgeKeys = {
  all: ['nudges'] as const,
  lastReceived: (coupleId: string, userId: string) =>
    [...nudgeKeys.all, 'last-received', coupleId, userId] as const,
};

export function useLastReceivedNudge(coupleId: string, userId: string) {
  return useQuery({
    queryKey: nudgeKeys.lastReceived(coupleId, userId),
    queryFn: () => getLastReceivedNudge(coupleId, userId),
  });
}
