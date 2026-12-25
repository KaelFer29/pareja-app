import {
  addDays,
  addMonths,
  chileMonth,
  dateToTime,
  daysBetween,
  formatChileDateTime,
  formatChileDateTimeShort,
  formatChileWeekdayDay,
  formatDay,
  formatDayWithoutYear,
  formatLongDate,
  formatMonthShort,
  formatMonthYear,
  formatRelative,
  formatTime,
  formatWeekday,
  parseDay,
  startOfMonth,
  startOfToday,
  timeToDate,
  toChileDay,
  toDay,
  wasEditedAfterCreate,
} from './date';

const LATE_NIGHT_UTC = '2026-12-25T02:30:00Z';

describe('days without time', () => {
  test('keep their day when they are read and written', () => {
    expect(toDay(parseDay('2026-03-01'))).toBe('2026-03-01');
    expect(toDay(parseDay('2024-02-29'))).toBe('2024-02-29');
    expect(formatDay('2026-01-01')).toBe('1 de enero de 2026');
  });

  test('today starts at midnight', () => {
    expect(startOfToday()).toEqual(new Date(2026, 11, 24));
  });

  test('count correctly when the clock changes in Chile', () => {
    expect(daysBetween(new Date(2026, 3, 4), new Date(2026, 3, 5))).toBe(1);
    expect(daysBetween(new Date(2026, 8, 5), new Date(2026, 8, 6))).toBe(1);
    expect(daysBetween(new Date(2026, 11, 24), new Date(2026, 11, 20))).toBe(-4);
  });

  test('move across months and years', () => {
    expect(toDay(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
    expect(toDay(addDays(new Date(2026, 2, 1), -1))).toBe('2026-02-28');
    expect(toDay(addMonths(new Date(2026, 0, 31), 1))).toBe('2026-02-01');
    expect(toDay(addMonths(new Date(2026, 0, 31), -1))).toBe('2025-12-01');
    expect(toDay(startOfMonth(new Date(2026, 11, 24)))).toBe('2026-12-01');
  });
});

describe('moments in Chile', () => {
  test('belong to the Chilean day even when it is already tomorrow in UTC', () => {
    expect(toChileDay(LATE_NIGHT_UTC)).toBe('2026-12-24');
    expect(chileMonth(new Date('2027-01-01T02:59:00Z'))).toBe(12);
    expect(chileMonth(new Date('2027-01-01T03:00:00Z'))).toBe(1);
  });

  test('are written with their Chilean hour', () => {
    expect(formatLongDate(LATE_NIGHT_UTC)).toBe('24 de diciembre de 2026');
    expect(formatChileDateTime(LATE_NIGHT_UTC)).toBe('24 de diciembre de 2026 a las 23:30');
    expect(formatChileDateTimeShort(LATE_NIGHT_UTC)).toBe('24 dic, 23:30');
    expect(formatChileWeekdayDay(LATE_NIGHT_UTC)).toBe('jueves 24');
  });
});

describe('labels', () => {
  const day = new Date(2026, 11, 24);

  test('start with a capital letter when they open a line', () => {
    expect(formatWeekday(day)).toBe('Jueves, 24 de diciembre');
    expect(formatMonthYear(day)).toBe('Diciembre de 2026');
    expect(formatDayWithoutYear(day)).toBe('24 de diciembre');
    expect(formatMonthShort(day)).toBe('DIC');
  });

  test.each([
    [59, 'hace un momento'],
    [60, 'hace 1 min'],
    [3599, 'hace 59 min'],
    [3600, 'hace 1 h'],
    [86_399, 'hace 23 h'],
    [86_400, 'el 23 de diciembre de 2026'],
  ])('%i seconds ago reads "%s"', (seconds, label) => {
    const now = new Date('2026-12-24T18:30:00-03:00');
    const moment = new Date(now.getTime() - seconds * 1000).toISOString();
    expect(formatRelative(moment, now)).toBe(label);
  });

  test('a change within the first second is not an edition', () => {
    expect(wasEditedAfterCreate('2026-12-24T10:00:00.000Z', '2026-12-24T10:00:01.000Z')).toBe(
      false,
    );
    expect(wasEditedAfterCreate('2026-12-24T10:00:00.000Z', '2026-12-24T10:00:01.001Z')).toBe(true);
  });
});

test('hours survive the round trip to a date', () => {
  expect(formatTime('09:05:00')).toBe('09:05');
  expect(dateToTime(timeToDate('09:05:00'))).toBe('09:05');
  expect(timeToDate('23:15', new Date(2026, 0, 2))).toEqual(new Date(2026, 0, 2, 23, 15));
});
