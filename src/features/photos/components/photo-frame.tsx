import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { WashiTape } from '@/shared/ui/washi-tape';
import type { Tape } from '@/shared/utils/person-tape';

import { isCollage } from '../collage';
import { fitPhoto } from '../photo-size';
import { photoSource } from '../photo-source';
import type { Photo } from '../types';
import { PhotoCaption } from './photo-caption';
import { PhotoMosaic } from './photo-mosaic';
import { Polaroid } from './polaroid';

const FRAME = spacing.md - spacing.xxs;
const MAX_SCREEN_HEIGHT = 0.48;
const SQUARE = { width: 1, height: 1 };

type PhotoFrameProps = {
  photo: Photo;
  tape: Tape;
  stickers?: ReactNode;
  showsCaption: boolean;
  onPressImage: (index: number) => void;
};

export function PhotoFrame({ photo, tape, stickers, showsCaption, onPressImage }: PhotoFrameProps) {
  const window = useWindowDimensions();
  const size = fitPhoto(isCollage(photo) ? SQUARE : photo, {
    width: window.width - SCREEN_PADDING * 2 - FRAME * 2,
    height: window.height * MAX_SCREEN_HEIGHT,
  });

  return (
    <View style={styles.stage}>
      <Polaroid frame={FRAME} tilt="-1.2deg">
        <View>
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
          <View pointerEvents="none" style={styles.stickers}>
            {stickers}
          </View>
        </View>
        {showsCaption && (
          <View style={{ width: size.width }}>
            <PhotoCaption photo={photo} isLarge />
          </View>
        )}
        <WashiTape tape={tape} width={88} height={24} tilt="-3deg" style={styles.tape} />
      </Polaroid>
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
  image: {
    borderRadius: radius.hairline,
    backgroundColor: colors.surfaceMuted,
  },
  pressed: {
    opacity: 0.9,
  },
  stickers: {
    position: 'absolute',
    right: -FRAME,
    bottom: -spacing.sm,
  },
  tape: {
    position: 'absolute',
    top: -(spacing.sm + spacing.xs),
    alignSelf: 'center',
  },
});
