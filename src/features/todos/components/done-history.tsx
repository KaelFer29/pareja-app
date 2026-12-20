import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { usePagedItems } from '@/shared/hooks/use-paged-items';
import { colors, spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { MonthStepper } from '@/shared/ui/month-stepper';
import { SectionHeader } from '@/shared/ui/section-header';
import { ShowMoreToggle } from '@/shared/ui/show-more-toggle';
import { Text } from '@/shared/ui/text';
import { ownerPerson, ownerSwatch, type CouplePeople } from '@/shared/utils/couple-people';
import { startOfMonth } from '@/shared/utils/date';

import { completionLabel } from '../completion-label';
import { useDoneTodos, useFirstDoneAt, useToggleTodo } from '../hooks';
import type { Todo } from '../types';
import { DoneRow } from './done-row';

const PAGE_SIZE = 8;

type DoneHistoryProps = {
  coupleId: string;
  people: CouplePeople;
  today: Date;
};

export function DoneHistory({ coupleId, people, today }: DoneHistoryProps) {
  const [month, setMonth] = useState(() => startOfMonth(today));
  const firstDoneAt = useFirstDoneAt(coupleId);
  const done = useDoneTodos(coupleId, month);
  const toggle = useToggleTodo(coupleId);
  const todos = done.data ?? [];
  const currentMonth = startOfMonth(today);
  const firstMonth = firstDoneAt.data ? startOfMonth(new Date(firstDoneAt.data)) : currentMonth;

  function undo(todo: Todo) {
    toggle.mutate(
      { id: todo.id, done: false },
      {
        onError: () =>
          Alert.alert(
            'No se pudo desmarcar el pendiente',
            'Revisa tu conexión e inténtalo de nuevo.',
          ),
      },
    );
  }

  return (
    <View style={styles.section}>
      <SectionHeader title="Historial" />
      <Card style={styles.card}>
        <MonthStepper
          month={month}
          onChange={setMonth}
          canGoBack={month.getTime() > firstMonth.getTime()}
          canGoForward={month.getTime() < currentMonth.getTime()}
        />
        {done.isError ? (
          <View style={styles.empty}>
            <Text tone="muted" align="center">
              No se pudo cargar el historial.
            </Text>
            <Button title="Reintentar" variant="ghost" size="sm" onPress={() => done.refetch()} />
          </View>
        ) : todos.length === 0 ? (
          <Text tone="muted" align="center" style={styles.empty}>
            {done.isPending ? 'Cargando…' : 'Nada tachado este mes.'}
          </Text>
        ) : (
          <DoneList key={month.getTime()} todos={todos} people={people} onUndo={undo} />
        )}
      </Card>
    </View>
  );
}

type DoneListProps = {
  todos: Todo[];
  people: CouplePeople;
  onUndo: (todo: Todo) => void;
};

function DoneList({ todos, people, onUndo }: DoneListProps) {
  const page = usePagedItems(todos, PAGE_SIZE);

  return (
    <View>
      {page.visible.map((todo) => (
        <DoneRow
          key={todo.id}
          todo={todo}
          swatch={ownerSwatch(people, todo.owner_id)}
          label={completionLabel(todo, people)}
          labelColor={ownerPerson(people, todo.done_by)?.swatch.strong ?? colors.textMuted}
          onUndo={onUndo}
        />
      ))}
      <ShowMoreToggle
        remaining={page.remaining}
        pageSize={PAGE_SIZE}
        expanded={page.expanded}
        onShowMore={page.showMore}
        onShowLess={page.showLess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md - spacing.xs,
  },
  card: {
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + spacing.xs,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});
