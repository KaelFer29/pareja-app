import { StyleSheet, TextInput, View } from 'react-native';

import { colors, noteColors, radius, spacing, typography, type NoteColor } from '@/shared/theme';

const PLACEHOLDER_ALPHA = '80';
const SEPARATOR_ALPHA = '33';

type NotePaperProps = {
  color: NoteColor;
  title: string;
  content: string;
  isNew: boolean;
  onChangeTitle: (title: string) => void;
  onChangeContent: (content: string) => void;
};

export function NotePaper({
  color,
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
      <View style={styles.tape} />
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
    marginTop: spacing.sm,
    borderRadius: radius.sm / 2,
    borderBottomRightRadius: radius.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md + spacing.xs,
    paddingHorizontal: spacing.md + spacing.xs,
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  tape: {
    position: 'absolute',
    top: -10,
    alignSelf: 'center',
    width: 80,
    height: 22,
    borderRadius: radius.hairline,
    backgroundColor: colors.wideTape,
    transform: [{ rotate: '-3deg' }],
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
