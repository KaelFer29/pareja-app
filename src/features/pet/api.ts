import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';
import { toDay } from '@/shared/utils/date';

import type { PetAction } from './types';

export function getPet(coupleId: string) {
  return unwrap(supabase.from('pets').select('*').eq('couple_id', coupleId).maybeSingle());
}

export function adoptPet(name: string) {
  return unwrap(supabase.rpc('adopt_pet', { pet_name: name.trim() }));
}

export function careForPet(action: PetAction) {
  return unwrap(supabase.rpc('care_for_pet', { action, local_day: toDay(new Date()) }));
}

export function renamePet({ coupleId, name }: { coupleId: string; name: string }) {
  const columns = { name: name.trim() };
  return unwrap(supabase.from('pets').update(columns).eq('couple_id', coupleId).select().single());
}

export function getPendingOuting(coupleId: string) {
  return unwrap(
    supabase
      .from('pet_outings')
      .select('*, idea:outing_ideas(*)')
      .eq('couple_id', coupleId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  );
}

export function scheduleOuting({ outingId, day }: { outingId: string; day: string }) {
  return unwrap(supabase.rpc('schedule_outing', { outing_id: outingId, outing_day: day }));
}

export function dismissOuting(outingId: string) {
  return unwrap(supabase.rpc('dismiss_outing', { outing_id: outingId }));
}

export function subscribeToPet(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('pets', coupleId, ['pets', 'pet_outings'], onChange);
}
