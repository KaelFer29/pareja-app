import { Flame } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import { formatDays } from '@/shared/utils/day-count';

export function StreakBanner({ streak }: { streak: number }) {
  return (
    <View style={styles.banner}>
      <Icon icon={Flame} size={20} color={colors.streak} fill={colors.streak} />
      <Text variant="bodyStrong" style={styles.text}>
        Salida por {formatDays(streak)} de racha
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.streakSoft,
    borderWidth: 1.5,
    borderColor: colors.streak,
  },
  text: {
    color: colors.streak,
  },
});
