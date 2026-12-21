import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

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

export const todoKeys = {
  all: ['todos'] as const,
  pending: (coupleId: string) => [...todoKeys.all, 'pending', coupleId] as const,
  done: (coupleId: string, month: string) => [...todoKeys.all, 'done', coupleId, month] as const,
  firstDone: (coupleId: string) => [...todoKeys.all, 'first-done', coupleId] as const,
  detail: (id: string) => [...todoKeys.all, 'detail', id] as const,
};

export function usePendingTodos(coupleId: string | undefined) {
  return useQuery({
    queryKey: todoKeys.pending(coupleId ?? ''),
    queryFn: () => listPendingTodos(coupleId as string),
    enabled: !!coupleId,
  });
}

export function useDoneTodos(coupleId: string | undefined, month: Date) {
  return useQuery({
    queryKey: todoKeys.done(coupleId ?? '', toDay(month)),
    queryFn: () => listDoneTodos(coupleId as string, month),
    enabled: !!coupleId,
  });
}

export function useFirstDoneAt(coupleId: string | undefined) {
  return useQuery({
    queryKey: todoKeys.firstDone(coupleId ?? ''),
    queryFn: () => getFirstDoneAt(coupleId as string),
    enabled: !!coupleId,
  });
}

export function useTodo(id: string) {
  return useQuery({
    queryKey: todoKeys.detail(id),
    queryFn: () => getTodo(id),
  });
}

export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTodo,
    onSuccess: (todo) => {
      queryClient.setQueryData(todoKeys.detail(todo.id), todo);
      queryClient.invalidateQueries({ queryKey: todoKeys.pending(todo.couple_id) });
    },
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTodo,
    onSuccess: (todo) => {
      queryClient.setQueryData(todoKeys.detail(todo.id), todo);
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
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

export function useDeleteTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTodo,
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: todoKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: todoKeys.all });
    },
  });
}
