import { CalendarHeart, Flame, Trophy } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { formatDays } from '@/shared/utils/day-count';
import type { PetStats } from '@/shared/utils/pet';

import { OUTING_EVERY, streakHint } from '../streak';
import type { Pet } from '../types';
import { InfoRow } from './info-row';

type PetStreakCardProps = {
  pet: Pet;
  stats: PetStats;
};

export function PetStreakCard({ pet, stats }: PetStreakCardProps) {
  return (
    <Card style={styles.card}>
      <InfoRow icon={Flame} text={streakHint(stats)} />
      <InfoRow
        icon={CalendarHeart}
        text={`Cada ${formatDays(OUTING_EVERY)} de racha, ${pet.name} les propone una salida.`}
      />
      <InfoRow icon={Trophy} text={`Mejor racha: ${formatDays(pet.best_streak)}.`} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});
