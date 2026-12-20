import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, type Swatch } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';

const SIZE = 26;
const HIT_SLOP = 10;

type TodoCheckProps = {
  done: boolean;
  swatch: Swatch;
  accessibilityLabel: string;
  disabled?: boolean;
  onPress: () => void;
};

export function TodoCheck({ done, swatch, accessibilityLabel, disabled, onPress }: TodoCheckProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done, disabled }}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      onPress={onPress}
      style={({ pressed }) => [
        styles.check,
        done
          ? { backgroundColor: swatch.strong, borderColor: colors.background }
          : { backgroundColor: swatch.soft, borderColor: swatch.strong },
        pressed && styles.pressed,
      ]}
    >
      {done && <Icon icon={Check} size={14} color={colors.primaryText} strokeWidth={3.5} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  check: {
    width: SIZE,
    height: SIZE,
    borderRadius: radius.pill,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
