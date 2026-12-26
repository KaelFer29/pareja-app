import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/shared/theme';

type PolaroidProps = PropsWithChildren<{
  frame: number;
  tilt: string;
}>;

export function Polaroid({ frame, tilt, children }: PolaroidProps) {
  return (
    <View style={[styles.card, { padding: frame, transform: [{ rotate: tilt }] }]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.paper,
    ...shadows.paper,
  },
});
