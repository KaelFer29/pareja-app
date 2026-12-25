import type { Tables } from '@/shared/lib/database.types';

import { getPetStats, isChristmasSeason, stageLabel, withPetBirthday } from './pet';

const NOW = new Date(2026, 11, 24, 15);

function pet(changes: Partial<Tables<'pets'>> = {}): Tables<'pets'> {
  return {
    couple_id: 'couple',
    name: 'Mili',
    fullness: 100,
    happiness: 100,
    xp: 0,
    streak: 5,
    best_streak: 5,
    last_care_on: '2026-12-24',
    last_action: null,
    last_actor: null,
    created_at: '2026-10-12T02:00:00Z',
    updated_at: NOW.toISOString(),
    ...changes,
  };
}

function hoursLater(hours: number) {
  return new Date(NOW.getTime() + hours * 3_600_000);
}

test('gets hungry faster than sad and never leaves the scale', () => {
  expect(getPetStats(pet(), hoursLater(5))).toMatchObject({ fullness: 80, happiness: 85 });
  expect(getPetStats(pet(), hoursLater(100))).toMatchObject({ fullness: 0, happiness: 0 });
  expect(getPetStats(pet({ fullness: 80 }), hoursLater(-5))).toMatchObject({ fullness: 80 });
});

test.each([
  [0, 1, 'baby', 4],
  [299, 3, 'baby', 4],
  [300, 4, 'puppy', 8],
  [699, 7, 'puppy', 8],
  [700, 8, 'adult', null],
])('%i points are level %i, %s', (xp, level, stage, nextStageLevel) => {
  expect(getPetStats(pet({ xp }), NOW)).toMatchObject({ level, stage, nextStageLevel });
});

test.each([
  [{ fullness: 24, happiness: 10 }, 23, 'hungry'],
  [{ fullness: 25, happiness: 24 }, 23, 'lonely'],
  [{ fullness: 25, happiness: 25 }, 23, 'sleepy'],
  [{ fullness: 90, happiness: 90 }, 6, 'sleepy'],
  [{ fullness: 70, happiness: 70 }, 7, 'happy'],
  [{ fullness: 69, happiness: 100 }, 22, 'calm'],
])('%j at %i hours is %s', (changes, hour, mood) => {
  const now = new Date(2026, 11, 24, hour);
  expect(getPetStats(pet({ ...changes, updated_at: now.toISOString() }), now).mood).toBe(mood);
});

test.each([
  ['2026-12-24', 5, true],
  ['2026-12-23', 5, false],
  ['2026-12-22', 0, false],
  [null, 0, false],
])('cared for on %s keeps a streak of %i', (last_care_on, streak, caredToday) => {
  expect(getPetStats(pet({ last_care_on }), NOW)).toMatchObject({ streak, caredToday });
});

test('the birthday is the Chilean day of the adoption', () => {
  const anniversary = {
    id: 'date',
    title: 'Aniversario',
    date: '2025-02-14',
    repeats_yearly: true,
  };
  expect(withPetBirthday([anniversary], pet())).toEqual([
    anniversary,
    {
      id: 'couple',
      kind: 'pet',
      title: 'Cumpleaños de Mili',
      date: '2026-10-11',
      repeats_yearly: true,
    },
  ]);
  expect(withPetBirthday([anniversary], null)).toEqual([anniversary]);
  expect(withPetBirthday(undefined, null)).toEqual([]);
});

test('Christmas lasts all December in Chile', () => {
  expect(isChristmasSeason(new Date('2026-12-01T02:59:00Z'))).toBe(false);
  expect(isChristmasSeason(new Date('2026-12-01T03:00:00Z'))).toBe(true);
  expect(isChristmasSeason(new Date('2027-01-01T02:59:00Z'))).toBe(true);
});

test('every stage has a feminine name', () => {
  expect((['baby', 'puppy', 'adult'] as const).map(stageLabel)).toEqual([
    'Perrita recién nacida',
    'Cachorrita',
    'Perrita adulta',
  ]);
});
