import type { PhotoImage } from './types';

export function photoSource({ url, storage_path }: PhotoImage) {
  return url ? { uri: url, cacheKey: storage_path } : null;
}
