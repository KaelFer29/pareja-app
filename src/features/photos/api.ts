import { randomUUID } from 'expo-crypto';

import { compressImage, type LocalImage } from '@/shared/lib/image';
import { createSignedUrls, removeFiles, uploadAndSave } from '@/shared/lib/storage';
import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { Photo, PhotoCaptionChange, PhotoPage, PhotoRow, SharePhotosInput } from './types';

const PAGE_SIZE = 30;
const MAX_SIDE = 1600;
const PHOTO_COLUMNS = '*, collage:collage_photos(id, storage_path, position)';

function imagesOf({ id, storage_path, collage }: PhotoRow) {
  const extras = [...collage].sort((a, b) => a.position - b.position);
  return [{ id, storage_path }, ...extras].map((image) => ({
    id: image.id,
    storage_path: image.storage_path,
  }));
}

async function withUrls(rows: PhotoRow[]): Promise<Photo[]> {
  const imagesByRow = rows.map(imagesOf);
  const urls = await createSignedUrls(
    'photos',
    imagesByRow.flat().map((image) => image.storage_path),
  );
  return rows.map(({ collage: _collage, ...row }, index) => ({
    ...row,
    images: imagesByRow[index].map((image) => ({
      ...image,
      url: urls[image.storage_path] ?? null,
    })),
  }));
}

export async function listPhotos(coupleId: string, cursor: string | null): Promise<PhotoPage> {
  let query = supabase
    .from('photos')
    .select(PHOTO_COLUMNS)
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(PAGE_SIZE);

  if (cursor) query = query.lt('created_at', cursor);

  const rows = await unwrap(query);
  const lastPhoto = rows.at(-1);
  return {
    photos: await withUrls(rows),
    nextCursor: rows.length === PAGE_SIZE && lastPhoto ? lastPhoto.created_at : null,
  };
}

export async function getPhoto(id: string): Promise<Photo | null> {
  const row = await unwrap(
    supabase.from('photos').select(PHOTO_COLUMNS).eq('id', id).maybeSingle(),
  );
  if (!row) return null;
  const [photo] = await withUrls([row]);
  return photo;
}

async function prepareFile(coupleId: string, image: LocalImage) {
  const { uri, width, height } = await compressImage(image, MAX_SIDE);
  const id = randomUUID().toLowerCase();
  return { id, path: `${coupleId}/${id}.jpg`, uri, width, height };
}

export async function sharePhotos({ coupleId, images, caption }: SharePhotosInput) {
  const files: Awaited<ReturnType<typeof prepareFile>>[] = [];
  for (const image of images) files.push(await prepareFile(coupleId, image));
  const [cover] = files;

  await uploadAndSave('photos', files, () =>
    unwrap(
      supabase.rpc('share_photos', {
        target_couple_id: coupleId,
        photo_ids: files.map((file) => file.id),
        photo_caption: caption.trim(),
        cover_width: cover.width,
        cover_height: cover.height,
      }),
    ),
  );
}

export async function updatePhotoCaption({ id, caption }: PhotoCaptionChange) {
  const columns = { caption: caption.trim() || null };
  const row = await unwrap(
    supabase.from('photos').update(columns).eq('id', id).select(PHOTO_COLUMNS).single(),
  );
  const [photo] = await withUrls([row]);
  return photo;
}

export async function deletePhoto(photo: Pick<Photo, 'id' | 'images'>) {
  await removeFiles(
    'photos',
    photo.images.map((image) => image.storage_path),
  );
  await unwrap(supabase.from('photos').delete().eq('id', photo.id));
}

export function subscribeToPhotos(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('photos', coupleId, ['photos'], onChange);
}
