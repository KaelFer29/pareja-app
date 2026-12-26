import { StyleSheet, TextInput, View } from 'react-native';

import { colors, noteColors, spacing, typography, type NoteColor } from '@/shared/theme';
import { WashiTape } from '@/shared/ui/washi-tape';
import type { Tape } from '@/shared/utils/person-tape';

import { sheetStyle } from '../sheet-style';

const PLACEHOLDER_ALPHA = '80';
const SEPARATOR_ALPHA = '33';

type NotePaperProps = {
  color: NoteColor;
  tape: Tape;
  title: string;
  content: string;
  isNew: boolean;
  onChangeTitle: (title: string) => void;
  onChangeContent: (content: string) => void;
};

export function NotePaper({
  color,
  tape,
  title,
  content,
  isNew,
  onChangeTitle,
  onChangeContent,
}: NotePaperProps) {
  const { paper, ink } = noteColors[color];
  const inkProps = {
    placeholderTextColor: ink + PLACEHOLDER_ALPHA,
    selectionColor: ink,
    cursorColor: ink,
  };

  return (
    <View style={[styles.paper, { backgroundColor: paper }]}>
      <WashiTape tape={tape} size="large" tilt="-3deg" style={styles.tape} />
      <TextInput
        {...inkProps}
        placeholder="Título"
        maxLength={120}
        value={title}
        onChangeText={onChangeTitle}
        style={[styles.title, { color: ink }]}
      />
      <View style={[styles.separator, { backgroundColor: ink + SEPARATOR_ALPHA }]} />
      <TextInput
        {...inkProps}
        placeholder="Escribe tu nota"
        maxLength={10000}
        multiline
        value={content}
        onChangeText={onChangeContent}
        style={styles.body}
        autoFocus={isNew}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    ...sheetStyle,
    marginTop: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md + spacing.xs,
    paddingHorizontal: spacing.md + spacing.xs,
  },
  tape: {
    position: 'absolute',
    top: -(spacing.sm + spacing.xs),
    alignSelf: 'center',
  },
  title: {
    ...typography.noteEditorTitle,
    paddingVertical: spacing.xs,
  },
  separator: {
    height: 1,
    marginVertical: spacing.sm,
  },
  body: {
    ...typography.noteEditorBody,
    color: colors.text,
    minHeight: 260,
    textAlignVertical: 'top',
    paddingVertical: spacing.xs,
  },
});
