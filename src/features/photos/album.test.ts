import { buildAlbum, visiblePhotos } from './album';
import type { Photo } from './types';

const SQUARE = { width: 100, height: 100, images: [{}] };
const WIDE = { width: 1600, height: 1200, images: [{}] };

function photo(id: string, created_at: string, uploaded_by = 'ana', shape: object = SQUARE) {
  return { id, created_at, uploaded_by, ...shape } as Photo;
}

function layout(photos: Photo[]) {
  return buildAlbum(photos).map((item) => {
    if (item.kind === 'month') return item.label;
    if (item.kind === 'featured') return `[${item.photo.id}]`;
    return item.photos.map(({ id }) => id).join('+');
  });
}

function decemberPhotos(shapes: Record<string, object>) {
  return Object.entries(shapes).map(([id, shape]) =>
    photo(id, '2026-12-20T12:00:00Z', 'ana', shape),
  );
}

test('groups by month and starts a new row with each one', () => {
  const photos = [
    photo('a', '2026-12-20T12:00:00Z'),
    photo('b', '2026-12-19T12:00:00Z'),
    photo('c', '2026-12-18T12:00:00Z'),
    photo('d', '2026-11-18T12:00:00Z'),
  ];
  expect(layout(photos)).toEqual(['Diciembre de 2026', 'a+b', 'c', 'Noviembre de 2026', 'd']);
  expect(buildAlbum([])).toEqual([]);
});

test('a wide photo gets its own row, with two rows of pairs before the next one', () => {
  const photos = decemberPhotos({
    a: WIDE,
    b: WIDE,
    c: SQUARE,
    d: SQUARE,
    e: SQUARE,
    f: WIDE,
    g: WIDE,
  });
  expect(layout(photos)).toEqual(['Diciembre de 2026', '[a]', 'b+c', 'd+e', '[f]', 'g']);
});

test('a wide photo never leaves another one alone nor changes the order', () => {
  const photos = decemberPhotos({ a: SQUARE, b: WIDE, c: SQUARE });
  expect(layout(photos)).toEqual(['Diciembre de 2026', 'a+b', 'c']);
});

test('a collage is not featured even when its cover is wide', () => {
  const photos = decemberPhotos({ a: { ...WIDE, images: [{}, {}] } });
  expect(layout(photos)).toEqual(['Diciembre de 2026', 'a']);
});

test('the same month of another year is another group', () => {
  const photos = [photo('a', '2026-12-20T12:00:00Z'), photo('b', '2025-12-20T12:00:00Z')];
  const months = buildAlbum(photos).filter((item) => item.kind === 'month');
  expect(months.map((item) => item.key)).toEqual(['2026-11', '2025-11']);
});

test('filters across pages by who uploaded each photo', () => {
  const pages = [
    { photos: [photo('mine', '1'), photo('theirs', '2', 'beto')], nextCursor: '2' },
    { photos: [photo('old', '3')], nextCursor: null },
  ];
  const ids = (filter: 'all' | 'mine' | 'partner') =>
    visiblePhotos(pages, filter, 'ana').map(({ id }) => id);
  expect(ids('all')).toEqual(['mine', 'theirs', 'old']);
  expect(ids('mine')).toEqual(['mine', 'old']);
  expect(ids('partner')).toEqual(['theirs']);
});
