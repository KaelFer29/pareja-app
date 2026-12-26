import { tapePatternPath } from './tape-pattern';

const TAPE = { width: 40, height: 20 };

function shapes(path: string) {
  return path.split('M').length - 1;
}

test('stripes start before the edge so the tape has no empty corner', () => {
  const path = tapePatternPath('stripes', TAPE);
  expect(path.startsWith('M-10 20')).toBe(true);
  expect(shapes(path)).toBe(4);
});

test('dots fill the tape in rows and columns', () => {
  expect(shapes(tapePatternPath('dots', TAPE))).toBe(8);
});

test('a plain tape draws nothing', () => {
  expect(tapePatternPath('plain', TAPE)).toBe('');
});
