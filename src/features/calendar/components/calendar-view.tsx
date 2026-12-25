import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useNow } from '@/shared/hooks/use-now';
import { spacing } from '@/shared/theme';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Fab } from '@/shared/ui/fab';
import { pullToRefresh } from '@/shared/ui/pull-to-refresh';
import { SectionHeader } from '@/shared/ui/section-header';
import { Text } from '@/shared/ui/text';
import {
  buildAgenda,
  groupByDay,
  type AgendaEvent,
  type AgendaSpecial,
} from '@/shared/utils/agenda';
import {
  matchesOwnerFilter,
  type CouplePeople,
  type OwnerFilter as OwnerFilterValue,
} from '@/shared/utils/couple-people';
import { formatWeekday, parseDay } from '@/shared/utils/date';

import { gridRange } from '../month-grid-days';
import { buildUpcoming } from '../upcoming';
import { useMonthSelection } from '../use-month-selection';
import { AgendaList } from './agenda-list';
import { MonthGrid } from './month-grid';
import { OwnerFilter } from './owner-filter';
import { PagedAgendaList } from './paged-agenda-list';

const UPCOMING_PAGE_SIZE = 5;

type CalendarViewProps = {
  events: AgendaEvent[];
  specials: AgendaSpecial[];
  people: CouplePeople;
  refreshing: boolean;
  onRefresh: () => void;
};

export function CalendarView({
  events,
  specials,
  people,
  refreshing,
  onRefresh,
}: CalendarViewProps) {
  const now = useNow();
  const { month, selectedDay, selectDay, changeMonth } = useMonthSelection();
  const [filter, setFilter] = useState<OwnerFilterValue>('all');

  const visibleEvents = useMemo(
    () => events.filter((event) => matchesOwnerFilter(filter, people, event.owner_id)),
    [events, filter, people],
  );

  const itemsByDay = useMemo(() => {
    const { start, end } = gridRange(month);
    return groupByDay(buildAgenda(visibleEvents, specials, start, end));
  }, [visibleEvents, specials, month]);

  const upcoming = useMemo(
    () => buildUpcoming(visibleEvents, specials, now),
    [visibleEvents, specials, now],
  );

  const dayItems = itemsByDay.get(selectedDay) ?? [];

  function addPlan() {
    router.push({ pathname: '/calendar/new', params: { day: selectedDay } });
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={pullToRefresh(refreshing, onRefresh)}
      >
        <OwnerFilter people={people} value={filter} onChange={setFilter} />

        <MonthGrid
          month={month}
          selectedDay={selectedDay}
          itemsByDay={itemsByDay}
          people={people}
          onSelectDay={selectDay}
          onChangeMonth={changeMonth}
        />

        <View style={styles.section}>
          <SectionHeader title={formatWeekday(parseDay(selectedDay))} />
          {dayItems.length > 0 ? (
            <AgendaList items={dayItems} people={people} />
          ) : (
            <Card tone="muted" style={styles.empty}>
              <Text tone="muted" align="center">
                Nada planeado este día.
              </Text>
              <Button title="Agregar un plan" variant="ghost" size="sm" onPress={addPlan} />
            </Card>
          )}
        </View>

        {upcoming.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Próximamente" />
            <PagedAgendaList
              key={filter}
              items={upcoming}
              people={people}
              pageSize={UPCOMING_PAGE_SIZE}
            />
          </View>
        )}
      </ScrollView>
      <Fab accessibilityLabel="Nuevo plan" onPress={addPlan} />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl * 3,
  },
  section: {
    gap: spacing.md - spacing.xs,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
});
