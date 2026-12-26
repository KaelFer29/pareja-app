import { StyleSheet, View } from 'react-native';

import { noteColors, spacing } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { WashiTape } from '@/shared/ui/washi-tape';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import type { Tape } from '@/shared/utils/person-tape';
import { tiltFor } from '@/shared/utils/tilt';

import { noteColorOf } from '../colors';
import { noteText } from '../note-text';
import type { Note } from '../types';
import { NoteSheet } from './note-sheet';

const NOTE_HEIGHT = 178;
const TITLE_LINES = 2;
const TITLE_LINES_WITHOUT_BODY = 4;

type StickyNoteProps = {
  note: Note;
  authorName: string;
  tape: Tape;
};

export function StickyNote({ note, authorName, tape }: StickyNoteProps) {
  const { title, body } = noteText(note);

  return (
    <NoteSheet note={note} authorName={authorName} tilt={tiltFor(note.id)} style={styles.note}>
      <WashiTape tape={tape} size="small" tilt="-4deg" style={styles.tape} />
      <Text
        variant="noteTitle"
        numberOfLines={body === '' ? TITLE_LINES_WITHOUT_BODY : TITLE_LINES}
        style={{ color: noteColors[noteColorOf(note)].ink }}
      >
        {withGlyphRoom(title)}
      </Text>
      <View style={styles.body}>
        {body !== '' && (
          <Text variant="noteBody" numberOfLines={3}>
            {withGlyphRoom(body)}
          </Text>
        )}
      </View>
    </NoteSheet>
  );
}

const styles = StyleSheet.create({
  note: {
    height: NOTE_HEIGHT,
    gap: spacing.xs,
    paddingTop: spacing.md + spacing.xs,
    paddingBottom: spacing.sm + spacing.xxs,
    paddingHorizontal: spacing.sm + spacing.xs,
  },
  tape: {
    position: 'absolute',
    top: -spacing.sm,
    alignSelf: 'center',
  },
  body: {
    flex: 1,
    overflow: 'hidden',
  },
});
