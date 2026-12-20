import { router } from 'expo-router';
import { ListChecks } from 'lucide-react-native';
import { useMemo } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Fab } from '@/shared/ui/fab';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { startOfToday } from '@/shared/utils/date';

import { groupTodosByOwner } from '../grouping';
import { useToggleTodo } from '../hooks';
import type { Todo } from '../types';
import { DoneHistory } from './done-history';
import { TodoGroupCard } from './todo-group-card';

type TodoBoardProps = {
  coupleId: string;
  todos: Todo[];
  people: CouplePeople;
  refreshing: boolean;
  onRefresh: () => void;
};

export function TodoBoard({ coupleId, todos, people, refreshing, onRefresh }: TodoBoardProps) {
  const today = startOfToday();
  const groups = useMemo(() => groupTodosByOwner(todos, people), [todos, people]);
  const toggle = useToggleTodo(coupleId);

  function markDone(todo: Todo) {
    toggle.mutate(
      { id: todo.id, done: true },
      {
        onError: () =>
          Alert.alert('No se pudo marcar el pendiente', 'Revisa tu conexión e inténtalo de nuevo.'),
      },
    );
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {groups.length === 0 ? (
          <Card tone="muted" style={styles.empty}>
            <Icon icon={ListChecks} size={28} color={colors.primary} />
            <Text variant="bodyStrong" align="center">
              No tienen pendientes
            </Text>
            <Text variant="caption" tone="muted" align="center">
              Anoten lo que tienen por hacer, juntos o cada uno.
            </Text>
          </Card>
        ) : (
          <View style={styles.groups}>
            {groups.map((group) => (
              <TodoGroupCard key={group.key} group={group} today={today} onToggle={markDone} />
            ))}
            <Text variant="micro" tone="muted" align="center">
              Toca un pendiente para leerlo completo. Mantenlo presionado para editarlo.
            </Text>
          </View>
        )}
        <DoneHistory coupleId={coupleId} people={people} today={today} />
      </ScrollView>
      <Fab accessibilityLabel="Nuevo pendiente" onPress={() => router.push('/todos/new')} />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl * 3,
  },
  groups: {
    gap: spacing.md + spacing.xs,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
});
