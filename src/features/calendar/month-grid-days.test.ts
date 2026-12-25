import { toDay } from '@/shared/utils/date';

import { gridRange, gridWeeks } from './month-grid-days';

test.each([
  ['December starts on Tuesday', new Date(2026, 11, 1), '2026-11-30', '2027-01-10'],
  ['February starts on Monday', new Date(2027, 1, 1), '2027-02-01', '2027-03-14'],
  ['November starts on Sunday', new Date(2026, 10, 1), '2026-10-26', '2026-12-06'],
])('%s', (_name, month, first, last) => {
  const { start, end } = gridRange(month);
  expect([toDay(start), toDay(end)]).toEqual([first, last]);
  const days = gridWeeks(month).flat().map(toDay);
  expect(days).toHaveLength(42);
  expect([days[0], days[41]]).toEqual([first, last]);
});
