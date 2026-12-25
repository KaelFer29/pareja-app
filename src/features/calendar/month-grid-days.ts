import { addDays } from '@/shared/utils/date';

const WEEKS = 6;
const DAYS = 7;

export function gridRange(month: Date) {
  const daysFromMonday = (month.getDay() + 6) % DAYS;
  const start = addDays(month, -daysFromMonday);
  return { start, end: addDays(start, WEEKS * DAYS - 1) };
}

export function gridWeeks(month: Date) {
  const { start } = gridRange(month);
  return Array.from({ length: WEEKS }, (_, week) =>
    Array.from({ length: DAYS }, (_, weekday) => addDays(start, week * DAYS + weekday)),
  );
}
