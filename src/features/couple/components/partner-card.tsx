import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { ViewableAvatar } from '@/shared/ui/avatar-viewer';
import { Card } from '@/shared/ui/card';
import { SectionHeader } from '@/shared/ui/section-header';
import { Text } from '@/shared/ui/text';

import { useCouple } from '../couple-provider';
import { StartedOnField } from './started-on-field';

const AVATAR_SIZE = 52;

export function PartnerCard() {
  const { couple, partner } = useCouple();
  const name = partner?.profile?.display_name || 'Sin nombre';

  return (
    <View style={styles.section}>
      <SectionHeader title="Tu pareja" />
      <Card style={styles.card}>
        <View style={styles.partner}>
          <ViewableAvatar
            path={partner?.profile?.avatar_path}
            name={name}
            size={AVATAR_SIZE}
            ringColor={colors.primarySoft}
          />
          <View style={styles.texts}>
            <Text variant="heading">{name}</Text>
            <Text variant="caption" tone="muted">
              Vinculados en Pareja
            </Text>
          </View>
        </View>
        {couple && (
          <StartedOnField coupleId={couple.id} startedOn={couple.started_on} label="Juntos desde" />
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md - spacing.xs,
  },
  card: {
    gap: spacing.md,
  },
  partner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
  },
  texts: {
    flex: 1,
  },
});
