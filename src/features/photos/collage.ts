import type { Photo } from './types';

export const MAX_COLLAGE_PHOTOS = 9;

const MAX_PHOTOS_IN_PAIRS = 4;

export function isCollage({ images }: Pick<Photo, 'images'>) {
  return images.length > 1;
}

export function collageRows<Item>(items: Item[]): Item[][] {
  const perRow = items.length <= MAX_PHOTOS_IN_PAIRS ? 2 : 3;
  const rowCount = Math.ceil(items.length / perRow);
  const shortRowSize = Math.floor(items.length / rowCount);
  const shortRowCount = rowCount - (items.length % rowCount);
  const itemsInShortRows = shortRowCount * shortRowSize;

  return Array.from({ length: rowCount }, (_, row) => {
    const isShort = row < shortRowCount;
    const size = isShort ? shortRowSize : shortRowSize + 1;
    const start = isShort ? row * size : itemsInShortRows + (row - shortRowCount) * size;
    return items.slice(start, start + size);
  });
}
