import { useImperativeHandle, useRef, type Ref } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { PET_SCALE, petArt } from '@/shared/lib/pet-art';
import { colors } from '@/shared/theme';

import type { PetMood, PetStage } from '../types';
import { usePetMotion } from '../use-pet-motion';
import { PetEffects, type PetEffectsHandle } from './pet-effects';

const GROUND_SHADOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20" preserveAspectRatio="none"><defs><radialGradient id="petShadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${colors.shadow}" stop-opacity="0.32"/><stop offset="0.6" stop-color="${colors.shadow}" stop-opacity="0.14"/><stop offset="1" stop-color="${colors.shadow}" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="10" rx="50" ry="10" fill="url(#petShadow)"/></svg>`;

const SHADOW_WIDTH = 0.78;
const SHADOW_HEIGHT = 0.11;
const PAWS_LINE = 0.02;

export type PetAvatarHandle = PetEffectsHandle;

type PetAvatarProps = {
  mood: PetMood;
  stage?: PetStage;
  size?: number;
  animated?: boolean;
  now?: Date;
  ref?: Ref<PetAvatarHandle>;
};

export function PetAvatar({
  mood,
  stage = 'baby',
  size = 180,
  animated = true,
  now,
  ref,
}: PetAvatarProps) {
  const effects = useRef<PetEffectsHandle>(null);
  const { jump, shadowScale, transform } = usePetMotion({ mood, size, animated });

  useImperativeHandle(ref, () => ({
    cheer() {
      jump();
      effects.current?.cheer();
    },
  }));

  const art = size * PET_SCALE[stage];
  const shadowWidth = art * SHADOW_WIDTH;
  const shadowHeight = art * SHADOW_HEIGHT;

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.shadow,
          {
            width: shadowWidth,
            height: shadowHeight,
            left: (size - shadowWidth) / 2,
            bottom: art * PAWS_LINE - shadowHeight / 2,
            transform: [{ scaleX: shadowScale }],
          },
        ]}
      >
        <SvgXml xml={GROUND_SHADOW} width={shadowWidth} height={shadowHeight} />
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          width: art,
          height: art,
          left: (size - art) / 2,
          bottom: 0,
          transformOrigin: 'bottom',
          transform,
        }}
      >
        <Image
          source={petArt(stage, mood, now)}
          style={{ width: art, height: art }}
          resizeMode="contain"
          fadeDuration={0}
          accessibilityIgnoresInvertColors
        />
      </Animated.View>

      <PetEffects ref={effects} size={size} sleepy={mood === 'sleepy'} animated={animated} />
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
  },
});
