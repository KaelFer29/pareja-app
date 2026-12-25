import { router } from 'expo-router';
import { Flame } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useSubmitOnce } from '@/shared/hooks/use-submit-once';
import { colors, radius, shadows, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import { formatDays } from '@/shared/utils/day-count';
import { failureMessage } from '@/shared/utils/failure-message';

import { useDismissOuting, usePendingOuting, useScheduleOuting } from '../hooks';
import type { PetOuting } from '../types';
import { OutingDayPicker } from './outing-day-picker';

const TAIL_SIZE = 18;
const TAIL_OVERLAP = 10;

type OutingProposalProps = {
  coupleId: string;
  petName: string;
};

export function OutingProposal({ coupleId, petName }: OutingProposalProps) {
  const outing = usePendingOuting(coupleId);
  if (!outing.data) return null;

  return (
    <View key={outing.data.id} style={styles.wrapper}>
      <View style={styles.bubble}>
        <OutingIdea outing={outing.data} petName={petName} />
        <OutingAnswer coupleId={coupleId} outing={outing.data} />
      </View>
      <View style={styles.tail} />
    </View>
  );
}

function OutingIdea({ outing, petName }: { outing: PetOuting; petName: string }) {
  const { idea, streak } = outing;

  return (
    <View style={styles.idea}>
      <View style={styles.streakRow}>
        <Icon icon={Flame} size={13} color={colors.streak} fill={colors.streak} />
        <Text variant="kicker" style={styles.streak}>
          ¡{formatDays(streak)} de racha! {petName} propone
        </Text>
      </View>
      <Text variant="heading" align="center">
        {idea ? `${idea.title} ${idea.emoji}` : 'Una salida juntos'}
      </Text>
    </View>
  );
}

function OutingAnswer({ coupleId, outing }: { coupleId: string; outing: PetOuting }) {
  const [day, setDay] = useState<string | null>(null);
  const schedule = useScheduleOuting(coupleId);
  const dismiss = useDismissOuting(coupleId);
  const submitOnce = useSubmitOnce();

  function confirm() {
    if (!day) return;
    submitOnce((allowAgain) =>
      schedule.mutate(
        { outingId: outing.id, day },
        {
          onSuccess: (event) =>
            router.push({ pathname: '/calendar/[id]', params: { id: event.id } }),
          onError: allowAgain,
        },
      ),
    );
  }

  return (
    <>
      <OutingDayPicker reachedOn={outing.reached_on} value={day} onChange={setDay} />
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => dismiss.mutate(outing.id)}
          disabled={dismiss.isPending}
          hitSlop={8}
          style={styles.dismiss}
        >
          <Text variant="caption" tone="muted">
            Esta vez no
          </Text>
        </Pressable>
        <View style={styles.schedule}>
          <Button
            title="Agendar"
            size="sm"
            disabled={!day}
            loading={schedule.isPending}
            onPress={confirm}
          />
        </View>
      </View>
      {(schedule.isError || dismiss.isError) && (
        <Text variant="caption" tone="danger" align="center">
          {failureMessage('No se pudo guardar la salida')}
        </Text>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingBottom: spacing.xs,
  },
  bubble: {
    alignSelf: 'stretch',
    alignItems: 'stretch',
    gap: spacing.sm + spacing.xs,
    paddingVertical: spacing.sm + spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  tail: {
    width: TAIL_SIZE,
    height: TAIL_SIZE,
    marginTop: -TAIL_OVERLAP,
    backgroundColor: colors.surface,
    transform: [{ rotate: '45deg' }],
    borderBottomRightRadius: radius.paper,
  },
  idea: {
    alignItems: 'center',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  streak: {
    color: colors.streak,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dismiss: {
    paddingHorizontal: spacing.sm,
  },
  schedule: {
    flex: 1,
  },
});
