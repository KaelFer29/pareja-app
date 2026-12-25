import type { LocalImage } from '@/shared/lib/image';

let pendingPhotos: LocalImage[] = [];

export function setPendingPhotos(images: LocalImage[]) {
  pendingPhotos = images;
}

export function getPendingPhotos() {
  return pendingPhotos;
}
