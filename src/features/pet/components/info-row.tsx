import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';

type InfoRowProps = {
  icon: LucideIcon;
  text: string;
};

export function InfoRow({ icon, text }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Icon icon={icon} size={18} color={colors.primary} />
      <Text variant="caption" style={styles.text}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  text: {
    flex: 1,
  },
});
