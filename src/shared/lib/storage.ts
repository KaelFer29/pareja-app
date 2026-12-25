import { File } from 'expo-file-system';
import { Image } from 'expo-image';

import { supabase } from './supabase';
import { unwrap } from './unwrap';

export type Bucket = 'photos' | 'avatars';

const SIGNED_URL_SECONDS = 60 * 60;

async function uploadImage(bucket: Bucket, path: string, localUri: string) {
  const body = await new File(localUri).arrayBuffer();
  await unwrap(supabase.storage.from(bucket).upload(path, body, { contentType: 'image/jpeg' }));
  await Image.writeToCacheAsync(localUri, path).catch(() => undefined);
}

type UploadFile = { path: string; uri: string };

export async function uploadAndSave(
  bucket: Bucket,
  files: UploadFile[],
  saveRow: () => Promise<unknown>,
) {
  const uploaded: string[] = [];
  try {
    for (const { path, uri } of files) {
      await uploadImage(bucket, path, uri);
      uploaded.push(path);
    }
    await saveRow();
  } catch (error) {
    await removeFiles(bucket, uploaded).catch(() => undefined);
    throw error;
  }
}

export async function removeFiles(bucket: Bucket, paths: string[]) {
  if (paths.length === 0) return;
  await unwrap(supabase.storage.from(bucket).remove(paths));
}

export async function createSignedUrls(
  bucket: Bucket,
  paths: string[],
): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const signed = await unwrap(
    supabase.storage.from(bucket).createSignedUrls(paths, SIGNED_URL_SECONDS),
  );

  const urls: Record<string, string> = {};
  for (const item of signed) {
    if (item.path && item.signedUrl) urls[item.path] = item.signedUrl;
  }
  return urls;
}

export async function createSignedUrl(bucket: Bucket, path: string) {
  const urls = await createSignedUrls(bucket, [path]);
  return urls[path] ?? null;
}

export const SIGNED_URL_STALE_MS = (SIGNED_URL_SECONDS - 10 * 60) * 1000;
