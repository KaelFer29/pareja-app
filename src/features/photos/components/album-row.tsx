import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { colors, radius, shadows, spacing } from '@/shared/theme';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import { personTape } from '@/shared/utils/person-tape';

import { PHOTOS_PER_ROW, type AlbumItem } from '../album';
import type { Photo } from '../types';
import { PhotoTile } from './photo-tile';

const GAP = spacing.md;
const FEATURED_MARGIN = spacing.sm;
const ROW_DELAY_MS = 35;
const LAST_DELAYED_ROW = 8;

type AlbumRowProps = {
  item: AlbumItem;
  index: number;
  people: CouplePeople;
};

export function AlbumRow({ item, index, people }: AlbumRowProps) {
  const window = useWindowDimensions();
  const pageWidth = window.width - SCREEN_PADDING * 2;

  if (item.kind === 'month') return <MonthTag label={item.label} />;

  const isFeatured = item.kind === 'featured';
  const photos: Photo[] = isFeatured ? [item.photo] : item.photos;
  const width = isFeatured
    ? pageWidth - FEATURED_MARGIN * 2
    : (pageWidth - GAP * (PHOTOS_PER_ROW - 1)) / PHOTOS_PER_ROW;

  return (
    <Animated.View
      entering={FadeInUp.delay(Math.min(index, LAST_DELAYED_ROW) * ROW_DELAY_MS)}
      style={styles.row}
    >
      {photos.map((photo) => (
        <PhotoTile
          key={photo.id}
          photo={photo}
          width={width}
          tape={personTape(people, photo.uploaded_by)}
          isFeatured={isFeatured}
        />
      ))}
    </Animated.View>
  );
}

function MonthTag({ label }: { label: string }) {
  return (
    <View style={styles.tag}>
      <Text variant="handHeading" tone="accent">
        {withGlyphRoom(label)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: GAP,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.hairline,
    borderTopRightRadius: radius.md,
    borderBottomRightRadius: radius.md,
    backgroundColor: colors.background,
    transform: [{ rotate: '-1.4deg' }],
    ...shadows.paper,
  },
});
