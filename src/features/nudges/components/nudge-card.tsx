import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Notice } from '@/shared/ui/notice';
import { Text } from '@/shared/ui/text';
import { formatRelative } from '@/shared/utils/date';
import { failureMessage } from '@/shared/utils/failure-message';

import { useLastReceivedNudge } from '../hooks';
import { describeNudge, NUDGE_KINDS } from '../kinds';
import { useSendNudge } from '../use-send-nudge';

type NudgeCardProps = {
  coupleId: string;
  userId: string;
  partnerName: string;
};

export function NudgeCard({ coupleId, userId, partnerName }: NudgeCardProps) {
  const { send, sentKind, isPending, isError } = useSendNudge(coupleId);
  const lastReceived = useLastReceivedNudge(coupleId, userId);

  const status = sentKind
    ? `Enviaste ${describeNudge(sentKind)}`
    : lastReceived.data
      ? `Te envió ${describeNudge(lastReceived.data.kind)} ${formatRelative(lastReceived.data.created_at)}`
      : 'Toca un emoji para enviarlo';

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text variant="bodyStrong" numberOfLines={1}>
            Toque a {partnerName}
          </Text>
          <Text variant="caption" tone={sentKind ? 'primary' : 'muted'} numberOfLines={2}>
            {status}
          </Text>
        </View>
        <View style={styles.options}>
          {NUDGE_KINDS.map((option) => {
            const isSent = sentKind === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityLabel={`Enviar ${option.label}`}
                disabled={isPending}
                onPress={() => send(option.value)}
                style={({ pressed }) => [styles.option, (pressed || isSent) && styles.optionActive]}
              >
                <Text variant="emojiNudge">{option.emoji}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {isError && <Notice message={failureMessage('No se pudo enviar el toque')} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.md - spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  options: {
    flexDirection: 'row',
    gap: spacing.xs + spacing.xxs,
  },
  option: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  optionActive: {
    backgroundColor: colors.primarySoft,
    transform: [{ scale: 1.08 }],
  },
});
