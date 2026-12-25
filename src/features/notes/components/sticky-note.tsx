import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pin } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Sortable from 'react-native-sortables';

import { colors, noteColors, radius, spacing, typography } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import { formatChileDateTimeShort, wasEditedAfterCreate } from '@/shared/utils/date';
import { withGlyphRoom } from '@/shared/utils/handwriting';
import { tiltFor } from '@/shared/utils/tilt';

import { noteColorOf } from '../colors';
import type { Note } from '../types';

const NOTE_HEIGHT = 168;

type StickyNoteProps = {
  note: Note;
  authorName: string;
};

export function StickyNote({ note, authorName }: StickyNoteProps) {
  const palette = noteColors[noteColorOf(note)];
  const title = note.title || note.content.split('\n')[0];
  const body = note.title ? note.content : note.content.split('\n').slice(1).join('\n');
  const edited = wasEditedAfterCreate(note.created_at, note.updated_at);

  return (
    <Sortable.Touchable
      accessible
      accessibilityRole="button"
      accessibilityLabel={title}
      onTap={() => {
        Haptics.selectionAsync();
        router.push({ pathname: '/notes/[id]', params: { id: note.id } });
      }}
      style={[
        styles.note,
        { backgroundColor: palette.paper, transform: [{ rotate: tiltFor(note.id) }] },
      ]}
    >
      {note.pinned ? (
        <View style={styles.pin}>
          <Icon icon={Pin} size={16} color={colors.primary} fill={colors.primarySoft} />
        </View>
      ) : (
        <View style={styles.tape} />
      )}
      <Text style={[styles.title, { color: palette.ink }]} numberOfLines={2}>
        {withGlyphRoom(title)}
      </Text>
      <View style={styles.bodyArea}>
        {body.trim() !== '' && (
          <Text style={styles.body} numberOfLines={3}>
            {withGlyphRoom(body.trim())}
          </Text>
        )}
      </View>
      <Text style={[styles.meta, { color: palette.ink }]} numberOfLines={1}>
        {authorName} · {formatChileDateTimeShort(note.created_at)}
        {edited ? ' · editada' : ''}
      </Text>
    </Sortable.Touchable>
  );
}

const styles = StyleSheet.create({
  note: {
    height: NOTE_HEIGHT,
    gap: spacing.xxs,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm + spacing.xs,
    borderRadius: radius.sm / 2,
  },
  pin: {
    position: 'absolute',
    top: -spacing.sm,
    right: spacing.sm,
  },
  tape: {
    position: 'absolute',
    top: -spacing.sm,
    alignSelf: 'center',
    width: 44,
    height: 14,
    borderRadius: radius.hairline,
    backgroundColor: colors.tape,
    transform: [{ rotate: '-4deg' }],
  },
  title: {
    ...typography.noteTitle,
  },
  bodyArea: {
    flex: 1,
    overflow: 'hidden',
  },
  body: {
    ...typography.noteBody,
    color: colors.text,
  },
  meta: {
    ...typography.micro,
    opacity: 0.7,
  },
});
