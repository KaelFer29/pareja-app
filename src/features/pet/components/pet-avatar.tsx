import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { PET_SCALE, petArt } from '@/shared/lib/pet-art';
import { colors } from '@/shared/theme';

import type { PetMood, PetStage } from '../types';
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

function loop(value: Animated.Value, duration: number, delay = 0) {
  return Animated.loop(
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(value, {
        toValue: 1,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
      Animated.timing(value, {
        toValue: 0,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }),
    ]),
  );
}

export function PetAvatar({
  mood,
  stage = 'baby',
  size = 180,
  animated = true,
  now,
  ref,
}: PetAvatarProps) {
  const [breath] = useState(() => new Animated.Value(0));
  const [sway] = useState(() => new Animated.Value(0));
  const [hop] = useState(() => new Animated.Value(0));
  const [squash] = useState(() => new Animated.Value(0));
  const effects = useRef<PetEffectsHandle>(null);

  useImperativeHandle(ref, () => ({
    cheer() {
      hop.setValue(0);
      squash.setValue(0);
      Animated.sequence([
        Animated.timing(squash, {
          toValue: 1,
          duration: 110,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.spring(squash, {
            toValue: 0,
            friction: 3,
            tension: 160,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(hop, {
              toValue: 1,
              duration: 180,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.spring(hop, { toValue: 0, friction: 4, useNativeDriver: true }),
          ]),
        ]),
      ]).start();
      effects.current?.cheer();
    },
  }));

  useEffect(() => {
    if (!animated) return;
    const sleepy = mood === 'sleepy';
    const loops = [
      loop(breath, sleepy ? 1800 : mood === 'happy' ? 700 : 1100),
      loop(sway, sleepy ? 3200 : 2200),
    ];
    loops.forEach((item) => item.start());
    return () => loops.forEach((item) => item.stop());
  }, [animated, breath, mood, sway]);

  const art = size * PET_SCALE[stage];
  const sleepy = mood === 'sleepy';
  const sad = mood === 'lonely' || mood === 'hungry';

  const translateY = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.14] });
  const scaleX = Animated.add(
    breath.interpolate({ inputRange: [0, 1], outputRange: [1, sleepy ? 1.03 : 1.018] }),
    squash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.12] }),
  );
  const scaleY = Animated.add(
    breath.interpolate({ inputRange: [0, 1], outputRange: [1, sleepy ? 0.985 : 1.03] }),
    squash.interpolate({ inputRange: [0, 1], outputRange: [0, -0.14] }),
  );
  const tilt = sleepy ? 1 : sad ? 1.5 : 2.5;
  const rotate = sway.interpolate({
    inputRange: [0, 1],
    outputRange: [`-${tilt}deg`, `${tilt}deg`],
  });
  const shadowScale = hop.interpolate({ inputRange: [0, 1], outputRange: [1, 0.7] });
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
          transform: [{ translateY }, { rotate }, { scaleX }, { scaleY }],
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

      <PetEffects ref={effects} size={size} sleepy={sleepy} animated={animated} />
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
  },
});
