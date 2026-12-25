import { Sparkles } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { ProgressBar } from '@/shared/ui/progress-bar';
import { Text } from '@/shared/ui/text';
import type { PetStats } from '@/shared/utils/pet';

import { InfoRow } from './info-row';

export function PetProgressCard({ stats }: { stats: PetStats }) {
  return (
    <Card style={styles.card}>
      <View style={styles.level}>
        <View style={styles.levelBadge}>
          <Text variant="badgeLarge" tone="accent">
            Nivel {stats.level}
          </Text>
        </View>
        <View style={styles.levelBar}>
          <ProgressBar value={stats.progress} color={colors.accent} height={8} />
        </View>
      </View>
      <InfoRow
        icon={Sparkles}
        text={
          stats.nextStageLevel
            ? `Evoluciona en el nivel ${stats.nextStageLevel}.`
            : 'Ya es una perrita adulta. ¡Lo lograron!'
        }
      />
      <Stat label="Pancita" value={stats.fullness} color={colors.accent} />
      <Stat label="Ánimo" value={stats.happiness} color={colors.primary} />
    </Card>
  );
}

type StatProps = {
  label: string;
  value: number;
  color: string;
};

function Stat({ label, value, color }: StatProps) {
  return (
    <View style={styles.stat}>
      <View style={styles.statHeader}>
        <Text variant="bodyStrong">{label}</Text>
        <Text variant="caption" tone="muted">
          {Math.round(value)}%
        </Text>
      </View>
      <ProgressBar value={value / 100} color={color} height={10} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
  },
  levelBadge: {
    paddingHorizontal: spacing.md - spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  levelBar: {
    flex: 1,
  },
  stat: {
    gap: spacing.xs + spacing.xxs,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
