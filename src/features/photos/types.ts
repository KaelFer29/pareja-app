import type { Tables } from '@/shared/lib/database.types';
import type { LocalImage } from '@/shared/lib/image';

type CollagePhoto = Pick<Tables<'collage_photos'>, 'id' | 'storage_path' | 'position'>;

export type PhotoRow = Tables<'photos'> & {
  collage: CollagePhoto[];
};

export type PhotoImage = {
  id: string;
  storage_path: string;
  url: string | null;
};

export type Photo = Tables<'photos'> & {
  images: PhotoImage[];
};

export type PhotoPage = {
  photos: Photo[];
  nextCursor: string | null;
};

export type SharePhotosInput = {
  coupleId: string;
  images: LocalImage[];
  caption: string;
};

export type PhotoCaptionChange = {
  id: string;
  caption: string;
};
