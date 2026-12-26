import { formatMonthYear, toChileDate } from '@/shared/utils/date';

import { isCollage } from './collage';
import { isWide } from './photo-size';
import type { Photo, PhotoPage } from './types';

export const PHOTOS_PER_ROW = 2;

const ROWS_BETWEEN_FEATURED = 2;

export type PhotoFilter = 'all' | 'mine' | 'partner';

export type AlbumItem =
  | { kind: 'month'; key: string; label: string }
  | { kind: 'featured'; key: string; photo: Photo }
  | { kind: 'row'; key: string; photos: Photo[] };

function monthKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}`;
}

function groupByMonth(photos: Photo[]) {
  const months = new Map<string, { label: string; photos: Photo[] }>();
  for (const photo of photos) {
    const date = toChileDate(photo.created_at);
    const key = monthKey(date);
    const month = months.get(key) ?? { label: formatMonthYear(date), photos: [] };
    month.photos.push(photo);
    months.set(key, month);
  }
  return [...months];
}

function canBeFeatured(photo: Photo) {
  return !isCollage(photo) && isWide(photo);
}

function layOutMonth(photos: Photo[]) {
  const items: AlbumItem[] = [];
  let row: Photo[] = [];
  let rowsSinceFeatured = ROWS_BETWEEN_FEATURED;

  const flushRow = () => {
    if (row.length === 0) return;
    items.push({ kind: 'row', key: row[0].id, photos: row });
    row = [];
    rowsSinceFeatured++;
  };

  for (const photo of photos) {
    const isTurn = row.length === 0 && rowsSinceFeatured >= ROWS_BETWEEN_FEATURED;
    if (isTurn && canBeFeatured(photo)) {
      items.push({ kind: 'featured', key: photo.id, photo });
      rowsSinceFeatured = 0;
      continue;
    }
    row.push(photo);
    if (row.length === PHOTOS_PER_ROW) flushRow();
  }
  flushRow();
  return items;
}

export function buildAlbum(photos: Photo[]) {
  return groupByMonth(photos).flatMap<AlbumItem>(([key, month]) => [
    { kind: 'month', key, label: month.label },
    ...layOutMonth(month.photos),
  ]);
}

export function visiblePhotos(pages: PhotoPage[], filter: PhotoFilter, userId: string) {
  const photos = pages.flatMap((page) => page.photos);
  if (filter === 'mine') return photos.filter((photo) => photo.uploaded_by === userId);
  if (filter === 'partner') return photos.filter((photo) => photo.uploaded_by !== userId);
  return photos;
}
