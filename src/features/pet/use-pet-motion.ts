import { useEffect, useState } from 'react';
import { Animated, Easing, type EasingFunction } from 'react-native';

import type { PetMood } from './types';

const HOP_HEIGHT = 0.14;

const AWAKE = { breathMs: 1100, swayMs: 2200, tilt: 2.5, width: 1.018, height: 1.03 };
const SAD = { ...AWAKE, tilt: 1.5 };

const GESTURES: Record<PetMood, typeof AWAKE> = {
  happy: { ...AWAKE, breathMs: 700 },
  calm: AWAKE,
  hungry: SAD,
  lonely: SAD,
  sleepy: { breathMs: 1800, swayMs: 3200, tilt: 1, width: 1.03, height: 0.985 },
};

type PetMotion = {
  mood: PetMood;
  size: number;
  animated: boolean;
};

function move(value: Animated.Value, toValue: number, duration: number, easing: EasingFunction) {
  return Animated.timing(value, { toValue, duration, easing, useNativeDriver: true });
}

function backAndForth(value: Animated.Value, duration: number) {
  const easing = Easing.inOut(Easing.sin);
  return Animated.loop(
    Animated.sequence([move(value, 1, duration, easing), move(value, 0, duration, easing)]),
  );
}

function jump(hop: Animated.Value, squash: Animated.Value) {
  const easing = Easing.out(Easing.quad);
  hop.setValue(0);
  squash.setValue(0);
  Animated.sequence([
    move(squash, 1, 110, easing),
    Animated.parallel([
      Animated.spring(squash, { toValue: 0, friction: 3, tension: 160, useNativeDriver: true }),
      Animated.sequence([
        move(hop, 1, 180, easing),
        Animated.spring(hop, { toValue: 0, friction: 4, useNativeDriver: true }),
      ]),
    ]),
  ]).start();
}

function between(value: Animated.Value, from: number, to: number) {
  return value.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
}

export function usePetMotion({ mood, size, animated }: PetMotion) {
  const [breath] = useState(() => new Animated.Value(0));
  const [sway] = useState(() => new Animated.Value(0));
  const [hop] = useState(() => new Animated.Value(0));
  const [squash] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!animated) return;
    const { breathMs, swayMs } = GESTURES[mood];
    const loops = [backAndForth(breath, breathMs), backAndForth(sway, swayMs)];
    loops.forEach((item) => item.start());
    return () => loops.forEach((item) => item.stop());
  }, [animated, breath, mood, sway]);

  const { tilt, width, height } = GESTURES[mood];

  return {
    jump: () => jump(hop, squash),
    shadowScale: between(hop, 1, 0.7),
    transform: [
      { translateY: between(hop, 0, -size * HOP_HEIGHT) },
      {
        rotate: sway.interpolate({
          inputRange: [0, 1],
          outputRange: [`-${tilt}deg`, `${tilt}deg`],
        }),
      },
      { scaleX: Animated.add(between(breath, 1, width), between(squash, 0, 0.12)) },
      { scaleY: Animated.add(between(breath, 1, height), between(squash, 0, -0.14)) },
    ],
  };
}
