import { useCouple } from '@/features/couple/couple-provider';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { TodoBoard } from '@/features/todos/components/todo-board';
import { usePendingTodos } from '@/features/todos/hooks';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { Screen } from '@/shared/ui/screen';
import { ErrorState, LoadingState } from '@/shared/ui/states';

export default function TodosScreen() {
  useDismissNotificationsForPath('/todos');
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);
  const todos = usePendingTodos(couple?.id);

  return (
    <Screen title="Pendientes" subtitle="Lo que tienen por hacer">
      {!couple || todos.isPending ? (
        <LoadingState />
      ) : todos.isError ? (
        <ErrorState title="No se pudieron cargar los pendientes" onRetry={() => todos.refetch()} />
      ) : (
        <TodoBoard
          coupleId={couple.id}
          todos={todos.data}
          people={people}
          refreshing={todos.isRefetching}
          onRefresh={() => todos.refetch()}
        />
      )}
    </Screen>
  );
}
