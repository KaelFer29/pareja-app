import { useCouple } from '@/features/couple/couple-provider';
import { TodoForm } from '@/features/todos/components/todo-form';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';

export default function NewTodoScreen() {
  const { couple, people } = useCouple();

  if (!couple) return null;

  return (
    <FormKeyboardAvoiding>
      <TodoForm coupleId={couple.id} people={people} />
    </FormKeyboardAvoiding>
  );
}
