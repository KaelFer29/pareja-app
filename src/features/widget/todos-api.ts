import { supabase } from '@/shared/lib/supabase';
import { setTodoDone } from '@/shared/lib/todo-completion';
import { unwrap } from '@/shared/lib/unwrap';
import { buildCouplePeople, ownerSwatch } from '@/shared/utils/couple-people';
import { startOfMonth, startOfToday } from '@/shared/utils/date';
import { describeDue, DUE_TONES } from '@/shared/utils/due-label';
import { getPetStats } from '@/shared/utils/pet';

import { getWidgetPetRow } from './pet-api';
import { whenSignedIn } from './session-api';
import type { WidgetTodos } from './types';

const TODOS_LIMIT = 30;

async function getPeople(userId: string) {
  const members = await unwrap(
    supabase
      .from('couple_members')
      .select('user_id, joined_at, profile:profiles(display_name, color)'),
  );
  const partnerId = members.find((member) => member.user_id !== userId)?.user_id;
  return buildCouplePeople(members, partnerId);
}

async function getPending() {
  const { data, count, error } = await supabase
    .from('todos')
    .select('id, content, owner_id, due_on', { count: 'exact' })
    .eq('done', false)
    .order('due_on', { nullsFirst: false })
    .order('created_at')
    .limit(TODOS_LIMIT);
  if (error) throw error;
  return { todos: data, total: count ?? data.length };
}

async function countDoneSince(moment: Date) {
  const { count, error } = await supabase
    .from('todos')
    .select('id', { count: 'exact', head: true })
    .eq('done', true)
    .gte('done_at', moment.toISOString());
  if (error) throw error;
  return count ?? 0;
}

function describeDueChip(dueOn: string | null, today: Date) {
  if (!dueOn) return null;
  const { label, status } = describeDue(dueOn, today);
  return { label, tone: DUE_TONES[status] };
}

export function getTodosForWidget() {
  return whenSignedIn(async (userId): Promise<WidgetTodos> => {
    const today = startOfToday();
    const [people, pending, pet, doneThisMonth] = await Promise.all([
      getPeople(userId),
      getPending(),
      getWidgetPetRow(),
      countDoneSince(startOfMonth(today)),
    ]);

    return {
      stage: pet ? getPetStats(pet).stage : 'baby',
      total: pending.total,
      doneThisMonth,
      todos: pending.todos.map((todo) => ({
        id: todo.id,
        content: todo.content.replace(/\s+/g, ' ').trim(),
        swatch: ownerSwatch(people, todo.owner_id),
        due: describeDueChip(todo.due_on, today),
      })),
    };
  });
}

export function completeTodoFromWidget(id: string) {
  return whenSignedIn(() => setTodoDone({ id, done: true }));
}
