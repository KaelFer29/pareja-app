import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { formatMonthShort } from '@/shared/utils/date';

type DateBadgeProps = {
  date: Date;
  highlighted?: boolean;
  muted?: boolean;
};

export function DateBadge({ date, highlighted = false, muted = false }: DateBadgeProps) {
  const background = highlighted ? colors.primary : muted ? colors.surfaceMuted : colors.accentSoft;
  const dayColor = highlighted ? colors.primaryText : muted ? colors.textMuted : colors.accent;
  const monthColor = highlighted ? colors.primaryText : muted ? colors.textMuted : colors.primary;

  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text variant="dateMonth" style={{ color: monthColor }}>
        {formatMonthShort(date)}
      </Text>
      <Text variant="dateDay" style={{ color: dayColor }}>
        {date.getDate()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: 52,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
