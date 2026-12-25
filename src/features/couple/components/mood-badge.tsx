import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';

import { moodLabel, type Mood } from '../mood-label';

type MoodBadgeProps = {
  mood: Mood | null | undefined;
  name: string;
};

export function MoodBadge({ mood, name }: MoodBadgeProps) {
  const label = moodLabel(mood);

  return (
    <View style={styles.badge}>
      <Text variant="caption" tone={label ? 'accent' : 'muted'}>
        {label ? `${name} está ${label}` : `${name} aún no comparte cómo se siente`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'center',
    paddingVertical: spacing.xs + spacing.xxs,
    paddingHorizontal: spacing.md - spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
});
