import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';

async function downloadPhoto(url: string, index: number) {
  const destination = new File(Paths.cache, `pareja-download-${Date.now()}-${index}.jpg`);
  return File.downloadFileAsync(url, destination, { idempotent: true });
}

function deleteCopy(copy: File) {
  try {
    copy.delete();
  } catch {}
}

export async function savePhotosToGallery(urls: string[]) {
  const permission = await requestPermissionsAsync(true);
  if (!permission.granted) {
    throw new Error('permission_denied');
  }

  const copies: File[] = [];
  try {
    for (const [index, url] of urls.entries()) copies.push(await downloadPhoto(url, index));
    for (const copy of copies) await Asset.create(copy.uri);
  } finally {
    copies.forEach(deleteCopy);
  }
}
