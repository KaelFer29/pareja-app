import { Flame } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import { formatDays } from '@/shared/utils/day-count';
import type { PetStats } from '@/shared/utils/pet';

import { streakState } from '../streak';

type PetBadgesProps = {
  stats: PetStats;
};

export function PetBadges({ stats }: PetBadgesProps) {
  return (
    <View style={styles.row}>
      <StreakBadge stats={stats} />
      <View style={[styles.badge, styles.level]}>
        <Text variant="badge" tone="accent">
          Nivel {stats.level}
        </Text>
      </View>
    </View>
  );
}

function StreakBadge({ stats }: PetBadgesProps) {
  const state = streakState(stats);
  const hasStreak = state !== 'none';
  const isActive = state === 'active';
  const label = hasStreak ? formatDays(stats.streak) : 'Sin racha';

  return (
    <View
      style={[styles.badge, styles[state]]}
      accessibilityLabel={hasStreak ? `Racha de ${label}` : label}
    >
      <Icon
        icon={Flame}
        size={15}
        color={hasStreak ? colors.streak : colors.textMuted}
        fill={isActive ? colors.streak : 'none'}
        strokeWidth={isActive ? 2.2 : 2}
      />
      <Text variant="badge" tone={hasStreak ? 'default' : 'muted'}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + spacing.xxs,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  active: {
    backgroundColor: colors.streakSoft,
    borderColor: colors.streak,
  },
  risk: {
    backgroundColor: colors.surface,
    borderColor: colors.streak,
    borderStyle: 'dashed',
  },
  none: {
    backgroundColor: colors.surfaceMuted,
  },
  level: {
    backgroundColor: colors.accentSoft,
  },
});
