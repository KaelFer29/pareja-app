import { ownerPerson, type CouplePeople } from '@/shared/utils/couple-people';
import { formatChileWeekdayDay } from '@/shared/utils/date';

import type { Todo } from './types';

const UNKNOWN_DOER = 'Alguien';

export function completionLabel(todo: Todo, people: CouplePeople) {
  const name = ownerPerson(people, todo.done_by)?.name ?? UNKNOWN_DOER;
  if (!todo.done_at) return name;
  return `${name} · ${formatChileWeekdayDay(todo.done_at)}`;
}
