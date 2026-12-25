import { buildAlbum, visiblePhotos } from './album';
import type { Photo } from './types';

function photo(id: string, created_at: string, uploaded_by = 'ana') {
  return { id, created_at, uploaded_by } as Photo;
}

test('groups by month and starts a new row with each one', () => {
  const photos = [
    photo('a', '2026-12-20T12:00:00Z'),
    photo('b', '2026-12-19T12:00:00Z'),
    photo('c', '2026-12-18T12:00:00Z'),
    photo('d', '2026-11-18T12:00:00Z'),
  ];
  const summary = buildAlbum(photos).map((item) =>
    item.kind === 'month' ? item.label : item.photos.map(({ id }) => id).join('+'),
  );
  expect(summary).toEqual(['Diciembre de 2026', 'a+b', 'c', 'Noviembre de 2026', 'd']);
  expect(buildAlbum([])).toEqual([]);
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
