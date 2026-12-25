import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { Chip } from '@/shared/ui/chip';
import { daysBetween, parseDay, startOfToday, toDay } from '@/shared/utils/date';
import { formatNearDay } from '@/shared/utils/day-count';

import { outingDays } from '../outing-days';

type OutingDayPickerProps = {
  reachedOn: string;
  value: string | null;
  onChange: (day: string) => void;
};

export function OutingDayPicker({ reachedOn, value, onChange }: OutingDayPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  const today = startOfToday();
  const { first, quick, next } = outingDays(reachedOn, today);
  const custom = value && !quick.includes(value) ? parseDay(value) : null;

  function nameDay(date: Date) {
    return formatNearDay(date, daysBetween(today, date));
  }

  return (
    <>
      <View style={styles.days}>
        {quick.map((day) => (
          <Chip
            key={day}
            label={nameDay(parseDay(day))}
            selected={value === day}
            onPress={() => onChange(day)}
          />
        ))}
        <Chip
          label={custom ? nameDay(custom) : 'Otro día'}
          selected={custom !== null}
          onPress={() => setIsOpen(true)}
        />
      </View>
      {isOpen && (
        <DateTimePicker
          value={custom ?? next}
          mode="date"
          display="default"
          minimumDate={first}
          accentColor={colors.primary}
          onValueChange={(_event, date) => {
            close();
            onChange(toDay(date));
          }}
          onDismiss={close}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  days: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
