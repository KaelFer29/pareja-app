import { Image } from 'expo-image';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/shared/theme';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { formatDayWithoutYear, toChileDate } from '@/shared/utils/date';
import { withGlyphRoom } from '@/shared/utils/handwriting';

import { fitPhoto } from '../photo-size';
import type { Photo } from '../types';

const FRAME = spacing.md - spacing.xxs;
const MAX_SCREEN_HEIGHT = 0.48;

type PhotoFrameProps = {
  photo: Photo;
  showsCaption: boolean;
  onPress: () => void;
};

export function PhotoFrame({ photo, showsCaption, onPress }: PhotoFrameProps) {
  const window = useWindowDimensions();
  const size = fitPhoto(photo, {
    width: window.width - SCREEN_PADDING * 2 - FRAME * 2,
    height: window.height * MAX_SCREEN_HEIGHT,
  });
  const caption = photo.caption?.trim() || formatDayWithoutYear(toChileDate(photo.created_at));

  return (
    <View style={styles.stage}>
      <View style={styles.polaroid}>
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel="Ver foto en pantalla completa"
          onPress={onPress}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <Image
            source={photo.url ? { uri: photo.url, cacheKey: photo.storage_path } : null}
            style={[styles.image, size]}
            contentFit="cover"
            transition={150}
          />
        </Pressable>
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
