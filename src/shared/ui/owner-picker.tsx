import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Chip } from '@/shared/ui/chip';
import { Text } from '@/shared/ui/text';

import type { CouplePeople } from '@/shared/utils/couple-people';

type OwnerPickerProps = {
  people: CouplePeople;
  value: string | null;
  onChange: (ownerId: string | null) => void;
};

export function OwnerPicker({ people, value, onChange }: OwnerPickerProps) {
  const { me, partner } = people;

  return (
    <View style={styles.field}>
      <Text variant="caption" tone="muted" style={styles.label}>
        De quién es
      </Text>
      <View style={styles.chips}>
        <Chip
          label="De los dos"
          dotColor={people.shared.strong}
          selected={value === null}
          onPress={() => onChange(null)}
        />
        {me && (
          <Chip
            label="Mío"
            dotColor={me.swatch.strong}
            selected={value === me.id}
            onPress={() => onChange(me.id)}
          />
        )}
        {partner && (
          <Chip
            label={`De ${partner.name}`}
            dotColor={partner.swatch.strong}
            selected={value === partner.id}
            onPress={() => onChange(partner.id)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs + spacing.xxs,
  },
  label: {
    marginLeft: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
