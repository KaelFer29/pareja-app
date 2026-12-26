import { StyleSheet, View } from 'react-native';

import { noteColors, spacing, typography } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { withGlyphRoom } from '@/shared/utils/handwriting';

import { noteColorOf } from '../colors';
import { noteText } from '../note-text';
import type { Note } from '../types';
import { NoteSheet } from './note-sheet';
import { PushPin } from './push-pin';

const VISIBLE_LINES = 3;
const RULE_ALPHA = '2E';

type PinnedNoteProps = {
  note: Note;
  authorName: string;
};

export function PinnedNote({ note, authorName }: PinnedNoteProps) {
  const { title, body } = noteText(note);
  const { ink } = noteColors[noteColorOf(note)];

  return (
    <NoteSheet note={note} authorName={authorName} tilt="-0.8deg" style={styles.note}>
      <PushPin style={styles.pin} />
      <Text
        variant="handHeading"
        numberOfLines={body === '' ? VISIBLE_LINES : 1}
        style={{ color: ink }}
      >
        {withGlyphRoom(title)}
      </Text>
      {body !== '' && (
        <View style={styles.body}>
          <RuledLines color={ink + RULE_ALPHA} />
          <Text variant="handCaption" numberOfLines={VISIBLE_LINES}>
            {withGlyphRoom(body)}
          </Text>
        </View>
      )}
    </NoteSheet>
  );
}

function RuledLines({ color }: { color: string }) {
  return (
    <View style={styles.rules}>
      {Array.from({ length: VISIBLE_LINES }, (_, line) => (
        <View key={line} style={[styles.rule, { borderBottomColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    gap: spacing.xs,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm + spacing.xs,
    paddingHorizontal: spacing.md + spacing.xs,
  },
  pin: {
    position: 'absolute',
    top: -spacing.md,
    alignSelf: 'center',
  },
  body: {
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  rules: {
    ...StyleSheet.absoluteFill,
  },
  rule: {
    height: typography.handCaption.lineHeight,
    borderBottomWidth: 1,
  },
});
