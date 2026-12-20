import type { Tables } from '@/shared/lib/database.types';
import type { Swatch } from '@/shared/theme';

export type Todo = Tables<'todos'>;

export type TodoDraft = {
  content: string;
  ownerId: string | null;
  dueOn: string | null;
};

export type NewTodoInput = TodoDraft & {
  coupleId: string;
};

export type TodoChanges = TodoDraft & {
  id: string;
};

export type TodoGroup = {
  key: string;
  title: string;
  swatch: Swatch;
  todos: Todo[];
};
