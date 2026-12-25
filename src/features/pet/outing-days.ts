import { addDays, parseDay, toDay } from '@/shared/utils/date';

const QUICK_DAYS = 3;

export function outingDays(reachedOn: string, today: Date) {
  const dayAfter = addDays(parseDay(reachedOn), 1);
  const first = dayAfter > today ? dayAfter : today;
  return {
    first,
    quick: Array.from({ length: QUICK_DAYS }, (_, index) => toDay(addDays(first, index))),
    next: addDays(first, QUICK_DAYS),
  };
}
