import { createElement } from 'react';

export default function DateTimePicker(props: Record<string, unknown>) {
  return createElement('DateTimePicker', { testID: 'date-time-picker', ...props });
}
