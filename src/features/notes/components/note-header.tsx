import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { Pin, PinOff, Trash2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { alertFailure } from '@/shared/ui/alert-failure';
import { confirmDelete } from '@/shared/ui/confirm-delete';
import { IconButton } from '@/shared/ui/icon-button';

import { useDeleteNote, useUpdateNote } from '../hooks';
import type { Note } from '../types';

const BUTTON_SIZE = 38;

export function NoteHeader({ note }: { note: Note }) {
  const pinNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  function togglePinned() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const failure = note.pinned ? 'No se pudo desfijar la nota' : 'No se pudo fijar la nota';
    pinNote.mutate({ id: note.id, pinned: !note.pinned }, { onError: () => alertFailure(failure) });
  }

  function askToDelete() {
    confirmDelete({
      item: { article: 'la', noun: 'nota' },
      remove: (callbacks) => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        deleteNote.mutate(note.id, callbacks);
      },
      onDeleted: () => router.back(),
    });
  }

  return (
    <Stack.Screen
      options={{
        headerRight: () => (
          <View style={styles.actions}>
            <IconButton
              icon={note.pinned ? PinOff : Pin}
              tone="primary"
              size={BUTTON_SIZE}
              active={note.pinned}
              disabled={pinNote.isPending}
              accessibilityLabel={note.pinned ? 'Desfijar nota' : 'Fijar nota'}
              onPress={togglePinned}
            />
            <IconButton
              icon={Trash2}
              tone="danger"
              size={BUTTON_SIZE}
              disabled={deleteNote.isPending}
              accessibilityLabel="Eliminar nota"
              onPress={askToDelete}
            />
          </View>
        ),
      }}
    />
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
