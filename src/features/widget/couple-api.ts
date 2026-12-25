import { createSignedUrl } from '@/shared/lib/storage';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';
import { MY_FALLBACK_NAME, PARTNER_FALLBACK_NAME } from '@/shared/utils/couple-people';

import { whenSignedIn } from './session-api';
import type { WidgetCouple, WidgetPhoto } from './types';

type NamedCouple = {
  startedOn: string | null;
  names: Map<string, string>;
};

async function getNamedCouple(): Promise<NamedCouple | null> {
  const couple = await unwrap(
    supabase
      .from('couples')
      .select('started_on, members:couple_members(user_id, profile:profiles(display_name))')
      .maybeSingle(),
  );
  if (!couple) return null;

  const names = new Map<string, string>();
  for (const { user_id, profile } of couple.members) {
    if (profile?.display_name) names.set(user_id, profile.display_name);
  }
  return { startedOn: couple.started_on, names };
}

export function getCoupleForWidget() {
  return whenSignedIn(async (userId): Promise<WidgetCouple | null> => {
    const couple = await getNamedCouple();
    if (!couple) return null;

    const { startedOn, names } = couple;
    const partner = [...names].find(([id]) => id !== userId);
    return {
      startedOn,
      myName: names.get(userId) ?? MY_FALLBACK_NAME,
      partnerName: partner?.[1] ?? PARTNER_FALLBACK_NAME,
    };
  });
}

export function getLatestPhotoForWidget() {
  return whenSignedIn(async (): Promise<WidgetPhoto | null> => {
    const couple = await getNamedCouple();
    if (!couple) return null;

    const photo = await unwrap(
      supabase
        .from('photos')
        .select('id, storage_path, caption, created_at, uploaded_by')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    );
    const url = photo && (await createSignedUrl('photos', photo.storage_path));
    if (!url) return null;

    return {
      id: photo.id,
      url,
      caption: photo.caption,
      authorName: couple.names.get(photo.uploaded_by ?? '') ?? null,
      createdAt: photo.created_at,
    };
  });
}
