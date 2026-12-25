import { MapPin } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';

import type { AddressResult } from '../search';

type AddressResultsProps = {
  results: AddressResult[];
  onSelect: (result: AddressResult) => void;
};

export function AddressResults({ results, onSelect }: AddressResultsProps) {
  return (
    <View style={styles.results}>
      {results.length === 0 ? (
        <Text variant="caption" tone="muted" style={styles.empty}>
          No encontramos ese lugar. Prueba agregando la ciudad o el país.
        </Text>
      ) : (
        results.map((result) => (
          <Pressable
            key={result.id}
            accessibilityRole="button"
            accessibilityLabel={`${result.name}, ${result.address}`}
            onPress={() => onSelect(result)}
            style={({ pressed }) => [styles.result, pressed && styles.pressed]}
          >
            <Icon icon={MapPin} size={18} color={colors.primary} />
            <View style={styles.texts}>
              <Text variant="bodyStrong" numberOfLines={1}>
                {result.name}
              </Text>
              <Text variant="caption" tone="muted" numberOfLines={2}>
                {result.address}
              </Text>
            </View>
          </Pressable>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  results: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + spacing.xxs,
    paddingHorizontal: spacing.md - spacing.xs,
    paddingVertical: spacing.sm + spacing.xxs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.primarySoft,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  empty: {
    padding: spacing.md - spacing.xs,
  },
});
