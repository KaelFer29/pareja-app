import type { Tables } from '@/shared/lib/database.types';
import { buildCouplePeople } from '@/shared/utils/couple-people';

import { describeLastCare } from './last-care';

const NOW = new Date('2026-12-24T21:30:00Z');
const PEOPLE = buildCouplePeople(
  ['Ana', 'Beto'].map((name) => ({
    user_id: name.toLowerCase(),
    joined_at: '2026-10-12T15:00:00Z',
    profile: { display_name: name, color: null },
  })),
  'beto',
);

function petCaredBy(actor: string | null, action: string | null): Tables<'pets'> {
  return {
    couple_id: 'couple-1',
    name: 'Mili',
    fullness: 90,
    happiness: 85,
    xp: 450,
    streak: 6,
    best_streak: 12,
    last_care_on: '2026-12-24',
    last_action: action,
    last_actor: actor,
    created_at: '2026-10-12T15:00:00Z',
    updated_at: '2026-12-24T19:30:00Z',
  };
}

function lastCare(actor: string | null, action: string | null) {
  return describeLastCare(petCaredBy(actor, action), PEOPLE, NOW);
}

test.each([
  ['ana', 'feed', 'Le diste de comer a Mili hace 2 h.'],
  ['ana', 'pet', 'Le hiciste mimos a Mili hace 2 h.'],
  ['ana', 'play', 'Jugaste con Mili hace 2 h.'],
  ['beto', 'feed', 'Beto le dio de comer a Mili hace 2 h.'],
  ['beto', 'pet', 'Beto le hizo mimos a Mili hace 2 h.'],
  ['beto', 'play', 'Beto jugó con Mili hace 2 h.'],
  ['someone-else', 'play', 'Alguien jugó con Mili hace 2 h.'],
])('%s did %s', (actor, action, text) => {
  expect(lastCare(actor, action)).toBe(text);
});

test.each([
  [null, 'feed'],
  ['ana', null],
  ['ana', 'toString'],
])('says nothing when %s did %s', (actor, action) => {
  expect(lastCare(actor, action)).toBeNull();
});
