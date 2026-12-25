import { toDay } from './date';
import {
  describeSpecial,
  formatDaysLeft,
  formatYears,
  getOccurrence,
  sortByUpcoming,
} from './occurrence';

const TODAY = new Date(2026, 11, 24);

function yearly(date: string) {
  return { date, repeats_yearly: true };
}

describe('getOccurrence', () => {
  test.each([
    ['2025-02-14', '2027-02-14', 52, 2],
    ['2020-12-24', '2026-12-24', 0, 6],
    ['2020-12-23', '2027-12-23', 364, 7],
    ['1996-02-29', '2027-02-28', 66, 31],
  ])('%s comes back on %s', (date, next, daysLeft, years) => {
    const occurrence = getOccurrence(yearly(date), TODAY);
    expect(occurrence && toDay(occurrence.date)).toBe(next);
    expect(occurrence).toMatchObject({ daysLeft, years });
  });

  test('February 29 keeps its day on leap years', () => {
    const occurrence = getOccurrence(yearly('1996-02-29'), new Date(2028, 0, 1));
    expect(occurrence && toDay(occurrence.date)).toBe('2028-02-29');
  });

  test('a yearly date that has not happened yet has no years', () => {
    expect(getOccurrence(yearly('2027-05-01'), TODAY)).toMatchObject({ years: null });
  });

  test('a date that happens once is over the next day', () => {
    const once = { date: '2026-12-23', repeats_yearly: false };
    expect(getOccurrence(once, TODAY)).toBeNull();
    expect(getOccurrence({ ...once, date: '2026-12-24' }, TODAY)).toMatchObject({ daysLeft: 0 });
  });
});

test('sortByUpcoming puts the closest first and the past at the end, newest first', () => {
  const items = [
    { id: 'old', date: '2020-01-01', repeats_yearly: false },
    { id: 'recent', date: '2026-10-01', repeats_yearly: false },
    { id: 'far', ...yearly('2020-12-20') },
    { id: 'near', ...yearly('2020-12-25') },
  ];
  expect(sortByUpcoming(items, TODAY).map((item) => item.id)).toEqual([
    'near',
    'far',
    'recent',
    'old',
  ]);
  expect(sortByUpcoming([], TODAY)).toEqual([]);
});

test('labels', () => {
  expect([0, 1, 2].map(formatDaysLeft)).toEqual(['Hoy', 'Mañana', 'En 2 días']);
  expect([null, 0, 1, 2].map(formatYears)).toEqual([null, null, '1 año', '2 años']);
  expect(describeSpecial('special', 3)).toBe('3 años');
  expect(describeSpecial('special', null)).toBe('Fecha importante');
  expect(describeSpecial('pet', 1)).toBe('Cumple 1 año');
  expect(describeSpecial('pet', null)).toBe('Día de adopción');
});
