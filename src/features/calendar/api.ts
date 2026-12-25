import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { EventChanges, EventDraft, NewEventInput } from './types';

function toColumns(draft: EventDraft) {
  return {
    title: draft.title.trim(),
    details: draft.details.trim(),
    starts_on: draft.startsOn,
    ends_on: draft.endsOn && draft.endsOn !== draft.startsOn ? draft.endsOn : null,
    start_time: draft.startTime,
    end_time: draft.startTime ? draft.endTime : null,
    owner_id: draft.ownerId,
  };
}

export function listEvents(coupleId: string) {
  return unwrap(
    supabase
      .from('events')
      .select('*')
      .eq('couple_id', coupleId)
      .order('starts_on')
      .order('start_time', { nullsFirst: true }),
  );
}

export function getEvent(id: string) {
  return unwrap(supabase.from('events').select('*').eq('id', id).maybeSingle());
}

export function createEvent({ coupleId, ...draft }: NewEventInput) {
  const columns = { couple_id: coupleId, ...toColumns(draft) };
  return unwrap(supabase.from('events').insert(columns).select().single());
}

export function updateEvent({ id, ...draft }: EventChanges) {
  return unwrap(supabase.from('events').update(toColumns(draft)).eq('id', id).select().single());
}

export function deleteEvent(id: string) {
  return unwrap(supabase.from('events').delete().eq('id', id));
}

export function subscribeToEvents(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('events', coupleId, ['events'], onChange);
}
