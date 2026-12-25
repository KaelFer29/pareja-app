import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  createItemKeys,
  useCoupleQuery,
  useItem,
  useRemoveItem,
  useSaveItem,
} from '@/shared/hooks/use-couple-items';
import { setTodoDone } from '@/shared/lib/todo-completion';
import { toDay } from '@/shared/utils/date';

import {
  createTodo,
  deleteTodo,
  getFirstDoneAt,
  getTodo,
  listDoneTodos,
  listPendingTodos,
  updateTodo,
} from './api';
import type { Todo } from './types';

const itemKeys = createItemKeys('todos');

export const todoKeys = {
  all: itemKeys.all,
  detail: itemKeys.detail,
  pending: (coupleId: string) => [...itemKeys.all, 'pending', coupleId] as const,
  done: (coupleId: string, month: string) => [...itemKeys.all, 'done', coupleId, month] as const,
  firstDone: (coupleId: string) => [...itemKeys.all, 'first-done', coupleId] as const,
};

const pendingOf = (todo: Todo) => todoKeys.pending(todo.couple_id);
const everything = () => todoKeys.all;

export function usePendingTodos(coupleId: string | undefined) {
  return useCoupleQuery(coupleId, todoKeys.pending, listPendingTodos);
}

export function useDoneTodos(coupleId: string | undefined, month: Date) {
  return useCoupleQuery(
    coupleId,
    (id) => todoKeys.done(id, toDay(month)),
    (id) => listDoneTodos(id, month),
  );
}

export function useFirstDoneAt(coupleId: string | undefined) {
  return useCoupleQuery(coupleId, todoKeys.firstDone, getFirstDoneAt);
}

export function useTodo(id: string) {
  return useItem(id, todoKeys, getTodo);
}

export function useCreateTodo() {
  return useSaveItem(createTodo, todoKeys, pendingOf);
}

export function useUpdateTodo() {
  return useSaveItem(updateTodo, todoKeys, everything);
}

export function useDeleteTodo() {
  return useRemoveItem(deleteTodo, todoKeys);
}

export function useToggleTodo(coupleId: string) {
  const queryClient = useQueryClient();
  const pendingKey = todoKeys.pending(coupleId);

  return useMutation({
    mutationFn: setTodoDone,
    onMutate: async ({ id, done }) => {
      if (!done) return { previous: undefined };
      await queryClient.cancelQueries({ queryKey: pendingKey });
      const previous = queryClient.getQueryData<Todo[]>(pendingKey);
      queryClient.setQueryData<Todo[]>(pendingKey, (todos) =>
        todos?.filter((todo) => todo.id !== id),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(pendingKey, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
}
