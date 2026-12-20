import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import type { AgendaItem } from '@/shared/utils/agenda';

import type { EventPeople } from '../people';
import { AgendaList } from './agenda-list';

type PagedAgendaListProps = {
  items: AgendaItem[];
  people: EventPeople;
  pageSize: number;
};

export function PagedAgendaList({ items, people, pageSize }: PagedAgendaListProps) {
  const [visible, setVisible] = useState(pageSize);
  const remaining = items.length - visible;

  return (
    <View style={styles.list}>
      <AgendaList items={items.slice(0, visible)} people={people} showDay />
      {remaining > 0 ? (
        <Button
          title={`Ver ${Math.min(remaining, pageSize)} más`}
          variant="ghost"
          size="sm"
          icon={ChevronDown}
          onPress={() => setVisible(visible + pageSize)}
        />
      ) : (
        visible > pageSize && (
          <Button
            title="Ver menos"
            variant="ghost"
            size="sm"
            icon={ChevronUp}
            onPress={() => setVisible(pageSize)}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
});
