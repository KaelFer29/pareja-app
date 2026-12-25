import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Images } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { colors, radius, shadows, spacing, typography } from '@/shared/theme';
import { Chip } from '@/shared/ui/chip';
import { EmptyState } from '@/shared/ui/empty-state';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { QueryState } from '@/shared/ui/query-state';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { formatDayWithoutYear, formatMonthYear } from '@/shared/utils/date';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import { tiltFor } from '@/shared/utils/tilt';

import { usePhotos } from '../hooks';
import type { Photo, PhotoPage } from '../types';

const COLUMNS = 2;
const GAP = spacing.md;
const FRAME = spacing.sm;

type PhotoFilter = 'all' | 'mine' | 'partner';

type AlbumItem =
  { kind: 'month'; key: string; label: string } | { kind: 'row'; key: string; photos: Photo[] };

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function buildAlbum(photos: Photo[]) {
  const items: AlbumItem[] = [];
  let currentMonth = '';
  let row: Photo[] = [];

  const flushRow = () => {
    if (row.length === 0) return;
    items.push({ kind: 'row', key: row[0].id, photos: row });
    row = [];
  };

  for (const photo of photos) {
    const date = new Date(photo.created_at);
    const key = monthKey(date);
    if (key !== currentMonth) {
      flushRow();
      currentMonth = key;
      items.push({ kind: 'month', key, label: formatMonthYear(date) });
    }
    row.push(photo);
    if (row.length === COLUMNS) flushRow();
  }
  flushRow();
  return items;
}

function visiblePhotos(pages: PhotoPage[], filter: PhotoFilter, userId: string) {
  const photos = pages.flatMap((page) => page.photos);
  if (filter === 'mine') return photos.filter((photo) => photo.uploaded_by === userId);
  if (filter === 'partner') return photos.filter((photo) => photo.uploaded_by !== userId);
  return photos;
}

type PhotoGridProps = {
  coupleId: string;
  userId: string;
};

export function PhotoGrid({ coupleId, userId }: PhotoGridProps) {
  const photos = usePhotos(coupleId);
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<PhotoFilter>('all');
  const cardWidth = (width - SCREEN_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

  return (
    <QueryState query={photos} errorTitle="No se pudieron cargar las fotos">
      {({ pages }) => (
        <View style={styles.wrap}>
          <View style={styles.filters}>
            <Chip label="Todas" selected={filter === 'all'} onPress={() => setFilter('all')} />
            <Chip label="Mías" selected={filter === 'mine'} onPress={() => setFilter('mine')} />
            <Chip
              label="De mi pareja"
              selected={filter === 'partner'}
              onPress={() => setFilter('partner')}
            />
          </View>
          <FlatList
            data={buildAlbum(visiblePhotos(pages, filter, userId))}
            keyExtractor={(item) => item.key}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) =>
              item.kind === 'month' ? (
                <View style={styles.month}>
                  <Text style={styles.monthText}>{withGlyphRoom(item.label)}</Text>
                  <View style={styles.monthLine} />
                </View>
              ) : (
                <Animated.View
                  entering={FadeInUp.delay(Math.min(index, 8) * 35)}
                  style={styles.row}
                >
                  {item.photos.map((photo) => (
                    <Polaroid key={photo.id} photo={photo} width={cardWidth} />
                  ))}
                </Animated.View>
              )
            }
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

type PolaroidProps = {
  photo: Photo;
  width: number;
};

function Polaroid({ photo, width }: PolaroidProps) {
  const imageSize = width - FRAME * 2;
  const label = photo.caption || formatDayWithoutYear(new Date(photo.created_at));

  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={photo.caption || 'Foto'}
      onPress={() => router.push({ pathname: '/photos/[id]', params: { id: photo.id } })}
      style={({ pressed }) => [
        styles.polaroid,
        { width, transform: [{ rotate: tiltFor(photo.id) }] },
        pressed && styles.pressed,
      ]}
    >
      <Image
        source={photo.url ? { uri: photo.url, cacheKey: photo.storage_path } : null}
        style={[styles.image, { width: imageSize, height: imageSize }]}
        contentFit="cover"
        transition={150}
        recyclingKey={photo.id}
      />
      <Text style={styles.caption} numberOfLines={1}>
        {withGlyphRoom(label)}
      </Text>
    </Pressable>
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
  polaroid: {
    padding: FRAME,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.paper,
    ...shadows.paper,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  image: {
    borderRadius: radius.hairline,
    backgroundColor: colors.surfaceMuted,
  },
  caption: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xs,
    ...typography.handCaption,
    color: colors.text,
    textAlign: 'center',
  },
});
