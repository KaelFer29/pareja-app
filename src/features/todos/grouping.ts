import type { CouplePeople } from '@/shared/utils/couple-people';

import type { Todo, TodoGroup } from './types';

const SHARED_TITLE = 'De los dos';

function groupKey(people: CouplePeople, ownerId: string | null) {
  if (ownerId && (ownerId === people.me?.id || ownerId === people.partner?.id)) return ownerId;
  return 'shared';
}

export function groupTodosByOwner(todos: Todo[], people: CouplePeople): TodoGroup[] {
  const groups: TodoGroup[] = [
    { key: 'shared', title: SHARED_TITLE, swatch: people.shared, todos: [] },
    ...[people.me, people.partner].flatMap((person) =>
      person ? [{ key: person.id, title: person.name, swatch: person.swatch, todos: [] }] : [],
    ),
  ];

  for (const todo of todos) {
    const key = groupKey(people, todo.owner_id);
    groups.find((group) => group.key === key)?.todos.push(todo);
  }

  return groups.filter((group) => group.todos.length > 0);
}
