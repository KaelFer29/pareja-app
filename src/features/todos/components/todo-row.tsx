import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing, typography, type Swatch } from '@/shared/theme';
import { Text } from '@/shared/ui/text';

import { describeDue, type DueStatus } from '../due-label';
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

const DUE_COLORS: Record<DueStatus, { color: string; background: string }> = {
  overdue: { color: colors.danger, background: colors.dangerSoft },
  soon: { color: colors.primaryPressed, background: colors.primarySoft },
  later: { color: colors.accent, background: colors.accentSoft },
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
        <View style={[styles.due, { backgroundColor: DUE_COLORS[due.status].background }]}>
          <Text style={[styles.dueText, { color: DUE_COLORS[due.status].color }]}>{due.label}</Text>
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
