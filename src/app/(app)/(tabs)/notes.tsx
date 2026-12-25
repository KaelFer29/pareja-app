import { router } from 'expo-router';

import { useCouple } from '@/features/couple/couple-provider';
import { NoteList } from '@/features/notes/components/note-list';
import { Fab } from '@/shared/ui/fab';
import { Screen } from '@/shared/ui/screen';

export default function NotesScreen() {
  const { couple, memberName } = useCouple();

  return (
    <Screen title="Notas" subtitle="Lo que no quieren olvidar">
      {couple && <NoteList coupleId={couple.id} authorName={memberName} />}
      <Fab accessibilityLabel="Nueva nota" onPress={() => router.push('/notes/new')} />
    </Screen>
  );
}
