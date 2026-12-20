import { useLocalSearchParams } from 'expo-router';
import { ListX } from 'lucide-react-native';

import { useCouple } from '@/features/couple/couple-provider';
import { TodoForm } from '@/features/todos/components/todo-form';
import { useTodo } from '@/features/todos/hooks';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { EmptyState } from '@/shared/ui/empty-state';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { ErrorState, LoadingState } from '@/shared/ui/states';

export default function TodoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const todo = useTodo(id);
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);

  if (todo.isPending) {
    return <LoadingState />;
  }

  if (todo.isError) {
    return <ErrorState title="No se pudo cargar el pendiente" onRetry={() => todo.refetch()} />;
  }

  if (!todo.data) {
    return <EmptyState icon={ListX} title="Este pendiente ya no existe" />;
  }

  return (
    <FormKeyboardAvoiding>
      <TodoForm
        key={todo.data.updated_at}
        coupleId={todo.data.couple_id}
        people={people}
        todo={todo.data}
      />
    </FormKeyboardAvoiding>
  );
}
