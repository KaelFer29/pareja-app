import { randomUUID } from 'expo-crypto';

import { compressImage } from '@/shared/lib/image';
import { createSignedUrls, removeFiles, uploadAndSave } from '@/shared/lib/storage';
import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { NewPhotoInput, Photo, PhotoCaptionChange, PhotoPage, PhotoRow } from './types';

const PAGE_SIZE = 30;
const MAX_SIDE = 1600;

async function withUrls(rows: PhotoRow[]): Promise<Photo[]> {
  const urls = await createSignedUrls(
    'photos',
    rows.map((row) => row.storage_path),
  );
  return rows.map((row) => ({ ...row, url: urls[row.storage_path] ?? null }));
}

export async function listPhotos(coupleId: string, cursor: string | null): Promise<PhotoPage> {
  let query = supabase
    .from('photos')
    .select('*')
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
  const row = await unwrap(supabase.from('photos').select('*').eq('id', id).maybeSingle());
  if (!row) return null;
  const [photo] = await withUrls([row]);
  return photo;
}

export async function uploadPhoto({ coupleId, image, caption }: NewPhotoInput) {
  const compressed = await compressImage(image, MAX_SIDE);
  const id = randomUUID().toLowerCase();
  const storagePath = `${coupleId}/${id}.jpg`;

  const columns = {
    id,
    couple_id: coupleId,
    storage_path: storagePath,
    caption: caption.trim() || null,
    width: compressed.width,
    height: compressed.height,
  };
  await uploadAndSave('photos', storagePath, compressed.uri, () =>
    unwrap(supabase.from('photos').insert(columns)),
  );
}

export async function updatePhotoCaption({ id, caption }: PhotoCaptionChange) {
  const columns = { caption: caption.trim() || null };
  const row = await unwrap(
    supabase.from('photos').update(columns).eq('id', id).select('*').single(),
  );
  const [photo] = await withUrls([row]);
  return photo;
}

export async function deletePhoto(photo: Pick<PhotoRow, 'id' | 'storage_path'>) {
  await removeFiles('photos', [photo.storage_path]);
  await unwrap(supabase.from('photos').delete().eq('id', photo.id));
}

export function subscribeToPhotos(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('photos', coupleId, ['photos'], onChange);
}
