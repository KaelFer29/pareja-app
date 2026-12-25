import { useImperativeHandle, useState, type Ref } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { colors } from '@/shared/theme';

import { PetSnores } from './pet-snores';

const HEART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 21 C11 20 2 14 2 8 C2 5 4.5 3 7 3 C9 3 11 4 12 6 C13 4 15 3 17 3 C19.5 3 22 5 22 8 C22 14 13 20 12 21 Z" fill="${colors.heart}"/></svg>`;

const HEART_SIZE = 0.16;
const HEART_RISE = 0.25;
const HEART_MS = 1000;

const HEARTS = [
  { x: 0.62, y: 0.14, drift: 0.06, delay: 0, scale: 1 },
  { x: 0.22, y: 0.22, drift: -0.05, delay: 120, scale: 0.75 },
  { x: 0.48, y: 0.04, drift: 0.02, delay: 240, scale: 0.6 },
];

export type PetEffectsHandle = {
  cheer: () => void;
};

type PetEffectsProps = {
  size: number;
  sleepy: boolean;
  animated?: boolean;
  snoreColor?: string;
  ref?: Ref<PetEffectsHandle>;
};

export function PetEffects({
  size,
  sleepy,
  animated = true,
  snoreColor = colors.textMuted,
  ref,
}: PetEffectsProps) {
  const [hearts] = useState(() => HEARTS.map(() => new Animated.Value(0)));

  useImperativeHandle(ref, () => ({ cheer: () => floatAway(hearts) }));

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {sleepy && <PetSnores size={size} color={snoreColor} animated={animated} />}
      {hearts.map((progress, index) => (
        <Heart key={index} progress={progress} path={HEARTS[index]} size={size} />
      ))}
    </View>
  );
}

function floatAway(hearts: Animated.Value[]) {
  hearts.forEach((progress) => progress.setValue(0));
  Animated.parallel(
    hearts.map((progress, index) =>
      Animated.sequence([
        Animated.delay(HEARTS[index].delay),
        Animated.timing(progress, {
          toValue: 1,
          duration: HEART_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ),
  ).start();
}

type HeartProps = {
  progress: Animated.Value;
  path: (typeof HEARTS)[number];
  size: number;
};

function Heart({ progress, path, size }: HeartProps) {
  const side = size * HEART_SIZE * path.scale;

  return (
    <Animated.View
      style={[
        styles.heart,
        {
          width: side,
          height: side,
          left: size * path.x,
          top: size * path.y,
          opacity: progress.interpolate({
            inputRange: [0, 0.15, 0.7, 1],
            outputRange: [0, 1, 1, 0],
          }),
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -size * HEART_RISE],
              }),
            },
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, size * path.drift],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 0.3, 1],
                outputRange: [0.4, 1.1, 0.9],
              }),
            },
          ],
        },
      ]}
    >
      <SvgXml xml={HEART} width={side} height={side} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  heart: {
    position: 'absolute',
  },
});
