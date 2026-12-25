import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { formatDayWithoutYear, toChileDate } from '@/shared/utils/date';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import { tiltFor } from '@/shared/utils/tilt';

import { isCollage } from '../collage';
import { photoSource } from '../photo-source';
import { albumLabel } from '../photo-wording';
import type { Photo } from '../types';
import { PhotoMosaic } from './photo-mosaic';

const FRAME = spacing.sm;

type PhotoTileProps = {
  photo: Photo;
  width: number;
};

export function PhotoTile({ photo, width }: PhotoTileProps) {
  const imageSize = width - FRAME * 2;
  const label = photo.caption || formatDayWithoutYear(toChileDate(photo.created_at));

  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={albumLabel(photo)}
      onPress={() => router.push({ pathname: '/photos/[id]', params: { id: photo.id } })}
      style={({ pressed }) => [
        styles.polaroid,
        { width, transform: [{ rotate: tiltFor(photo.id) }] },
        pressed && styles.pressed,
      ]}
    >
      {isCollage(photo) ? (
        <PhotoMosaic sources={photo.images.map(photoSource)} size={imageSize} />
      ) : (
        <Image
          source={photoSource(photo.images[0])}
          style={[styles.image, { width: imageSize, height: imageSize }]}
          contentFit="cover"
          transition={150}
          recyclingKey={photo.id}
        />
      )}
      <Text style={styles.caption} numberOfLines={1}>
        {withGlyphRoom(label)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
