import { randomUUID } from 'expo-crypto';

import type { TablesUpdate } from '@/shared/lib/database.types';
import { compressImage } from '@/shared/lib/image';
import { removeFiles, uploadAndSave } from '@/shared/lib/storage';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type {
  UpdateAvatarInput,
  UpdateColorInput,
  UpdateMoodInput,
  UpdateNotificationPrefsInput,
  UpdateProfileInput,
} from './types';

const AVATAR_MAX_SIDE = 512;

export function getProfile(userId: string) {
  return unwrap(supabase.from('profiles').select('*').eq('id', userId).single());
}

function saveColumns(userId: string, columns: TablesUpdate<'profiles'>) {
  return unwrap(supabase.from('profiles').update(columns).eq('id', userId));
}

export function updateProfile({ userId, displayName }: UpdateProfileInput) {
  return saveColumns(userId, { display_name: displayName });
}

export function updateMood({ userId, emoji, text }: UpdateMoodInput) {
  return saveColumns(userId, { mood_emoji: emoji, mood_text: text?.trim() || null });
}

export function updateNotificationPrefs({ userId, prefs }: UpdateNotificationPrefsInput) {
  return saveColumns(userId, { notification_prefs: prefs });
}

export function updateColor({ userId, color }: UpdateColorInput) {
  return saveColumns(userId, { color });
}

export async function updateAvatar({ userId, image, previousPath }: UpdateAvatarInput) {
  const compressed = await compressImage(image, AVATAR_MAX_SIDE);
  const path = `${userId}/${randomUUID().toLowerCase()}.jpg`;

  await uploadAndSave('avatars', [{ path, uri: compressed.uri }], () =>
    saveColumns(userId, { avatar_path: path }),
  );

  if (previousPath) {
    await removeFiles('avatars', [previousPath]).catch(() => undefined);
  }
}
