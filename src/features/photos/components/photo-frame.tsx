import { Image } from 'expo-image';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/shared/theme';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { formatDayWithoutYear, toChileDate } from '@/shared/utils/date';
import { withGlyphRoom } from '@/shared/utils/handwriting';

import { isCollage } from '../collage';
import { fitPhoto } from '../photo-size';
import { photoSource } from '../photo-source';
import type { Photo } from '../types';
import { PhotoMosaic } from './photo-mosaic';

const FRAME = spacing.md - spacing.xxs;
const MAX_SCREEN_HEIGHT = 0.48;
const SQUARE = { width: 1, height: 1 };

type PhotoFrameProps = {
  photo: Photo;
  showsCaption: boolean;
  onPressImage: (index: number) => void;
};

export function PhotoFrame({ photo, showsCaption, onPressImage }: PhotoFrameProps) {
  const window = useWindowDimensions();
  const size = fitPhoto(isCollage(photo) ? SQUARE : photo, {
    width: window.width - SCREEN_PADDING * 2 - FRAME * 2,
    height: window.height * MAX_SCREEN_HEIGHT,
  });
  const caption = photo.caption?.trim() || formatDayWithoutYear(toChileDate(photo.created_at));

  return (
    <View style={styles.stage}>
      <View style={styles.polaroid}>
        {isCollage(photo) ? (
          <PhotoMosaic
            sources={photo.images.map(photoSource)}
            size={size.width}
            onPressImage={onPressImage}
          />
        ) : (
          <Pressable
            accessibilityRole="imagebutton"
            accessibilityLabel="Ver foto en pantalla completa"
            onPress={() => onPressImage(0)}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Image
              source={photoSource(photo.images[0])}
              style={[styles.image, size]}
              contentFit="cover"
              transition={150}
            />
          </Pressable>
        )}
        {showsCaption && (
          <Text style={[styles.caption, { maxWidth: size.width }]}>{withGlyphRoom(caption)}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.md,
  },
  polaroid: {
    alignItems: 'center',
    padding: FRAME,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.paper,
    ...shadows.floating,
  },
  image: {
    borderRadius: radius.hairline,
    backgroundColor: colors.surfaceMuted,
  },
  pressed: {
    opacity: 0.9,
  },
  caption: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    ...typography.handCaptionLarge,
    color: colors.text,
    textAlign: 'center',
  },
});
