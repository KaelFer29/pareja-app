import { Check } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSaveDraft } from '@/shared/hooks/use-save-draft';
import { spacing, type NoteColor } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Notice } from '@/shared/ui/notice';
import { SCREEN_PADDING } from '@/shared/ui/screen';
import { Text } from '@/shared/ui/text';
import { formatChileDateTime } from '@/shared/utils/date';
import { withEditedMark } from '@/shared/utils/edited-mark';
import { failureMessage } from '@/shared/utils/failure-message';
import type { Tape } from '@/shared/utils/person-tape';

import { noteColorOf } from '../colors';
import { useCreateNote, useUpdateNote } from '../hooks';
import type { Note, NoteDraft } from '../types';
import { ColorSwatches } from './color-swatches';
import { NoteHeader } from './note-header';
import { NotePaper } from './note-paper';

type NoteEditorProps = {
  coupleId: string;
  tape: Tape;
  note?: Note;
  footer?: ReactNode;
};

export function NoteEditor({ coupleId, tape, note, footer }: NoteEditorProps) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [color, setColor] = useState<NoteColor>(note ? noteColorOf(note) : 'yellow');
  const { save, isSaving, saveFailed } = useSaveDraft<NoteDraft>({
    coupleId,
    id: note?.id,
    create: useCreateNote(),
    update: useUpdateNote(),
  });

  const isEmpty = title.trim() === '' && content.trim() === '';
  const hasChanges =
    !note || title !== note.title || content !== note.content || color !== noteColorOf(note);

  return (
    <>
      {note && <NoteHeader note={note} />}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xl * 2 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ColorSwatches value={color} onChange={setColor} />
        <NotePaper
          color={color}
          tape={tape}
          title={title}
          content={content}
          isNew={!note}
          onChangeTitle={setTitle}
          onChangeContent={setContent}
        />
        {note && (
          <Text variant="caption" tone="muted">
            Creada {withEditedMark(formatChileDateTime(note.created_at), note)}
          </Text>
        )}
        {saveFailed && <Notice message={failureMessage('No se pudo guardar la nota')} />}
        <Button
          title="Guardar"
          icon={Check}
          onPress={() => save({ title, content, color })}
          loading={isSaving}
          disabled={isEmpty || !hasChanges}
        />
        {footer}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: spacing.sm,
  },
});
