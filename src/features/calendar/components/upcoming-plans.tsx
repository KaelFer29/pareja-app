import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { useNow } from '@/shared/hooks/use-now';
import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Text } from '@/shared/ui/text';
import type { AgendaEvent, AgendaSpecial } from '@/shared/utils/agenda';
import type { CouplePeople } from '@/shared/utils/couple-people';

import { buildUpcoming } from '../upcoming';
import { PagedAgendaList } from './paged-agenda-list';

const PAGE_SIZE = 3;

type UpcomingPlansProps = {
  events: AgendaEvent[];
  specials: AgendaSpecial[];
  people: CouplePeople;
};

export function UpcomingPlans({ events, specials, people }: UpcomingPlansProps) {
  const now = useNow();
  const items = useMemo(() => buildUpcoming(events, specials, now), [events, specials, now]);

  if (items.length === 0) {
    return (
      <Card tone="muted" style={styles.empty}>
        <Text tone="muted" align="center">
          No hay planes en los próximos días.
        </Text>
        <Button
          title="Agregar un plan"
          variant="ghost"
          size="sm"
          onPress={() => router.push('/calendar/new')}
        />
      </Card>
    );
  }

  return <PagedAgendaList items={items} people={people} pageSize={PAGE_SIZE} />;
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});
