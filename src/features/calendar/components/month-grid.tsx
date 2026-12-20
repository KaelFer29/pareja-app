import { ChevronLeft, ChevronRight, Flame } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, spacing, typography } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Icon } from '@/shared/ui/icon';
import { IconButton } from '@/shared/ui/icon-button';
import { Text } from '@/shared/ui/text';
import type { AgendaItem } from '@/shared/utils/agenda';
import { addDays, addMonths, formatMonthYear, startOfToday, toDay } from '@/shared/utils/date';

import { ownerSwatch, type EventPeople } from '../people';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MAX_DOTS = 3;

type MonthGridProps = {
  month: Date;
  selectedDay: string;
  itemsByDay: Map<string, AgendaItem[]>;
  people: EventPeople;
  onSelectDay: (day: string) => void;
  onChangeMonth: (month: Date) => void;
};

export function gridRange(month: Date) {
  const offset = (month.getDay() + 6) % 7;
  const start = addDays(month, -offset);
  return { start, end: addDays(start, 41) };
}

export function MonthGrid({
  month,
  selectedDay,
  itemsByDay,
  people,
  onSelectDay,
  onChangeMonth,
}: MonthGridProps) {
  const { start } = gridRange(month);
  const today = toDay(startOfToday());
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => addDays(start, week * 7 + weekday)),
  );

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <IconButton
          icon={ChevronLeft}
          size={36}
          accessibilityLabel="Mes anterior"
          onPress={() => onChangeMonth(addMonths(month, -1))}
        />
        <Text variant="heading" align="center" style={styles.month}>
          {formatMonthYear(month)}
        </Text>
        <IconButton
          icon={ChevronRight}
          size={36}
          accessibilityLabel="Mes siguiente"
          onPress={() => onChangeMonth(addMonths(month, 1))}
        />
      </View>

      <View style={styles.row}>
        {WEEKDAYS.map((weekday, index) => (
          <Text key={index} variant="caption" tone="muted" align="center" style={styles.cell}>
            {weekday}
          </Text>
        ))}
      </View>

      {weeks.map((days) => (
        <View key={toDay(days[0])} style={styles.row}>
          {days.map((date) => {
            const day = toDay(date);
            const items = itemsByDay.get(day) ?? [];
            const isSelected = day === selectedDay;
            const isToday = day === today;
            const isOutside = date.getMonth() !== month.getMonth();
            const hasSpecial = items.some((item) => item.kind === 'special');
            const plans = items.filter((item) => item.kind === 'plan');
            const hiddenPlans = plans.length - MAX_DOTS;

            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={date.toLocaleDateString('es', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
                onPress={() => onSelectDay(day)}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.day,
                    isToday && styles.today,
                    isSelected && styles.selected,
                    hasSpecial && !isSelected && styles.special,
                  ]}
                >
                  <Text
                    style={[
                      styles.number,
                      isOutside && styles.outside,
                      isToday && styles.todayNumber,
                      isSelected && styles.selectedNumber,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                </View>
                <View style={styles.dots}>
                  {plans.slice(0, MAX_DOTS).map((item) =>
                    item.outingStreak ? (
                      <Icon
                        key={item.key}
                        icon={Flame}
                        size={9}
                        color={colors.streak}
                        fill={colors.streak}
                      />
                    ) : (
                      <View
                        key={item.key}
                        style={[
                          styles.dot,
                          {
                            backgroundColor: ownerSwatch(people, item.ownerId).strong,
                          },
                          isOutside && styles.outsideDot,
                        ]}
                      />
                    ),
                  )}
                  {hiddenPlans > 0 && (
                    <Text style={[styles.more, isOutside && styles.outsideDot]}>+</Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}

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
    </Card>
  );
}

const DAY_SIZE = 36;
const DOT_SIZE = 5;
const DOTS_GAP = 3;
const DOTS_HEIGHT = 8;
const LEGEND_RING_SIZE = 10;

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  month: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
  },
  day: {
    width: DAY_SIZE,
    height: DAY_SIZE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  today: {
    backgroundColor: colors.primarySoft,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  special: {
    borderColor: colors.accent,
  },
  number: {
    ...typography.dayNumber,
    color: colors.text,
  },
  outside: {
    color: colors.textMuted,
    opacity: 0.55,
  },
  todayNumber: {
    fontFamily: fonts.extrabold,
    color: colors.primary,
  },
  selectedNumber: {
    fontFamily: fonts.extrabold,
    color: colors.primaryText,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: DOTS_GAP,
    height: DOTS_HEIGHT,
    paddingTop: DOTS_GAP,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.pill,
  },
  more: {
    ...typography.tag,
    color: colors.textMuted,
  },
  outsideDot: {
    opacity: 0.4,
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
