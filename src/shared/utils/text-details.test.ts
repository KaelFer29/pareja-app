import { describeDue } from './due-label';
import { withGlyphRoom } from './handwriting';
import { tiltFor } from './tilt';

test.each([
  ['2026-12-23', '23 dic', 'overdue'],
  ['2026-12-24', 'Hoy', 'soon'],
  ['2026-12-25', 'Mañana', 'soon'],
  ['2026-12-26', '26 dic', 'later'],
])('a todo for %s reads %s and is %s', (day, label, status) => {
  expect(describeDue(day, new Date(2026, 11, 24))).toEqual({ label, status });
});

test('the tilt of a note depends only on its id', () => {
  expect(['', 'a', 'b', 'note-1', 'note-2'].map(tiltFor)).toEqual([
    '-2.4deg',
    '1.6deg',
    '-1.2deg',
    '-2.4deg',
    '1.1deg',
  ]);
});

test('handwriting leaves room for the last letter', () => {
  expect(withGlyphRoom('Hola')).toBe('Hola\u00a0');
});
