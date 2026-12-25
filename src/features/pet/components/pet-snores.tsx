import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import { fonts } from '@/shared/theme';

const SNORE_MS = 2400;
const SNORE_PHASES = [0, 0.5];

type PetSnoresProps = {
  size: number;
  color: string;
  animated: boolean;
};

export function PetSnores({ size, color, animated }: PetSnoresProps) {
  const [snore] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!animated) return;
    const snoring = Animated.loop(
      Animated.timing(snore, {
        toValue: 1,
        duration: SNORE_MS,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    snoring.start();
    return () => snoring.stop();
  }, [animated, snore]);

  return SNORE_PHASES.map((offset) => {
    const phase = Animated.modulo(Animated.add(snore, offset), 1);
    return (
      <Animated.Text
        key={offset}
        style={[
          styles.snore,
          {
            color,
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
  });
}

const styles = StyleSheet.create({
  snore: {
    position: 'absolute',
    fontFamily: fonts.extrabold,
  },
});
