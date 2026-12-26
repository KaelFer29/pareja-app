import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows } from '@/shared/theme';

export function PaperPile({ children }: PropsWithChildren) {
  return (
    <View>
      <View style={[styles.sheet, styles.bottom]} />
      <View style={[styles.sheet, styles.middle]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    ...StyleSheet.absoluteFill,
    borderRadius: radius.paper,
    ...shadows.paper,
  },
  bottom: {
    backgroundColor: colors.surfaceMuted,
    transform: [{ rotate: '6deg' }],
  },
  middle: {
    backgroundColor: colors.background,
    transform: [{ rotate: '-4deg' }],
  },
});
