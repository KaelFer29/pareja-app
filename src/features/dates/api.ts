import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';

import type { ImportantDateChanges, ImportantDateDraft, NewImportantDateInput } from './types';

function toColumns({ title, date, repeatsYearly }: ImportantDateDraft) {
  return { title: title.trim(), date, repeats_yearly: repeatsYearly };
}

export function listImportantDates(coupleId: string) {
  return unwrap(
    supabase.from('important_dates').select('*').eq('couple_id', coupleId).order('date'),
  );
}

export function getImportantDate(id: string) {
  return unwrap(supabase.from('important_dates').select('*').eq('id', id).maybeSingle());
}

export function createImportantDate({ coupleId, ...draft }: NewImportantDateInput) {
  const columns = { couple_id: coupleId, ...toColumns(draft) };
  return unwrap(supabase.from('important_dates').insert(columns).select().single());
}

export function updateImportantDate({ id, ...draft }: ImportantDateChanges) {
  return unwrap(
    supabase.from('important_dates').update(toColumns(draft)).eq('id', id).select().single(),
  );
}

export function deleteImportantDate(id: string) {
  return unwrap(supabase.from('important_dates').delete().eq('id', id));
}

export function subscribeToImportantDates(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('important_dates', coupleId, ['important_dates'], onChange);
}
