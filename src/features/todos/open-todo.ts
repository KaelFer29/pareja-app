import { router } from 'expo-router';

import type { Todo } from './types';

export function openTodo(todo: Todo) {
  router.push({ pathname: '/todos/[id]', params: { id: todo.id } });
}
