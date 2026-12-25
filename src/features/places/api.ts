import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { NewPlaceInput, PlaceChanges, PlaceDraft } from './types';

function toColumns(draft: PlaceDraft) {
  return {
    name: draft.name.trim(),
    note: draft.note.trim(),
    latitude: draft.latitude,
    longitude: draft.longitude,
    visited_on: draft.visitedOn,
  };
}

export function listPlaces(coupleId: string) {
  return unwrap(
    supabase
      .from('places')
      .select('*')
      .eq('couple_id', coupleId)
      .order('visited_on', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false }),
  );
}

export function getPlace(id: string) {
  return unwrap(supabase.from('places').select('*').eq('id', id).maybeSingle());
}

export function createPlace({ coupleId, ...draft }: NewPlaceInput) {
  const columns = { couple_id: coupleId, ...toColumns(draft) };
  return unwrap(supabase.from('places').insert(columns).select().single());
}

export function updatePlace({ id, ...draft }: PlaceChanges) {
  return unwrap(supabase.from('places').update(toColumns(draft)).eq('id', id).select().single());
}

export function deletePlace(id: string) {
  return unwrap(supabase.from('places').delete().eq('id', id));
}

export function subscribeToPlaces(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('places', coupleId, ['places'], onChange);
}
