import { supabase } from '@/shared/lib/supabase';
import { addMonths } from '@/shared/utils/date';

import type { NewTodoInput, Todo, TodoChanges, TodoDraft } from './types';

function toColumns(draft: TodoDraft) {
  return {
    content: draft.content.trim(),
    owner_id: draft.ownerId,
    due_on: draft.dueOn,
  };
}

export async function listPendingTodos(coupleId: string): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('couple_id', coupleId)
    .eq('done', false)
    .order('due_on', { nullsFirst: false })
    .order('created_at');
  if (error) throw error;
  return data;
}

export async function listDoneTodos(coupleId: string, month: Date): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('couple_id', coupleId)
    .eq('done', true)
    .gte('done_at', month.toISOString())
    .lt('done_at', addMonths(month, 1).toISOString())
    .order('done_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getFirstDoneAt(coupleId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('todos')
    .select('done_at')
    .eq('couple_id', coupleId)
    .eq('done', true)
    .order('done_at')
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.done_at ?? null;
}

export async function getTodo(id: string): Promise<Todo | null> {
  const { data, error } = await supabase.from('todos').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function createTodo({ coupleId, ...draft }: NewTodoInput): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .insert({ couple_id: coupleId, ...toColumns(draft) })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTodo({ id, ...draft }: TodoChanges): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .update(toColumns(draft))
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function setTodoDone({ id, done }: { id: string; done: boolean }): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .update({ done })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTodo(id: string) {
  const { error } = await supabase.from('todos').delete().eq('id', id);
  if (error) throw error;
}

export function subscribeToTodos(coupleId: string, onChange: () => void) {
  const filter = `couple_id=eq.${coupleId}`;
  const channel = supabase
    .channel(`todos:${coupleId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'todos', filter }, onChange)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'todos', filter }, onChange)
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'todos' }, onChange)
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') onChange();
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
