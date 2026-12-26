import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { QueryState } from '@/shared/ui/query-state';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { personTape } from '@/shared/utils/person-tape';

import { buildAlbum, visiblePhotos, type PhotoFilter } from '../album';
import { usePhotos } from '../hooks';
import { AlbumFilters } from './album-filters';
import { AlbumRow } from './album-row';
import { EmptyAlbum } from './empty-album';

type PhotoGridProps = {
  coupleId: string;
  userId: string;
  people: CouplePeople;
};

export function PhotoGrid({ coupleId, userId, people }: PhotoGridProps) {
  const photos = usePhotos(coupleId);
  const [filter, setFilter] = useState<PhotoFilter>('all');

  return (
    <QueryState query={photos} errorTitle="No se pudieron cargar las fotos">
      {({ pages }) => (
        <View style={styles.wrap}>
          <AlbumFilters value={filter} people={people} onChange={setFilter} />
          <View style={styles.page}>
            <FlatList
              data={buildAlbum(visiblePhotos(pages, filter, userId))}
              keyExtractor={(item) => item.key}
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <AlbumRow item={item} index={index} people={people} />
              )}
              onEndReached={() => {
                if (photos.hasNextPage && !photos.isFetchingNextPage) photos.fetchNextPage();
              }}
              onEndReachedThreshold={0.5}
              refreshControl={pullToRefresh(photos.isRefetching && !photos.isFetchingNextPage, () =>
                photos.refetch(),
              )}
              ListEmptyComponent={<EmptyAlbum tape={personTape(people, userId)} />}
              ListFooterComponent={
                photos.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : null
              }
            />
          </View>
        </View>
      )}
    </QueryState>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: spacing.md,
  },
  page: {
    flex: 1,
    marginHorizontal: -SCREEN_PADDING,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.albumPage,
    overflow: 'hidden',
  },
  content: {
    gap: spacing.lg,
    paddingTop: spacing.md,
    paddingHorizontal: SCREEN_PADDING,
    paddingBottom: spacing.xl * 3,
  },
});
