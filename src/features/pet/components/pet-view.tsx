import { useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { useNow } from '@/shared/hooks/use-now';
import { spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Text } from '@/shared/ui/text';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { getPetStats, MOOD_MESSAGES, stageLabel } from '@/shared/utils/pet';

import { describeLastCare } from '../last-care';
import type { Pet } from '../types';
import { PetActions } from './pet-actions';
import type { PetAvatarHandle } from './pet-avatar';
import { PetHero } from './pet-hero';
import { PetName } from './pet-name';
import { PetProgressCard } from './pet-progress-card';
import { PetStreakCard } from './pet-streak-card';

const PET_SIZE = 210;

type PetViewProps = {
  pet: Pet;
  people: CouplePeople;
};

export function PetView({ pet, people }: PetViewProps) {
  const now = useNow();
  const stats = getPetStats(pet, now);
  const avatar = useRef<PetAvatarHandle>(null);
  const cheer = () => avatar.current?.cheer();
  const lastCare = describeLastCare(pet, people, now);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Card tone="primary" style={styles.hero}>
        <PetHero pet={pet} stats={stats} now={now} size={PET_SIZE} avatar={avatar} onCare={cheer} />
        <PetName pet={pet} />
        <Text variant="caption" tone="accent">
          {stageLabel(stats.stage)}
        </Text>
        <Text tone="muted" align="center">
          {MOOD_MESSAGES[stats.mood](pet.name)}
        </Text>
      </Card>
      <PetActions petName={pet.name} onCare={cheer} />
      <PetProgressCard stats={stats} />
      <PetStreakCard pet={pet} stats={stats} />
      {lastCare && (
        <Text variant="caption" tone="muted" align="center">
          {lastCare}
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
});
