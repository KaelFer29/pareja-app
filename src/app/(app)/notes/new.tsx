import { useAuth } from '@/features/auth/auth-provider';
import { useCouple } from '@/features/couple/couple-provider';
import { NoteEditor } from '@/features/notes/components/note-editor';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { personTape } from '@/shared/utils/person-tape';

export default function NewNoteScreen() {
  const { userId } = useAuth();
  const { couple, people } = useCouple();

  if (!couple) return null;

  return (
    <FormKeyboardAvoiding>
      <NoteEditor coupleId={couple.id} tape={personTape(people, userId)} />
    </FormKeyboardAvoiding>
  );
}
