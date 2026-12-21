import type { Tables } from './database.types';
import { supabase } from './supabase';

export async function setTodoDone({
  id,
  done,
}: {
  id: string;
  done: boolean;
}): Promise<Tables<'todos'>> {
  const { data, error } = await supabase
    .from('todos')
    .update({ done })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}
