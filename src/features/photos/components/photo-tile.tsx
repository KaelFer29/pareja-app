import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { WashiTape } from '@/shared/ui/washi-tape';
import type { Tape } from '@/shared/utils/person-tape';
import { tiltFor } from '@/shared/utils/tilt';

import { isCollage } from '../collage';
import { croppedHeight } from '../photo-size';
import { photoSource } from '../photo-source';
import { albumLabel } from '../photo-wording';
import type { Photo } from '../types';
import { PaperPile } from './paper-pile';
import { PhotoCaption } from './photo-caption';
import { Polaroid } from './polaroid';

const FRAME = spacing.sm;
const TILE_RATIO = { narrowest: 0.8, widest: 1 };
const FEATURED_RATIO = { narrowest: 4 / 3, widest: 16 / 9 };
const FEATURED_TILT = '-1.2deg';

type PhotoTileProps = {
  photo: Photo;
  width: number;
  tape: Tape;
  isFeatured?: boolean;
};

export function PhotoTile({ photo, width, tape, isFeatured = false }: PhotoTileProps) {
  const imageWidth = width - FRAME * 2;
  const isPile = isCollage(photo);
  const height = isPile
    ? imageWidth
    : croppedHeight(photo, imageWidth, isFeatured ? FEATURED_RATIO : TILE_RATIO);

  const polaroid = (
    <Polaroid frame={FRAME} tilt={isFeatured ? FEATURED_TILT : tiltFor(photo.id)}>
      <View>
        <Image
          source={photoSource(photo.images[0])}
          style={[styles.image, { width: imageWidth, height }]}
          contentFit="cover"
          transition={150}
          recyclingKey={photo.id}
        />
        {isPile && <PhotoCount count={photo.images.length} />}
      </View>
      <PhotoCaption photo={photo} isLarge={isFeatured} numberOfLines={1} />
      {isFeatured ? (
        <>
          <WashiTape tape={tape} width={74} height={21} tilt="-9deg" style={styles.leftTape} />
          <WashiTape tape={tape} width={74} height={21} tilt="7deg" style={styles.rightTape} />
        </>
      ) : (
        <WashiTape tape={tape} width={58} height={18} tilt="-4deg" style={styles.topTape} />
      )}
    </Polaroid>
  );

  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={albumLabel(photo)}
      onPress={() => router.push({ pathname: '/photos/[id]', params: { id: photo.id } })}
      style={({ pressed }) => [{ width }, pressed && styles.pressed]}
    >
      {isPile ? <PaperPile>{polaroid}</PaperPile> : polaroid}
    </Pressable>
  );
}

function PhotoCount({ count }: { count: number }) {
  return (
    <View style={styles.count}>
      <Text variant="badge" tone="inverse">
        {count} fotos
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  image: {
    borderRadius: radius.hairline,
    backgroundColor: colors.surfaceMuted,
  },
  count: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.photoCount,
  },
  topTape: {
    position: 'absolute',
    top: -spacing.sm,
    alignSelf: 'center',
  },
  leftTape: {
    position: 'absolute',
    top: -spacing.sm,
    left: spacing.md,
  },
  rightTape: {
    position: 'absolute',
    top: -spacing.sm,
    right: spacing.md,
  },
});
