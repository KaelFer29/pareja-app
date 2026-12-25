import type { ItemName } from '@/shared/utils/item-name';

import { isCollage } from './collage';
import type { Photo } from './types';

type PhotoWording = {
  item: ItemName;
  shared: string;
  download: string;
};

const PHOTO: PhotoWording = {
  item: { article: 'la', noun: 'foto' },
  shared: 'Compartida',
  download: 'Descargar foto',
};

const COLLAGE: PhotoWording = {
  item: { article: 'el', noun: 'collage' },
  shared: 'Compartido',
  download: 'Descargar fotos',
};

export function photoWording(photo: Photo) {
  return isCollage(photo) ? COLLAGE : PHOTO;
}

export function albumLabel({ caption, images }: Photo) {
  if (caption) return caption;
  return images.length > 1 ? `Collage de ${images.length} fotos` : 'Foto';
}

export function captionPlaceholder(photoCount: number) {
  const subject = photoCount > 1 ? 'estas fotos' : 'esta foto';
  return `Cuéntale algo sobre ${subject} (opcional)`;
}
