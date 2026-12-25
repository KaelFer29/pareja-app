import { mixHex, mixSwatches } from './color-mix';
import { resolvePersonColors } from './person-color';

function colorsOf(...chosen: (string | null)[]) {
  const members = chosen.map((color, index) => ({
    userId: String(index),
    joinedAt: `2026-01-0${index + 1}`,
    color,
  }));
  return resolvePersonColors(members).map((member) => member.resolvedColor);
}

test('gives each person a different color by order of arrival', () => {
  expect(colorsOf(null, null)).toEqual(['brown', 'pink']);
  expect(colorsOf('lilac', null)).toEqual(['lilac', 'pink']);
  expect(colorsOf(null, 'brown')).toEqual(['pink', 'brown']);
  expect(colorsOf('pink', null)).toEqual(['pink', 'brown']);
  expect(colorsOf('unknown', 'sky')).toEqual(['brown', 'sky']);
});

test('sorts by arrival whatever the order of the rows', () => {
  const rows = [
    { userId: 'second', joinedAt: '2026-01-02', color: null },
    { userId: 'first', joinedAt: '2026-01-01', color: null },
  ];
  expect(resolvePersonColors(rows).map((row) => [row.userId, row.resolvedColor])).toEqual([
    ['first', 'brown'],
    ['second', 'pink'],
  ]);
});

test('mixes two colors channel by channel', () => {
  expect(mixHex('#000000', '#FFFFFF')).toBe('#808080');
  expect(mixHex('#0A0B0C', '#0A0B0C')).toBe('#0A0B0C');
  expect(
    mixSwatches({ strong: '#000000', soft: '#FFFFFF' }, { strong: '#101010', soft: '#FFFFFF' }),
  ).toEqual({ strong: '#080808', soft: '#FFFFFF' });
});
