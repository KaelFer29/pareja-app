import { StyleSheet, View } from 'react-native';

import { usePagedItems } from '@/shared/hooks/use-paged-items';
import { colors, radius, spacing, typography } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { ShowMoreToggle } from '@/shared/ui/show-more-toggle';
import { Text } from '@/shared/ui/text';

import type { Todo, TodoGroup } from '../types';
import { TodoRow } from './todo-row';

const PAGE_SIZE = 5;
const DOT_SIZE = 10;

type TodoGroupCardProps = {
  group: TodoGroup;
  today: Date;
  onToggle: (todo: Todo) => void;
};

export function TodoGroupCard({ group, today, onToggle }: TodoGroupCardProps) {
  const page = usePagedItems(group.todos, PAGE_SIZE);
  const { swatch } = group;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: swatch.strong }]} />
        <Text variant="heading" numberOfLines={1} style={styles.title}>
          {group.title}
        </Text>
        <View style={[styles.count, { backgroundColor: swatch.soft }]}>
          <Text style={[styles.countText, { color: swatch.strong }]}>{group.todos.length}</Text>
        </View>
      </View>
      <Card style={styles.card}>
        {page.visible.map((todo, index) => (
          <View key={todo.id} style={index > 0 && styles.divider}>
            <TodoRow todo={todo} swatch={swatch} today={today} onToggle={onToggle} />
          </View>
        ))}
        <ShowMoreToggle
          remaining={page.remaining}
          pageSize={PAGE_SIZE}
          expanded={page.expanded}
          onShowMore={page.showMore}
          onShowLess={page.showLess}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.pill,
  },
  title: {
    flex: 1,
  },
  count: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + spacing.xxs,
    paddingVertical: spacing.xxs,
  },
  countText: {
    ...typography.tag,
  },
  card: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1.5,
    borderTopColor: colors.border,
  },
});
