import { formatDays, formatDaysLeft, formatNearDay } from './day-count';

test('counts days in singular and plural', () => {
  expect([0, 1, 2].map(formatDays)).toEqual(['0 días', '1 día', '2 días']);
});

test('says how many days are left', () => {
  expect([0, 1, 2].map(formatDaysLeft)).toEqual(['Hoy', 'Mañana', 'En 2 días']);
});

test('names a day by how close it is', () => {
  const wednesday = new Date(2027, 0, 6);
  expect([0, 1, 2].map((daysLeft) => formatNearDay(wednesday, daysLeft))).toEqual([
    'Hoy',
    'Mañana',
    'Mié 6',
  ]);
});
