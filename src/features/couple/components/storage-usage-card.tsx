import { HardDrive } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Icon } from '@/shared/ui/icon';
import { Notice } from '@/shared/ui/notice';
import { ProgressBar } from '@/shared/ui/progress-bar';
import { SectionHeader } from '@/shared/ui/section-header';
import { Text } from '@/shared/ui/text';

import { useStorageUsage } from '../hooks';
import { describeStorage } from '../storage-size';

export function StorageUsageCard() {
  const usage = useStorageUsage();
  const { ratio, isNearLimit, text } = describeStorage(usage.data ?? 0);

  return (
    <View style={styles.section}>
      <SectionHeader title="Almacenamiento" />
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Icon icon={HardDrive} size={19} color={colors.accent} />
          </View>
          <View style={styles.texts}>
            <Text variant="bodyStrong">Fotos y avatares</Text>
            <Text variant="caption" tone="muted">
              {usage.isPending && 'Calculando uso'}
              {usage.isError && 'No se pudo calcular el uso'}
              {usage.isSuccess && text}
            </Text>
          </View>
        </View>
        {!usage.isError && (
          <ProgressBar
            value={ratio}
            color={isNearLimit ? colors.danger : colors.primary}
            height={8}
          />
        )}
        {isNearLimit && !usage.isError && (
          <Notice message="Se están acercando al límite gratis de 1 GB. Borren fotos que ya no necesiten." />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.tile,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
});
