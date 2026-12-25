import {
  infiniteQueryOptions,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  createItemKeys,
  useRefreshingMutation,
  useSaveItem,
} from '@/shared/hooks/use-couple-items';
import { SIGNED_URL_STALE_MS } from '@/shared/lib/storage';

import { deletePhoto, getPhoto, listPhotos, sharePhotos, updatePhotoCaption } from './api';

export const photoKeys = createItemKeys('photos');

const everything = () => photoKeys.all;

function albumQuery(coupleId: string) {
  return infiniteQueryOptions({
    queryKey: photoKeys.list(coupleId),
    queryFn: ({ pageParam }) => listPhotos(coupleId, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: SIGNED_URL_STALE_MS,
  });
}

export function usePhotos(coupleId: string) {
  return useInfiniteQuery(albumQuery(coupleId));
}

export function useLatestPhoto(coupleId: string | undefined) {
  return useInfiniteQuery({
    ...albumQuery(coupleId ?? ''),
    enabled: !!coupleId,
    select: (data) => data.pages[0]?.photos[0] ?? null,
  });
}

export function usePhoto(id: string) {
  return useQuery({
    queryKey: photoKeys.detail(id),
    queryFn: () => getPhoto(id),
    staleTime: SIGNED_URL_STALE_MS,
  });
}

export function useSharePhotos() {
  return useRefreshingMutation(sharePhotos, everything, { busyUntilRefreshed: true });
}

export function useUpdatePhotoCaption() {
  return useSaveItem(updatePhotoCaption, photoKeys, everything);
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePhoto,
    onSuccess: (_data, photo) => {
      queryClient.removeQueries({ queryKey: photoKeys.detail(photo.id) });
      queryClient.invalidateQueries({ queryKey: photoKeys.all });
    },
  });
}
