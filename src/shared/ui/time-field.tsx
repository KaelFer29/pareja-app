import { Clock, X } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { colors } from '@/shared/theme';
import { dateToTime, formatTime, timeToDate } from '@/shared/utils/date';

import { Icon } from './icon';
import { PickerField } from './picker-field';

type TimeFieldProps = {
  value: string | null;
  onChange: (time: string | null) => void;
  placeholder: string;
  label?: string;
};

export function TimeField({ value, onChange, ...field }: TimeFieldProps) {
  return (
    <PickerField
      {...field}
      icon={Clock}
      text={value && formatTime(value)}
      picker={{ mode: 'time', value: value ? timeToDate(value) : new Date(), is24Hour: true }}
      onPick={(date) => onChange(dateToTime(date))}
      style={styles.field}
      accessory={
        value && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quitar hora"
            hitSlop={10}
            onPress={() => onChange(null)}
          >
            <Icon icon={X} size={18} color={colors.textMuted} />
          </Pressable>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
  },
});
