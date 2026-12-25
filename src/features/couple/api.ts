import { subscribeToChanges } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';

import type { Couple, StartedOnInput } from './types';

export async function getMyCouple(): Promise<Couple | null> {
  const { data, error } = await supabase
    .from('couples')
    .select(
      'id, started_on, invite_code, created_at, members:couple_members(user_id, joined_at, profile:profiles(id, display_name, avatar_path, mood_emoji, mood_text, color))',
    )
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function createCouple() {
  const { data, error } = await supabase.rpc('create_couple');
  if (error) throw error;
  return data;
}

export async function joinCouple(code: string) {
  const { data, error } = await supabase.rpc('join_couple', { code });
  if (error) throw error;
  return data;
}

export async function updateStartedOn({ coupleId, startedOn }: StartedOnInput) {
  const { error } = await supabase
    .from('couples')
    .update({ started_on: startedOn })
    .eq('id', coupleId);
  if (error) throw error;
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
