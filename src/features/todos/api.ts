import { subscribeToCoupleTables } from '@/shared/lib/realtime';
import { supabase } from '@/shared/lib/supabase';
import { unwrap } from '@/shared/lib/unwrap';
import { addMonths } from '@/shared/utils/date';

import type { NewTodoInput, TodoChanges, TodoDraft } from './types';

function toColumns(draft: TodoDraft) {
  return {
    content: draft.content.trim(),
    owner_id: draft.ownerId,
    due_on: draft.dueOn,
  };
}

export function listPendingTodos(coupleId: string) {
  return unwrap(
    supabase
      .from('todos')
      .select('*')
      .eq('couple_id', coupleId)
      .eq('done', false)
      .order('due_on', { nullsFirst: false })
      .order('created_at'),
  );
}

export function listDoneTodos(coupleId: string, month: Date) {
  return unwrap(
    supabase
      .from('todos')
      .select('*')
      .eq('couple_id', coupleId)
      .eq('done', true)
      .gte('done_at', month.toISOString())
      .lt('done_at', addMonths(month, 1).toISOString())
      .order('done_at', { ascending: false }),
  );
}

export async function getFirstDoneAt(coupleId: string) {
  const first = await unwrap(
    supabase
      .from('todos')
      .select('done_at')
      .eq('couple_id', coupleId)
      .eq('done', true)
      .order('done_at')
      .limit(1)
      .maybeSingle(),
  );
  return first?.done_at ?? null;
}

export function getTodo(id: string) {
  return unwrap(supabase.from('todos').select('*').eq('id', id).maybeSingle());
}

export function createTodo({ coupleId, ...draft }: NewTodoInput) {
  const columns = { couple_id: coupleId, ...toColumns(draft) };
  return unwrap(supabase.from('todos').insert(columns).select().single());
}

export function updateTodo({ id, ...draft }: TodoChanges) {
  return unwrap(supabase.from('todos').update(toColumns(draft)).eq('id', id).select().single());
}

export function deleteTodo(id: string) {
  return unwrap(supabase.from('todos').delete().eq('id', id));
}

export function subscribeToTodos(coupleId: string, onChange: () => void) {
  return subscribeToCoupleTables('todos', coupleId, ['todos'], onChange);
}
