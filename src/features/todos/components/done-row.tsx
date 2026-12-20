import { StyleSheet, View } from 'react-native';

import { colors, spacing, type Swatch } from '@/shared/theme';
import { Text } from '@/shared/ui/text';

import { openTodo } from '../open-todo';
import type { Todo } from '../types';
import { TodoCheck } from './todo-check';
import { TodoText } from './todo-text';

type DoneRowProps = {
  todo: Todo;
  swatch: Swatch;
  label: string;
  labelColor: string;
  onUndo: (todo: Todo) => void;
};

export function DoneRow({ todo, swatch, label, labelColor, onUndo }: DoneRowProps) {
  return (
    <View style={styles.row}>
      <TodoCheck
        done
        swatch={swatch}
        accessibilityLabel={`Desmarcar: ${todo.content}`}
        onPress={() => onUndo(todo)}
      />
      <View style={styles.texts}>
        <View style={styles.line}>
          <TodoText
            content={todo.content}
            textStyle={styles.doneText}
            onLongPress={() => openTodo(todo)}
          />
        </View>
        <Text variant="caption" numberOfLines={1} style={{ color: labelColor }}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.sm,
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  line: {
    flexDirection: 'row',
  },
  doneText: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
});
