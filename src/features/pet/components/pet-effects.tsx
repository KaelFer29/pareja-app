import { useEffect, useImperativeHandle, useState, type Ref } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { colors, fonts } from '@/shared/theme';

const HEART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 21 C11 20 2 14 2 8 C2 5 4.5 3 7 3 C9 3 11 4 12 6 C13 4 15 3 17 3 C19.5 3 22 5 22 8 C22 14 13 20 12 21 Z" fill="${colors.heart}"/></svg>`;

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
  const [snore] = useState(() => new Animated.Value(0));

  useImperativeHandle(ref, () => ({
    cheer() {
      hearts.forEach((value) => value.setValue(0));
      Animated.parallel(
        hearts.map((value, index) =>
          Animated.sequence([
            Animated.delay(HEARTS[index].delay),
            Animated.timing(value, {
              toValue: 1,
              duration: 1000,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: true,
            }),
          ]),
        ),
      ).start();
    },
  }));

  useEffect(() => {
    if (!animated || !sleepy) return;
    const snoring = Animated.loop(
      Animated.timing(snore, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    snoring.start();
    return () => snoring.stop();
  }, [animated, sleepy, snore]);

  const heartSize = size * 0.16;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {sleepy
        ? [0, 1].map((index) => {
            const phase = Animated.modulo(Animated.add(snore, index * 0.5), 1);
            return (
              <Animated.Text
                key={index}
                style={[
                  styles.snore,
                  {
                    color: snoreColor,
                    left: size * 0.66,
                    top: size * 0.22,
                    fontSize: size * 0.1,
                    opacity: phase.interpolate({
                      inputRange: [0, 0.2, 0.8, 1],
                      outputRange: [0, 1, 1, 0],
                    }),
                    transform: [
                      {
                        translateY: phase.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, -size * 0.2],
                        }),
                      },
                      {
                        translateX: phase.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, size * 0.08],
                        }),
                      },
                      { scale: phase.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.2] }) },
                    ],
                  },
                ]}
              >
                z
              </Animated.Text>
            );
          })
        : null}

      {hearts.map((value, index) => {
        const config = HEARTS[index];
        const heart = heartSize * config.scale;
        return (
          <Animated.View
            key={index}
            style={[
              styles.heart,
              {
                width: heart,
                height: heart,
                left: size * config.x,
                top: size * config.y,
                opacity: value.interpolate({
                  inputRange: [0, 0.15, 0.7, 1],
                  outputRange: [0, 1, 1, 0],
                }),
                transform: [
                  {
                    translateY: value.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -size * 0.25],
                    }),
                  },
                  {
                    translateX: value.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, size * config.drift],
                    }),
                  },
                  {
                    scale: value.interpolate({
                      inputRange: [0, 0.3, 1],
                      outputRange: [0.4, 1.1, 0.9],
                    }),
                  },
                ],
              },
            ]}
          >
            <SvgXml xml={HEART} width={heart} height={heart} />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  heart: {
    position: 'absolute',
  },
  snore: {
    position: 'absolute',
    fontFamily: fonts.extrabold,
  },
});
