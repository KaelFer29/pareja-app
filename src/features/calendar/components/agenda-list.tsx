import { router } from 'expo-router';
import { Flame, Heart, PawPrint, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/shared/theme';
import { Card } from '@/shared/ui/card';
import { Icon } from '@/shared/ui/icon';
import { Text } from '@/shared/ui/text';
import type { AgendaItem } from '@/shared/utils/agenda';
import { ownerPerson, ownerSwatch, type CouplePeople } from '@/shared/utils/couple-people';
import { formatTime, formatWeekday, parseDay } from '@/shared/utils/date';
import { formatDays } from '@/shared/utils/day-count';
import { describeSpecial } from '@/shared/utils/occurrence';

type AgendaListProps = {
  items: AgendaItem[];
  people: CouplePeople;
  showDay?: boolean;
};

export function AgendaList({ items, people, showDay = false }: AgendaListProps) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <AgendaRow key={item.key} item={item} showDay={showDay} people={people} />
      ))}
    </View>
  );
}

function describe(item: AgendaItem) {
  if (item.kind !== 'plan') return describeSpecial(item.kind, item.years);
  if (item.span) return `Día ${item.span.index + 1} de ${item.span.total}`;
  if (item.startTime && item.endTime) {
    return `${formatTime(item.startTime)} a ${formatTime(item.endTime)}`;
  }
  return null;
}

type AgendaRowProps = {
  item: AgendaItem;
  showDay: boolean;
  people: CouplePeople;
};

function AgendaRow({ item, showDay, people }: AgendaRowProps) {
  const detail = describe(item);
  const tone = ownerSwatch(people, item.ownerId);
  const owner = ownerPerson(people, item.ownerId);
  const subtitle = [showDay ? formatWeekday(parseDay(item.day)) : null, detail]
    .filter(Boolean)
    .join(' · ');

  function open() {
    if (item.kind === 'pet') {
      router.push('/pet');
    } else if (item.kind === 'special') {
      router.push({ pathname: '/dates/[id]', params: { id: item.id } });
    } else {
      router.push({ pathname: '/calendar/[id]', params: { id: item.id } });
    }
  }

  return (
    <Card onPress={open} style={styles.row} accessibilityLabel={item.title}>
      {item.kind !== 'plan' ? (
        <View style={[styles.marker, styles.specialMarker]}>
          <Icon
            icon={item.kind === 'pet' ? PawPrint : Heart}
            size={18}
            color={colors.accent}
            fill={colors.accent}
          />
        </View>
      ) : (
        <View
          style={[
            styles.marker,
            item.outingStreak ? styles.streakMarker : { backgroundColor: tone.soft },
          ]}
        >
          <Text
            style={[styles.time, item.outingStreak ? styles.streakTime : { color: tone.strong }]}
            numberOfLines={2}
          >
            {item.startTime ? formatTime(item.startTime) : 'Todo\nel día'}
          </Text>
        </View>
      )}
      <View style={styles.texts}>
        <View style={styles.titleRow}>
          <Text variant="bodyStrong" numberOfLines={1} style={styles.title}>
            {item.title}
          </Text>
          {item.outingStreak ? (
            <Tag
              label={`Racha de ${formatDays(item.outingStreak)}`}
              color={colors.streak}
              background={colors.streakSoft}
              icon={Flame}
            />
          ) : null}
          {owner && (
            <Tag label={owner.name} color={owner.swatch.strong} background={owner.swatch.soft} />
          )}
        </View>
        {subtitle !== '' && (
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </Card>
  );
}

type TagProps = {
  label: string;
  color: string;
  background: string;
  icon?: LucideIcon;
};

function Tag({ label, color, background, icon }: TagProps) {
  return (
    <View style={[styles.tag, { backgroundColor: background }]}>
      {icon && <Icon icon={icon} size={12} color={color} fill={color} />}
      <Text numberOfLines={1} style={[styles.tagText, { color }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    maxWidth: '45%',
    gap: spacing.xxs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  tagText: {
    ...typography.tag,
    flexShrink: 1,
  },
  streakMarker: {
    backgroundColor: colors.streakSoft,
  },
  streakTime: {
    color: colors.streak,
  },
  list: {
    gap: spacing.sm + spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.md - spacing.xxs,
  },
  marker: {
    width: 52,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialMarker: {
    backgroundColor: colors.accentSoft,
  },
  time: {
    ...typography.marker,
    textAlign: 'center',
  },
  texts: {
    flex: 1,
    gap: spacing.xxs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
});
