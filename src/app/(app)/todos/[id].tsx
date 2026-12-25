import { useLocalSearchParams } from 'expo-router';
import { ListX } from 'lucide-react-native';

import { useCouple } from '@/features/couple/couple-provider';
import { TodoForm } from '@/features/todos/components/todo-form';
import { useTodo } from '@/features/todos/hooks';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { ItemState } from '@/shared/ui/query-state';

export default function TodoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);
  const query = useTodo(id);

  return (
    <ItemState
      query={query}
      errorTitle="No se pudo cargar el pendiente"
      missing={{ icon: ListX, title: 'Este pendiente ya no existe' }}
    >
      {(todo) => (
        <FormKeyboardAvoiding>
          <TodoForm key={todo.updated_at} coupleId={todo.couple_id} people={people} todo={todo} />
        </FormKeyboardAvoiding>
      )}
    </ItemState>
  );
}
