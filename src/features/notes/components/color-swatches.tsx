import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { noteColors, radius, spacing, type NoteColor } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';

import { COLOR_LABELS, NOTE_COLOR_KEYS } from '../colors';

type ColorSwatchesProps = {
  value: NoteColor;
  onChange: (color: NoteColor) => void;
};

export function ColorSwatches({ value, onChange }: ColorSwatchesProps) {
  return (
    <View style={styles.swatches}>
      {NOTE_COLOR_KEYS.map((key) => {
        const { paper, ink } = noteColors[key];
        const isSelected = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={COLOR_LABELS[key]}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(key)}
            hitSlop={4}
            style={[styles.swatch, { backgroundColor: paper }, isSelected && { borderColor: ink }]}
          >
            {isSelected && <Icon icon={Check} size={16} color={ink} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  swatches: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm + spacing.xs,
  },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
});
