import { Flame } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, typography } from '@/shared/theme';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import type { AgendaItem } from '@/shared/utils/agenda';
import { ownerSwatch, type CouplePeople } from '@/shared/utils/couple-people';

const MAX_DOTS = 3;
const DAY_SIZE = 36;
const DOT_SIZE = 5;
const DOTS_GAP = 3;
const DOTS_HEIGHT = 8;

type DayCellProps = {
  date: Date;
  items: AgendaItem[];
  people: CouplePeople;
  isSelected: boolean;
  isToday: boolean;
  isOutside: boolean;
  onPress: () => void;
};

export function DayCell({
  date,
  items,
  people,
  isSelected,
  isToday,
  isOutside,
  onPress,
}: DayCellProps) {
  const plans = items.filter((item) => item.kind === 'plan');
  const hasSpecial = plans.length < items.length;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={date.toLocaleDateString('es', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })}
      onPress={onPress}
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
      <PlanDots plans={plans} people={people} isOutside={isOutside} />
    </Pressable>
  );
}

type PlanDotsProps = {
  plans: AgendaItem[];
  people: CouplePeople;
  isOutside: boolean;
};

function PlanDots({ plans, people, isOutside }: PlanDotsProps) {
  return (
    <View style={styles.dots}>
      {plans
        .slice(0, MAX_DOTS)
        .map((plan) =>
          plan.outingStreak ? (
            <Icon key={plan.key} icon={Flame} size={9} color={colors.streak} fill={colors.streak} />
          ) : (
            <View
              key={plan.key}
              style={[
                styles.dot,
                { backgroundColor: ownerSwatch(people, plan.ownerId).strong },
                isOutside && styles.outsideDot,
              ]}
            />
          ),
        )}
      {plans.length > MAX_DOTS && (
        <Text style={[styles.more, isOutside && styles.outsideDot]}>+</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
