import { fitPhoto } from './photo-size';

const AVAILABLE = { width: 300, height: 400 };

test.each([
  ['a wide photo uses the whole width', { width: 1600, height: 1200 }, { width: 300, height: 225 }],
  ['a tall photo stops at the height', { width: 900, height: 1800 }, { width: 200, height: 400 }],
  ['a photo of the same shape fills it', { width: 3, height: 4 }, { width: 300, height: 400 }],
  ['a photo without size is a square', { width: 0, height: 0 }, { width: 300, height: 300 }],
])('%s', (_name, photo, expected) => {
  expect(fitPhoto(photo, AVAILABLE)).toEqual(expected);
});
