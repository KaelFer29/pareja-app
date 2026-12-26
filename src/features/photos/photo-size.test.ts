import { croppedHeight, fitPhoto, isWide } from './photo-size';

const AVAILABLE = { width: 300, height: 400 };

test.each([
  ['a wide photo uses the whole width', { width: 1600, height: 1200 }, { width: 300, height: 225 }],
  ['a tall photo stops at the height', { width: 900, height: 1800 }, { width: 200, height: 400 }],
  ['a photo of the same shape fills it', { width: 3, height: 4 }, { width: 300, height: 400 }],
  ['a photo without size is a square', { width: 0, height: 0 }, { width: 300, height: 300 }],
])('%s', (_name, photo, expected) => {
  expect(fitPhoto(photo, AVAILABLE)).toEqual(expected);
});

test.each([
  ['wider than a square', { width: 1600, height: 1200 }, true],
  ['almost a square', { width: 1100, height: 1000 }, false],
  ['tall', { width: 900, height: 1600 }, false],
  ['of unknown size', { width: 0, height: 0 }, false],
])('a photo %s is wide: %s', (_name, photo, expected) => {
  expect(isWide(photo)).toBe(expected);
});

test.each([
  ['a very tall photo is cropped', { width: 900, height: 1800 }, 125],
  ['a wide photo becomes a square', { width: 1600, height: 900 }, 100],
  ['a photo within the limits keeps its shape', { width: 900, height: 1000 }, 100 / 0.9],
])('%s', (_name, photo, expected) => {
  expect(croppedHeight(photo, 100, { narrowest: 0.8, widest: 1 })).toBeCloseTo(expected);
});
