import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { TodoBoard } from '@/features/todos/components/todo-board';
import { usePendingTodos } from '@/features/todos/hooks';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { QueryState } from '@/shared/ui/query-state';
import { Screen } from '@/shared/ui/screen';

export default function TodosScreen() {
  useDismissNotificationsForPath('/todos');
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);
  const todos = usePendingTodos(couple?.id);

  return (
    <Screen title="Pendientes" subtitle="Lo que tienen por hacer">
      <QueryState query={todos} errorTitle="No se pudieron cargar los pendientes">
        {(pending) =>
          couple && (
            <TodoBoard
              coupleId={couple.id}
              todos={pending}
              people={people}
              refreshing={todos.isRefetching}
              onRefresh={() => todos.refetch()}
            />
          )
        }
      </QueryState>
    </Screen>
  );
}
