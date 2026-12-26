import { router } from 'expo-router';

import { useAuth } from '@/features/auth/auth-provider';
import { useCouple } from '@/features/couple/couple-provider';
import { NoteList } from '@/features/notes/components/note-list';
import { Fab } from '@/shared/ui/fab';
import { Screen } from '@/shared/ui/screen';

export default function NotesScreen() {
  const { userId } = useAuth();
  const { couple, people, memberName } = useCouple();

  return (
    <Screen title="Notas" subtitle="Lo que no quieren olvidar">
      {couple && (
        <NoteList coupleId={couple.id} userId={userId} people={people} authorName={memberName} />
      )}
      <Fab accessibilityLabel="Nueva nota" onPress={() => router.push('/notes/new')} />
    </Screen>
  );
}
