import { subscribeToChanges } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { StartedOnInput } from './types';

export function getMyCouple() {
  return unwrap(
    supabase
      .from('couples')
      .select(
        'id, started_on, invite_code, created_at, members:couple_members(user_id, joined_at, profile:profiles(id, display_name, avatar_path, mood_emoji, mood_text, color))',
      )
      .maybeSingle(),
  );
}

export function createCouple() {
  return unwrap(supabase.rpc('create_couple'));
}

export function joinCouple(code: string) {
  return unwrap(supabase.rpc('join_couple', { code }));
}

export function updateStartedOn({ coupleId, startedOn }: StartedOnInput) {
  return unwrap(supabase.from('couples').update({ started_on: startedOn }).eq('id', coupleId));
}

export async function getStorageUsage() {
  const bytes = await unwrap(supabase.rpc('storage_usage'));
  return bytes ?? 0;
}

export function subscribeToCoupleChanges(coupleId: string, onChange: () => void) {
  return subscribeToChanges({
    name: `couple:${coupleId}`,
    changes: [
      { table: 'couples', event: 'UPDATE', filter: `id=eq.${coupleId}` },
      { table: 'couple_members', event: '*', filter: `couple_id=eq.${coupleId}` },
      { table: 'profiles', event: 'UPDATE' },
    ],
    onChange,
    onReady: onChange,
  });
}
