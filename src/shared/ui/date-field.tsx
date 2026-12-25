import { CalendarDays } from 'lucide-react-native';

import { formatDay, parseDay, toDay } from '@/shared/utils/date';

import { PickerField } from './picker-field';

type DateFieldProps = {
  value: string | null;
  onChange: (day: string) => void;
  placeholder: string;
  label?: string;
  maximumDate?: Date;
  minimumDate?: Date;
};

export function DateField({ value, onChange, maximumDate, minimumDate, ...field }: DateFieldProps) {
  return (
    <PickerField
      {...field}
      icon={CalendarDays}
      text={value && formatDay(value)}
      picker={{
        mode: 'date',
        value: value ? parseDay(value) : (maximumDate ?? new Date()),
        maximumDate,
        minimumDate,
      }}
      onPick={(date) => onChange(toDay(date))}
    />
  );
}
