import { formatMonthYear, toChileDate } from '@/shared/utils/date';

import type { Photo, PhotoPage } from './types';

export const PHOTOS_PER_ROW = 2;

export type PhotoFilter = 'all' | 'mine' | 'partner';

export type AlbumItem =
  { kind: 'month'; key: string; label: string } | { kind: 'row'; key: string; photos: Photo[] };

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

export function buildAlbum(photos: Photo[]) {
  const items: AlbumItem[] = [];
  let currentMonth = '';
  let row: Photo[] = [];

  const flushRow = () => {
    if (row.length === 0) return;
    items.push({ kind: 'row', key: row[0].id, photos: row });
    row = [];
  };

  for (const photo of photos) {
    const date = toChileDate(photo.created_at);
    const key = monthKey(date);
    if (key !== currentMonth) {
      flushRow();
      currentMonth = key;
      items.push({ kind: 'month', key, label: formatMonthYear(date) });
    }
    row.push(photo);
    if (row.length === PHOTOS_PER_ROW) flushRow();
  }
  flushRow();
  return items;
}

export function visiblePhotos(pages: PhotoPage[], filter: PhotoFilter, userId: string) {
  const photos = pages.flatMap((page) => page.photos);
  if (filter === 'mine') return photos.filter((photo) => photo.uploaded_by === userId);
  if (filter === 'partner') return photos.filter((photo) => photo.uploaded_by !== userId);
  return photos;
}
