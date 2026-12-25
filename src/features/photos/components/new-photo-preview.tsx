import { Image } from 'expo-image';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import type { LocalImage } from '@/shared/lib/image';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { SCREEN_PADDING } from '@/shared/ui/screen';

import { PhotoMosaic } from './photo-mosaic';

const MAX_HEIGHT = 420;
const COMPACT_HEIGHT = 160;
const COLLAGE_FRAME = spacing.sm;

type NewPhotoPreviewProps = {
  images: LocalImage[];
  isCompact: boolean;
};

export function NewPhotoPreview({ images, isCompact }: NewPhotoPreviewProps) {
  const window = useWindowDimensions();
  const maxHeight = isCompact ? COMPACT_HEIGHT : MAX_HEIGHT;

  if (images.length > 1) {
    const available = window.width - (SCREEN_PADDING + COLLAGE_FRAME) * 2;
    return (
      <View style={[styles.frame, styles.collage]}>
        <PhotoMosaic
          sources={images.map(({ uri }) => ({ uri }))}
          size={Math.min(available, maxHeight)}
        />
      </View>
    );
  }

  const [image] = images;
  return (
    <View style={styles.frame}>
      <Image
        source={{ uri: image.uri }}
        style={[styles.preview, { maxHeight, aspectRatio: image.width / image.height || 1 }]}
        contentFit="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  collage: {
    alignSelf: 'center',
    padding: COLLAGE_FRAME,
  },
  preview: {
    width: '100%',
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
});
