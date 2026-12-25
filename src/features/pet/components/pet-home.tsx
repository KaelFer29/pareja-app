import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useNow } from '@/shared/hooks/use-now';
import { colors, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icon';
import { ProgressBar } from '@/shared/ui/progress-bar';
import { Text } from '@/shared/ui/text';
import { getPetStats, MOOD_MESSAGES, type PetStats } from '@/shared/utils/pet';

import { usePet } from '../hooks';
import { streakHint, streakState } from '../streak';
import type { Pet } from '../types';
import { PetActions } from './pet-actions';
import { PetAvatar, type PetAvatarHandle } from './pet-avatar';
import { PetHero } from './pet-hero';

const PET_SIZE = 170;

type PetHomeProps = {
  coupleId: string;
};

export function PetHome({ coupleId }: PetHomeProps) {
  const pet = usePet(coupleId);

  if (pet.isPending || pet.isError) return null;
  if (!pet.data) return <AdoptInvite />;
  return <PetCorner pet={pet.data} />;
}

function AdoptInvite() {
  return (
    <View style={styles.container}>
      <PetAvatar mood="happy" stage="baby" size={150} />
      <View style={styles.texts}>
        <Text variant="heading" align="center">
          Una perrita los espera
        </Text>
        <Text variant="caption" tone="muted" align="center">
          Adóptenla y cuídenla entre los dos para que crezca.
        </Text>
      </View>
      <Button title="Adoptar" size="sm" onPress={() => router.push('/pet')} />
    </View>
  );
}

function PetCorner({ pet }: { pet: Pet }) {
  const now = useNow();
  const stats = getPetStats(pet, now);
  const avatar = useRef<PetAvatarHandle>(null);
  const cheer = () => avatar.current?.cheer();

  return (
    <View style={styles.container}>
      <PetHero pet={pet} stats={stats} now={now} size={PET_SIZE} avatar={avatar} onCare={cheer} />

      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Ver a ${pet.name}`}
        onPress={() => router.push('/pet')}
        style={styles.texts}
        hitSlop={6}
      >
        <View style={styles.nameRow}>
          <Text variant="heading">{pet.name}</Text>
          <Icon icon={ChevronRight} size={18} color={colors.textMuted} />
        </View>
        <Text variant="caption" tone="muted" align="center">
          {MOOD_MESSAGES[stats.mood](pet.name)}
        </Text>
      </Pressable>

      <StreakHint stats={stats} />

      <View style={styles.bars}>
        <MiniBar label="Pancita" value={stats.fullness} color={colors.accent} />
        <MiniBar label="Ánimo" value={stats.happiness} color={colors.primary} />
      </View>

      <PetActions petName={pet.name} onCare={cheer} size="sm" />
    </View>
  );
}

function StreakHint({ stats }: { stats: PetStats }) {
  const atRisk = streakState(stats) === 'risk';
  return (
    <Text
      variant={atRisk ? 'captionStrong' : 'caption'}
      align="center"
      tone={atRisk ? 'default' : 'muted'}
      style={atRisk && styles.atRisk}
    >
      {streakHint(stats)}
    </Text>
  );
}

function MiniBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.bar}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <ProgressBar value={value / 100} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  texts: {
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.lg,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  atRisk: {
    color: colors.streak,
  },
  bars: {
    flexDirection: 'row',
    gap: spacing.md,
    alignSelf: 'stretch',
    paddingHorizontal: spacing.xl,
  },
  bar: {
    flex: 1,
    gap: spacing.xxs,
  },
});
