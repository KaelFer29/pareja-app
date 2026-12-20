import { StyleSheet, View } from 'react-native';

import { usePagedItems } from '@/shared/hooks/use-paged-items';
import { spacing } from '@/shared/theme';
import { ShowMoreToggle } from '@/shared/ui/show-more-toggle';
import type { AgendaItem } from '@/shared/utils/agenda';
import type { CouplePeople } from '@/shared/utils/couple-people';

import { AgendaList } from './agenda-list';

type PagedAgendaListProps = {
  items: AgendaItem[];
  people: CouplePeople;
  pageSize: number;
};

export function PagedAgendaList({ items, people, pageSize }: PagedAgendaListProps) {
  const page = usePagedItems(items, pageSize);

  return (
    <View style={styles.list}>
      <AgendaList items={page.visible} people={people} showDay />
      <ShowMoreToggle
        remaining={page.remaining}
        pageSize={pageSize}
        expanded={page.expanded}
        onShowMore={page.showMore}
        onShowLess={page.showLess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
});
