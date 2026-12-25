import {
  buildCouplePeople,
  matchesOwnerFilter,
  ownerPerson,
  ownerSwatch,
  type PeopleMember,
} from './couple-people';

function member(user_id: string, joined_at: string, profile: PeopleMember['profile']) {
  return { user_id, joined_at, profile };
}

const ANA = member('ana', '2026-01-01', { display_name: ' Ana ', color: null });
const BETO = member('beto', '2026-01-02', { display_name: 'Beto', color: 'sage' });
const people = buildCouplePeople([BETO, ANA], 'beto');

test('knows who is me, who is my partner and mixes both colors', () => {
  expect(people.me).toMatchObject({ id: 'ana', name: 'Ana', color: 'brown' });
  expect(people.partner).toMatchObject({ id: 'beto', name: 'Beto', color: 'sage' });
  expect(people.shared).toEqual({ strong: '#74775D', soft: '#EBECE3' });
});

test('names whoever has not written a name', () => {
  const unnamed = buildCouplePeople(
    [member('ana', '1', null), member('beto', '2', { display_name: '  ', color: null })],
    'beto',
  );
  expect([unnamed.me?.name, unnamed.partner?.name]).toEqual(['Tú', 'Tu pareja']);
});

test('works while the partner has not arrived', () => {
  const alone = buildCouplePeople([ANA], undefined);
  expect(alone.partner).toBeNull();
  expect(alone.shared).toEqual({ strong: '#D0668A', soft: '#FBE9EF' });
  expect(buildCouplePeople([], null).me).toBeNull();
});

test('finds the owner or falls back to both', () => {
  expect(ownerPerson(people, 'ana')?.name).toBe('Ana');
  expect(ownerPerson(people, 'stranger')).toBeNull();
  expect(ownerPerson(people, null)).toBeNull();
  expect(ownerSwatch(people, 'beto')).toBe(people.partner?.swatch);
  expect(ownerSwatch(people, 'stranger')).toBe(people.shared);
});

test.each([
  ['all', [true, true, true, true]],
  ['mine', [true, false, false, false]],
  ['partner', [false, true, false, false]],
  ['shared', [false, false, false, true]],
] as const)('the filter "%s" matches ana, beto, a stranger and both', (filter, expected) => {
  const owners = ['ana', 'beto', 'stranger', null];
  expect(owners.map((owner) => matchesOwnerFilter(filter, people, owner))).toEqual(expected);
});
