import { StyleSheet, View } from 'react-native';

import { radius, spacing, typography, type Swatch } from '@/shared/theme';
import { Text } from '@/shared/ui/text';
import { describeDue, DUE_TONES } from '@/shared/utils/due-label';

import { openTodo } from '../open-todo';
import type { Todo } from '../types';
import { TodoCheck } from './todo-check';
import { TodoText } from './todo-text';

type TodoRowProps = {
  todo: Todo;
  swatch: Swatch;
  today: Date;
  onToggle: (todo: Todo) => void;
};

export function TodoRow({ todo, swatch, today, onToggle }: TodoRowProps) {
  const due = todo.due_on ? describeDue(todo.due_on, today) : null;

  return (
    <View style={styles.row}>
      <TodoCheck
        done={false}
        swatch={swatch}
        accessibilityLabel={`Marcar como hecho: ${todo.content}`}
        onPress={() => onToggle(todo)}
      />
      <TodoText content={todo.content} onLongPress={() => openTodo(todo)} />
      {due && (
        <View style={[styles.due, { backgroundColor: DUE_TONES[due.status].soft }]}>
          <Text style={[styles.dueText, { color: DUE_TONES[due.status].strong }]}>{due.label}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.sm + spacing.xxs,
  },
  due: {
    flexShrink: 0,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  dueText: {
    ...typography.tag,
  },
});
