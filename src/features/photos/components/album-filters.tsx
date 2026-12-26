import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Chip } from '@/shared/ui/chip';
import { WashiTape } from '@/shared/ui/washi-tape';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { personTape } from '@/shared/utils/person-tape';

import type { PhotoFilter } from '../album';

type AlbumFiltersProps = {
  value: PhotoFilter;
  people: CouplePeople;
  onChange: (value: PhotoFilter) => void;
};

export function AlbumFilters({ value, people, onChange }: AlbumFiltersProps) {
  const options = [
    { value: 'all', label: 'Todas', owner: null },
    { value: 'mine', label: 'Mías', owner: people.me },
    { value: 'partner', label: 'De mi pareja', owner: people.partner },
  ] as const;

  return (
    <View style={styles.filters}>
      {options.map(({ value: option, label, owner }) => (
        <Chip
          key={option}
          label={label}
          mark={owner && <WashiTape tape={personTape(people, owner.id)} width={18} height={10} />}
          selected={value === option}
          onPress={() => onChange(option)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
