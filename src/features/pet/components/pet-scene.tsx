import type { Ref } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import {
  CHRISTMAS_ASLEEP_SCENE,
  CHRISTMAS_ASLEEP_SCENE_ASPECT,
  CHRISTMAS_AWAKE_SET,
  CHRISTMAS_AWAKE_SET_ASPECT,
} from '@/shared/lib/pet-art';
import { colors, spacing } from '@/shared/theme';
import { petSeason } from '@/shared/utils/pet-season';

import type { PetMood, PetStage } from '../types';
import { PetAvatar, type PetAvatarHandle } from './pet-avatar';
import { PetEffects } from './pet-effects';

const SCENE_WIDTH = 1.7;
const AWAKE = { setLift: 0.26, petShift: 0.36 };
const ASLEEP_EFFECTS = { left: 0.37, top: 0.4, size: 0.5 };
const SCREEN_MARGIN = spacing.xl * 2;

type PetSceneProps = {
  mood: PetMood;
  stage: PetStage;
  size: number;
  now?: Date;
  ref?: Ref<PetAvatarHandle>;
};

export function PetScene({ mood, stage, size, now, ref }: PetSceneProps) {
  const window = useWindowDimensions();

  if (petSeason(now) !== 'christmas') {
    return <PetAvatar ref={ref} mood={mood} stage={stage} size={size} now={now} />;
  }

  const fitted = Math.min(size, (window.width - SCREEN_MARGIN) / SCENE_WIDTH);

  if (mood === 'sleepy') {
    return <AsleepScene ref={ref} stage={stage} size={fitted} />;
  }
  return <AwakeScene ref={ref} mood={mood} stage={stage} size={fitted} now={now} />;
}

type AwakeSceneProps = {
  mood: PetMood;
  stage: PetStage;
  size: number;
  now?: Date;
  ref?: Ref<PetAvatarHandle>;
};

function AwakeScene({ mood, stage, size, now, ref }: AwakeSceneProps) {
  const width = size * SCENE_WIDTH;
  const setHeight = width / CHRISTMAS_AWAKE_SET_ASPECT;
  const lift = size * AWAKE.setLift;

  return (
    <View style={{ width, height: Math.max(size, setHeight + lift) }}>
      <Image
        source={CHRISTMAS_AWAKE_SET}
        style={[styles.absolute, { width, height: setHeight, left: 0, bottom: lift }]}
        fadeDuration={0}
        accessibilityIgnoresInvertColors
      />
      <View
        style={[styles.absolute, { left: (width - size) / 2 + size * AWAKE.petShift, bottom: 0 }]}
      >
        <PetAvatar ref={ref} mood={mood} stage={stage} size={size} now={now} />
      </View>
    </View>
  );
}

type AsleepSceneProps = {
  stage: PetStage;
  size: number;
  ref?: Ref<PetAvatarHandle>;
};

function AsleepScene({ stage, size, ref }: AsleepSceneProps) {
  const width = size * SCENE_WIDTH;
  const height = width / CHRISTMAS_ASLEEP_SCENE_ASPECT;
  const effectsSize = width * ASLEEP_EFFECTS.size;

  return (
    <View style={{ width, height }}>
      <Image
        source={CHRISTMAS_ASLEEP_SCENE[stage]}
        style={{ width, height }}
        fadeDuration={0}
        accessibilityIgnoresInvertColors
      />
      <View
        pointerEvents="none"
        style={[
          styles.absolute,
          {
            left: width * ASLEEP_EFFECTS.left,
            top: height * ASLEEP_EFFECTS.top,
            width: effectsSize,
            height: effectsSize,
          },
        ]}
      >
        <PetEffects ref={ref} size={effectsSize} sleepy snoreColor={colors.surface} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  absolute: {
    position: 'absolute',
  },
});
