import { useCouple } from '@/features/couple/couple-provider';
import { TodoForm } from '@/features/todos/components/todo-form';
import { useCouplePeople } from '@/shared/hooks/use-couple-people';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';

export default function NewTodoScreen() {
  const { couple, partner } = useCouple();
  const people = useCouplePeople(couple?.members, partner?.user_id);

  if (!couple) return null;

  return (
    <FormKeyboardAvoiding>
      <TodoForm coupleId={couple.id} people={people} />
    </FormKeyboardAvoiding>
  );
}
