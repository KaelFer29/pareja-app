import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Chip } from '@/shared/ui/chip';
import type { CouplePeople, OwnerFilter as OwnerFilterValue } from '@/shared/utils/couple-people';

type OwnerFilterProps = {
  people: CouplePeople;
  value: OwnerFilterValue;
  onChange: (filter: OwnerFilterValue) => void;
};

export function OwnerFilter({ people, value, onChange }: OwnerFilterProps) {
  const { me, partner } = people;

  return (
    <View style={styles.chips}>
      <Chip label="Todos" selected={value === 'all'} onPress={() => onChange('all')} />
      <Chip
        label="De los dos"
        dotColor={people.shared.strong}
        selected={value === 'shared'}
        onPress={() => onChange('shared')}
      />
      {me && (
        <Chip
          label="Míos"
          dotColor={me.swatch.strong}
          selected={value === 'mine'}
          onPress={() => onChange('mine')}
        />
      )}
      {partner && (
        <Chip
          label={`De ${partner.name}`}
          dotColor={partner.swatch.strong}
          selected={value === 'partner'}
          onPress={() => onChange('partner')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
