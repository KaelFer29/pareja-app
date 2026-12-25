import { Flame } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Icon } from '@/shared/ui/icon';
import { MonthStepper } from '@/shared/ui/month-stepper';
import { Text } from '@/shared/ui/text';
import type { AgendaItem } from '@/shared/utils/agenda';
import type { CouplePeople } from '@/shared/utils/couple-people';
import { startOfToday, toDay } from '@/shared/utils/date';

import { gridWeeks } from '../month-grid-days';
import { DayCell } from './day-cell';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const LEGEND_RING_SIZE = 10;

type MonthGridProps = {
  month: Date;
  selectedDay: string;
  itemsByDay: Map<string, AgendaItem[]>;
  people: CouplePeople;
  onSelectDay: (day: string) => void;
  onChangeMonth: (month: Date) => void;
};

export function MonthGrid({
  month,
  selectedDay,
  itemsByDay,
  people,
  onSelectDay,
  onChangeMonth,
}: MonthGridProps) {
  const today = toDay(startOfToday());

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <MonthStepper month={month} onChange={onChangeMonth} />
      </View>

      <View style={styles.row}>
        {WEEKDAYS.map((weekday, index) => (
          <Text key={index} variant="caption" tone="muted" align="center" style={styles.weekday}>
            {weekday}
          </Text>
        ))}
      </View>

      {gridWeeks(month).map((days) => (
        <View key={toDay(days[0])} style={styles.row}>
          {days.map((date) => {
            const day = toDay(date);
            return (
              <DayCell
                key={day}
                date={date}
                items={itemsByDay.get(day) ?? []}
                people={people}
                isSelected={day === selectedDay}
                isToday={day === today}
                isOutside={date.getMonth() !== month.getMonth()}
                onPress={() => onSelectDay(day)}
              />
            );
          })}
        </View>
      ))}

      <Legend />
    </Card>
  );
}

function Legend() {
  return (
    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={styles.legendRing} />
        <Text variant="caption" tone="muted">
          Fechas importantes
        </Text>
      </View>
      <View style={styles.legendItem}>
        <Icon icon={Flame} size={11} color={colors.streak} fill={colors.streak} />
        <Text variant="caption" tone="muted">
          Racha
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + spacing.xs,
  },
  header: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    alignItems: 'center',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + spacing.xxs,
  },
  legendRing: {
    width: LEGEND_RING_SIZE,
    height: LEGEND_RING_SIZE,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
});
