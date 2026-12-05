import type { Ref } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';

import { CHRISTMAS_HOUSE, CHRISTMAS_HOUSE_ASPECT, PET_SCALE } from '@/shared/lib/pet-art';
import { colors, spacing } from '@/shared/theme';
import { isChristmasSeason } from '@/shared/utils/pet';

import type { PetMood, PetStage } from '../types';
import { PetAvatar, type PetAvatarHandle } from './pet-avatar';

const AWAKE = { width: 1.72, height: 1.16, house: 0.98, houseLift: 0.12, petLeft: 0.78 };
const ASLEEP_HOUSE = 1.42;
const DOOR = { left: 0.473, right: 0.737, top: 0.64, bottom: 0.905 };
const DOOR_SINK = 0.06;
const DOOR_SHADE = 0.18;
const SLEEP_FIT: Record<PetStage, number> = { baby: 1, puppy: 0.98, adult: 1.3 };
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

  if (!isChristmasSeason(now)) {
    return <PetAvatar ref={ref} mood={mood} stage={stage} size={size} now={now} />;
  }

  const fitted = Math.min(size, (window.width - SCREEN_MARGIN) / AWAKE.width);

  if (mood === 'sleepy') {
    return <AsleepScene ref={ref} stage={stage} size={fitted} now={now} />;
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
  const houseHeight = size * AWAKE.house;

  return (
    <View style={{ width: size * AWAKE.width, height: size * AWAKE.height }}>
      <Image
        source={CHRISTMAS_HOUSE}
        style={[
          styles.absolute,
          {
            width: houseHeight * CHRISTMAS_HOUSE_ASPECT,
            height: houseHeight,
            left: 0,
            bottom: size * AWAKE.houseLift,
          },
        ]}
        fadeDuration={0}
      />
      <View style={[styles.absolute, { left: size * AWAKE.petLeft, bottom: 0 }]}>
        <PetAvatar ref={ref} mood={mood} stage={stage} size={size} now={now} />
      </View>
    </View>
  );
}

type AsleepSceneProps = {
  stage: PetStage;
  size: number;
  now?: Date;
  ref?: Ref<PetAvatarHandle>;
};

function AsleepScene({ stage, size, now, ref }: AsleepSceneProps) {
  const height = size * ASLEEP_HOUSE;
  const width = height * CHRISTMAS_HOUSE_ASPECT;
  const doorWidth = width * (DOOR.right - DOOR.left);
  const doorHeight = height * (DOOR.bottom - DOOR.top);
  const petSize = (doorWidth * SLEEP_FIT[stage]) / PET_SCALE[stage];

  return (
    <View style={{ width, height }}>
      <Image source={CHRISTMAS_HOUSE} style={{ width, height }} fadeDuration={0} />
      <View
        style={[
          styles.door,
          {
            left: width * DOOR.left,
            top: height * DOOR.top,
            width: doorWidth,
            height: doorHeight,
            borderTopLeftRadius: doorWidth / 2,
            borderTopRightRadius: doorWidth / 2,
          },
        ]}
      >
        <View
          style={[
            styles.absolute,
            { left: (doorWidth - petSize) / 2, bottom: -doorHeight * DOOR_SINK },
          ]}
        >
          <PetAvatar ref={ref} mood="sleepy" stage={stage} size={petSize} now={now} />
        </View>
        <View pointerEvents="none" style={styles.shade} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  absolute: {
    position: 'absolute',
  },
  door: {
    position: 'absolute',
    overflow: 'hidden',
  },
  shade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.text,
    opacity: DOOR_SHADE,
  },
});
