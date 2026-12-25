import { buildCouplePeople } from '@/shared/utils/couple-people';

import { completionLabel } from './completion-label';
import { groupTodosByOwner } from './grouping';
import type { Todo } from './types';

const people = buildCouplePeople(
  [
    { user_id: 'ana', joined_at: '1', profile: { display_name: 'Ana', color: null } },
    { user_id: 'beto', joined_at: '2', profile: { display_name: 'Beto', color: null } },
  ],
  'beto',
);

function todo(changes: Partial<Todo>) {
  return { id: 'todo', owner_id: null, done_by: null, done_at: null, ...changes } as Todo;
}

test('groups go shared first, then mine, then my partner', () => {
  const todos = [
    todo({ id: 'theirs', owner_id: 'beto' }),
    todo({ id: 'mine', owner_id: 'ana' }),
    todo({ id: 'stranger', owner_id: 'someone' }),
    todo({ id: 'shared' }),
  ];
  const groups = groupTodosByOwner(todos, people);
  expect(groups.map((group) => [group.title, group.todos.map((item) => item.id)])).toEqual([
    ['De los dos', ['stranger', 'shared']],
    ['Ana', ['mine']],
    ['Beto', ['theirs']],
  ]);
  expect(groupTodosByOwner([todo({ owner_id: 'beto' })], people)).toHaveLength(1);
  expect(groupTodosByOwner([], people)).toEqual([]);
});

test('says who finished a todo and which Chilean day', () => {
  const done = todo({ done_by: 'beto', done_at: '2026-12-25T02:00:00Z' });
  expect(completionLabel(done, people)).toBe('Beto · jueves 24');
  expect(completionLabel(todo({ done_by: 'ana' }), people)).toBe('Ana');
  expect(completionLabel(todo({}), people)).toBe('Alguien');
});
