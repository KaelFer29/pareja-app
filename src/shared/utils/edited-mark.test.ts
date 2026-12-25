import { withEditedMark } from './edited-mark';

const CREATED = '2026-12-24T10:00:00.000Z';

test.each([
  [CREATED, 'Ana'],
  ['2026-12-24T10:00:01.000Z', 'Ana'],
  ['2026-12-24T10:00:01.001Z', 'Ana · editada'],
])('a row changed at %s reads "%s"', (updated_at, expected) => {
  expect(withEditedMark('Ana', { created_at: CREATED, updated_at })).toBe(expected);
});
