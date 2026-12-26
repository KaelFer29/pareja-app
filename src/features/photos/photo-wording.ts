import { formatChileDateTime } from '@/shared/utils/date';
import { withEditedMark } from '@/shared/utils/edited-mark';
import type { ItemName } from '@/shared/utils/item-name';

import { isCollage } from './collage';
import type { Photo } from './types';

type PhotoWording = {
  item: ItemName;
  pronoun: string;
  download: string;
};

const PHOTO: PhotoWording = {
  item: { article: 'la', noun: 'foto' },
  pronoun: 'La',
  download: 'Descargar foto',
};

const COLLAGE: PhotoWording = {
  item: { article: 'el', noun: 'collage' },
  pronoun: 'Lo',
  download: 'Descargar fotos',
};

export function photoWording(photo: Photo) {
  return isCollage(photo) ? COLLAGE : PHOTO;
}

export function pastedBy(photo: Photo, author: { name: string; isMe: boolean }) {
  const action = author.isMe ? 'pegaste tú' : `pegó ${author.name}`;
  const line = `${photoWording(photo).pronoun} ${action} el ${formatChileDateTime(photo.created_at)}`;
  return withEditedMark(line, photo);
}

export function albumLabel({ caption, images }: Photo) {
  if (caption) return caption;
  return images.length > 1 ? `Collage de ${images.length} fotos` : 'Foto';
}

export function captionPlaceholder(photoCount: number) {
  const subject = photoCount > 1 ? 'estas fotos' : 'esta foto';
  return `Cuéntale algo sobre ${subject} (opcional)`;
}
