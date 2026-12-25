import { toDay } from '@/shared/utils/date';

import { outingDays } from './outing-days';

const TODAY = new Date(2026, 11, 24);

test.each([
  ['a past streak', '2026-12-20', ['2026-12-24', '2026-12-25', '2026-12-26'], '2026-12-27'],
  ['yesterday', '2026-12-23', ['2026-12-24', '2026-12-25', '2026-12-26'], '2026-12-27'],
  ['today', '2026-12-24', ['2026-12-25', '2026-12-26', '2026-12-27'], '2026-12-28'],
])('%s offers the first days it can happen', (_name, reachedOn, quick, next) => {
  const days = outingDays(reachedOn, TODAY);
  expect(days.quick).toEqual(quick);
  expect(toDay(days.first)).toBe(quick[0]);
  expect(toDay(days.next)).toBe(next);
});
