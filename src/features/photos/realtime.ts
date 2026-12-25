import { useRealtimeRefresh } from '@/shared/hooks/use-realtime-refresh';

import { subscribeToPhotos } from './api';
import { photoKeys } from './hooks';

export function usePhotosRealtime(coupleId: string | undefined) {
  useRealtimeRefresh(coupleId, photoKeys.all, subscribeToPhotos);
}
