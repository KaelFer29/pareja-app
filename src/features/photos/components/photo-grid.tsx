import { Images } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { colors, spacing, typography } from '@/shared/theme';
import { Chip } from '@/shared/ui/chip';
import { EmptyState } from '@/shared/ui/empty-state';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { QueryState } from '@/shared/ui/query-state';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { withGlyphRoom } from '@/shared/utils/handwriting';

import {
  buildAlbum,
  PHOTOS_PER_ROW,
  visiblePhotos,
  type AlbumItem,
  type PhotoFilter,
} from '../album';
import { usePhotos } from '../hooks';
import { PhotoTile } from './photo-tile';

const GAP = spacing.md;
const ROW_DELAY_MS = 35;
const LAST_DELAYED_ROW = 8;

const FILTERS: { value: PhotoFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'mine', label: 'Mías' },
  { value: 'partner', label: 'De mi pareja' },
];

type PhotoGridProps = {
  coupleId: string;
  userId: string;
};

export function PhotoGrid({ coupleId, userId }: PhotoGridProps) {
  const photos = usePhotos(coupleId);
  const [filter, setFilter] = useState<PhotoFilter>('all');

  return (
    <QueryState query={photos} errorTitle="No se pudieron cargar las fotos">
      {({ pages }) => (
        <View style={styles.wrap}>
          <View style={styles.filters}>
            {FILTERS.map(({ value, label }) => (
              <Chip
                key={value}
                label={label}
                selected={filter === value}
                onPress={() => setFilter(value)}
              />
            ))}
          </View>
          <FlatList
            data={buildAlbum(visiblePhotos(pages, filter, userId))}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => <AlbumRow item={item} index={index} />}
            onEndReached={() => {
              if (photos.hasNextPage && !photos.isFetchingNextPage) photos.fetchNextPage();
            }}
            onEndReachedThreshold={0.5}
            refreshControl={pullToRefresh(photos.isRefetching && !photos.isFetchingNextPage, () =>
              photos.refetch(),
            )}
            ListEmptyComponent={
              <EmptyState
                icon={Images}
                title="Aún no hay fotos"
                description="Sube la primera con el botón + y tu pareja la verá al instante."
              />
            }
            ListFooterComponent={
              photos.isFetchingNextPage ? <ActivityIndicator color={colors.primary} /> : null
            }
          />
        </View>
      )}
    </QueryState>
  );
}

function AlbumRow({ item, index }: { item: AlbumItem; index: number }) {
  const { width } = useWindowDimensions();
  const gaps = GAP * (PHOTOS_PER_ROW - 1);
  const tileWidth = (width - SCREEN_PADDING * 2 - gaps) / PHOTOS_PER_ROW;

  if (item.kind === 'month') {
    return (
      <View style={styles.month}>
        <Text style={styles.monthText}>{withGlyphRoom(item.label)}</Text>
        <View style={styles.monthLine} />
      </View>
    );
  }

  return (
    <Animated.View
      entering={FadeInUp.delay(Math.min(index, LAST_DELAYED_ROW) * ROW_DELAY_MS)}
      style={styles.row}
    >
      {item.photos.map((photo) => (
        <PhotoTile key={photo.id} photo={photo} width={tileWidth} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    gap: spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  content: {
    gap: GAP,
    paddingBottom: spacing.xl * 3,
  },
  month: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  monthText: {
    ...typography.handHeading,
    color: colors.accent,
  },
  monthLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    gap: GAP,
  },
});
