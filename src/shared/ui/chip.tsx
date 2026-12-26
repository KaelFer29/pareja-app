import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/shared/theme';

import { Text } from './text';

const DOT_SIZE = 8;

type ChipProps = {
  label: string;
  emoji?: string;
  dotColor?: string;
  mark?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function Chip({
  label,
  emoji,
  dotColor,
  mark,
  selected = false,
  disabled = false,
  onPress,
}: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}
    >
      {emoji && <Text style={styles.emoji}>{emoji}</Text>}
      {dotColor && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      {mark}
      <Text variant="caption" style={selected ? styles.selectedLabel : styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + spacing.xxs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md - spacing.xxs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: colors.surfaceMuted,
  },
  selected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.pill,
  },
  emoji: {
    ...typography.emojiSmall,
  },
  label: {
    color: colors.accent,
  },
  selectedLabel: {
    color: colors.primary,
  },
});
