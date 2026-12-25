import { ownerPerson, UNKNOWN_PERSON, type CouplePeople } from '@/shared/utils/couple-people';
import { formatChileWeekdayDay } from '@/shared/utils/date';

import type { Todo } from './types';

export function completionLabel(todo: Todo, people: CouplePeople) {
  const name = ownerPerson(people, todo.done_by)?.name ?? UNKNOWN_PERSON;
  if (!todo.done_at) return name;
  return `${name} · ${formatChileWeekdayDay(todo.done_at)}`;
}
