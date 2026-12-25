import { collageRows, MAX_COLLAGE_PHOTOS } from './collage';

test.each([
  [2, [2]],
  [3, [1, 2]],
  [4, [2, 2]],
  [5, [2, 3]],
  [6, [3, 3]],
  [7, [2, 2, 3]],
  [8, [2, 3, 3]],
  [MAX_COLLAGE_PHOTOS, [3, 3, 3]],
])('%i photos keep their order in rows of %j', (count, sizes) => {
  const photos = Array.from({ length: count }, (_, index) => index);
  const rows = collageRows(photos);
  expect(rows.map((row) => row.length)).toEqual(sizes);
  expect(rows.flat()).toEqual(photos);
});

test('without photos there are no rows', () => {
  expect(collageRows([])).toEqual([]);
});
