import {
  buildAgenda,
  buildUpcomingAgenda,
  groupByDay,
  type AgendaEvent,
  type AgendaSpecial,
} from './agenda';

const FROM = new Date(2026, 11, 24);
const TO = new Date(2027, 1, 28);
const UPCOMING_DAYS = 60;

function plan(changes: Partial<AgendaEvent>): AgendaEvent {
  return {
    id: 'plan',
    title: 'Plan',
    starts_on: '2026-12-24',
    ends_on: null,
    start_time: null,
    end_time: null,
    ...changes,
  };
}

function special(changes: Partial<AgendaSpecial>): AgendaSpecial {
  return { id: 'special', title: 'Fecha', date: '2020-12-31', repeats_yearly: true, ...changes };
}

test('a plan of several days shows its hours only where they belong', () => {
  const trip = plan({ ends_on: '2026-12-26', start_time: '08:00', end_time: '20:00' });
  expect(
    buildAgenda([trip], [], FROM, TO).map(({ day, startTime, endTime, span }) => ({
      day,
      startTime,
      endTime,
      span,
    })),
  ).toEqual([
    { day: '2026-12-24', startTime: '08:00', endTime: null, span: { index: 0, total: 3 } },
    { day: '2026-12-25', startTime: null, endTime: null, span: { index: 1, total: 3 } },
    { day: '2026-12-26', startTime: null, endTime: '20:00', span: { index: 2, total: 3 } },
  ]);
});

test('a plan that started before keeps only the days inside the range', () => {
  const trip = plan({ starts_on: '2026-12-20', ends_on: '2026-12-25' });
  expect(buildAgenda([trip], [], FROM, TO).map((item) => item.span?.index)).toEqual([4, 5]);
});

test('a plan that ends before it starts shows nothing', () => {
  expect(buildAgenda([plan({ ends_on: '2026-12-01' })], [], FROM, TO)).toEqual([]);
});

test('important dates come back every year inside the range', () => {
  const dates = [
    special({ id: 'new-year', date: '2020-01-01' }),
    special({ id: 'leap', date: '1996-02-29' }),
    special({ id: 'future', date: '2030-01-05' }),
    special({ id: 'once', date: '2027-01-10', repeats_yearly: false }),
    special({ id: 'first', date: '2027-01-15' }),
  ];
  expect(
    buildAgenda([], dates, FROM, TO).map(({ id, day, years }) => ({ id, day, years })),
  ).toEqual([
    { id: 'new-year', day: '2027-01-01', years: 7 },
    { id: 'once', day: '2027-01-10', years: null },
    { id: 'first', day: '2027-01-15', years: null },
    { id: 'leap', day: '2027-02-28', years: 31 },
  ]);
});

test('on the same day dates go first and plans follow the clock', () => {
  const events = [
    plan({ id: 'dinner', start_time: '21:00' }),
    plan({ id: 'breakfast', start_time: '09:00' }),
    plan({ id: 'all-day' }),
  ];
  const dates = [special({ id: 'pet', kind: 'pet', date: '2020-12-24' })];
  const items = buildAgenda(events, dates, FROM, TO);
  expect(items.map((item) => item.id)).toEqual(['pet', 'all-day', 'breakfast', 'dinner']);
  expect(items.map((item) => item.kind)).toEqual(['pet', 'plan', 'plan', 'plan']);
});

test('groupByDay keeps the order inside each day', () => {
  const items = buildAgenda(
    [plan({ id: 'a', start_time: '10:00' }), plan({ id: 'b', ends_on: '2026-12-25' })],
    [],
    FROM,
    TO,
  );
  const ids = [...groupByDay(items)].map(([day, group]) => [day, group.map((item) => item.id)]);
  expect(ids).toEqual([
    ['2026-12-24', ['b', 'a']],
    ['2026-12-25', ['b']],
  ]);
});

test('the upcoming agenda names a plan of several days once', () => {
  const trip = plan({ id: 'trip', ends_on: '2026-12-26' });
  const dinner = plan({ id: 'dinner', starts_on: '2026-12-25' });
  const items = buildUpcomingAgenda([trip, dinner], [special({})], FROM, UPCOMING_DAYS);
  expect(items.map(({ id, day }) => [id, day])).toEqual([
    ['trip', '2026-12-24'],
    ['dinner', '2026-12-25'],
    ['special', '2026-12-31'],
  ]);
});

const SAME_DAY = { start_time: '16:00:00', end_time: '18:00:00' };
const WITHOUT_END = { start_time: '16:00:00' };
const LAST_DAY = { starts_on: '2026-12-22', ends_on: '2026-12-24', start_time: '16:00:00' };
const FIRST_DAY = { ends_on: '2026-12-26', start_time: '08:00:00', end_time: '09:00:00' };

test.each([
  ['before its end time', SAME_DAY, 17, 59, true],
  ['at its end time', SAME_DAY, 18, 0, false],
  ['without end time, before it starts', WITHOUT_END, 15, 59, true],
  ['without end time, once it starts', WITHOUT_END, 16, 0, false],
  ['of the whole day, at night', {}, 23, 59, true],
  ['on its last day, before its end time', { ...LAST_DAY, end_time: '18:00:00' }, 17, 59, true],
  ['on its last day, after its end time', { ...LAST_DAY, end_time: '18:00:00' }, 18, 1, false],
  ['on its last day, without end time', LAST_DAY, 23, 59, true],
  ['of several days, after the hours of its first day', FIRST_DAY, 20, 0, true],
])('a plan %s', (_moment, changes, hour, minute, isShown) => {
  const now = new Date(2026, 11, 24, hour, minute);
  expect(buildUpcomingAgenda([plan(changes)], [], now, UPCOMING_DAYS)).toHaveLength(
    isShown ? 1 : 0,
  );
});
