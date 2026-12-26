import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Sortable from 'react-native-sortables';

import { noteColors } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { formatDayShort, toChileDate } from '@/shared/utils/date';
import { withEditedMark } from '@/shared/utils/edited-mark';

import { noteColorOf } from '../colors';
import { noteText } from '../note-text';
import { sheetStyle } from '../sheet-style';
import type { Note } from '../types';

type NoteSheetProps = PropsWithChildren<{
  note: Note;
  authorName: string;
  tilt: string;
  style: StyleProp<ViewStyle>;
}>;

export function NoteSheet({ note, authorName, tilt, style, children }: NoteSheetProps) {
  const { paper, ink } = noteColors[noteColorOf(note)];
  const day = formatDayShort(toChileDate(note.created_at));

  return (
    <Sortable.Touchable
      accessible
      accessibilityRole="button"
      accessibilityLabel={noteText(note).title}
      onTap={() => {
        Haptics.selectionAsync();
        router.push({ pathname: '/notes/[id]', params: { id: note.id } });
      }}
      style={[styles.sheet, { backgroundColor: paper, transform: [{ rotate: tilt }] }, style]}
    >
      {children}
      <Text variant="badge" numberOfLines={1} style={{ color: ink }}>
        {authorName} · {withEditedMark(day, note)}
      </Text>
    </Sortable.Touchable>
  );
}

const styles = StyleSheet.create({
  sheet: sheetStyle,
});
