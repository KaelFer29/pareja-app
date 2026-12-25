import { supabase } from './supabase';
import { unwrap } from './unwrap';

export function setTodoDone({ id, done }: { id: string; done: boolean }) {
  return unwrap(supabase.from('todos').update({ done }).eq('id', id).select().single());
}
