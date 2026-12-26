import { useLocalSearchParams } from 'expo-router';
import { FileX } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAuth } from '@/features/auth/auth-provider';
import { useCouple } from '@/features/couple/couple-provider';
import { NoteEditor } from '@/features/notes/components/note-editor';
import { NoteReplies } from '@/features/notes/components/note-replies';
import { useNote } from '@/features/notes/hooks';
import { useDismissNotificationsForPath } from '@/features/notifications/hooks';
import { ReactionBar } from '@/features/reactions/components/reaction-bar';
import { spacing } from '@/shared/theme';
import { FormKeyboardAvoiding } from '@/shared/ui/form-keyboard-avoiding';
import { ItemState } from '@/shared/ui/query-state';
import { personTape } from '@/shared/utils/person-tape';

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useDismissNotificationsForPath(id ? `/notes/${id}` : undefined);
  const { userId } = useAuth();
  const { partnerName, people } = useCouple();
  const query = useNote(id);

  return (
    <ItemState
      query={query}
      errorTitle="No se pudo cargar la nota"
      missing={{ icon: FileX, title: 'Esta nota ya no existe' }}
    >
      {(note) => (
        <FormKeyboardAvoiding>
          <NoteEditor
            coupleId={note.couple_id}
            tape={personTape(people, note.author_id)}
            note={note}
            footer={
              <View style={styles.footer}>
                <ReactionBar
                  target={{ kind: 'note', id: note.id, coupleId: note.couple_id }}
                  userId={userId}
                  partnerName={partnerName}
                />
                <NoteReplies
                  coupleId={note.couple_id}
                  noteId={note.id}
                  userId={userId}
                  partnerName={partnerName}
                />
              </View>
            }
          />
        </FormKeyboardAvoiding>
      )}
    </ItemState>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: spacing.md,
  },
});
