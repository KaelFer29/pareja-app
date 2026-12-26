import { personColors } from '@/shared/theme';

import { buildCouplePeople } from './couple-people';
import { personTape } from './person-tape';

const members = [
  { user_id: 'ana', joined_at: '1', profile: { display_name: 'Ana', color: 'pink' } },
  { user_id: 'beto', joined_at: '2', profile: { display_name: 'Beto', color: 'sage' } },
];

test('the tape has the color of who pasted it and a pattern that tells us apart', () => {
  const people = buildCouplePeople(members, 'beto');
  expect(personTape(people, 'ana')).toEqual({
    color: personColors.pink.strong,
    pattern: 'stripes',
  });
  expect(personTape(people, 'beto')).toEqual({ color: personColors.sage.strong, pattern: 'dots' });
});

test('without a known author the tape has no pattern', () => {
  const people = buildCouplePeople(members, 'beto');
  expect(personTape(people, null)).toEqual({ color: people.shared.strong, pattern: 'plain' });
  expect(personTape(people, 'someone')).toEqual({ color: people.shared.strong, pattern: 'plain' });
});
