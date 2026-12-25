import { FlexWidget } from 'react-native-android-widget';

import { colors } from '@/shared/theme';
import { widgetSpacing } from '@/shared/theme/widget';
import { formatTime } from '@/shared/utils/date';
import { formatDays, formatNearDay } from '@/shared/utils/day-count';
import { describeSpecial } from '@/shared/utils/occurrence';

import { DateTile } from './date-tile';
import { HeartsMark } from './hearts-mark';
import { OPEN_CALENDAR, OPEN_PET, openDate, openPlan } from './links';
import type { WidgetAgendaItem } from './types';
import { WidgetRowMessage } from './widget-message';
import { TitleAndDetail, WidgetFrame, WidgetText } from './widget-ui';

const ROW_HEIGHT = 46;
const HEADER_HEIGHT = 32;
const MAX_ROWS = 6;

export function plansThatFit(height: number) {
  const rows = Math.floor((height - HEADER_HEIGHT - widgetSpacing.md * 2) / ROW_HEIGHT);
  return Math.min(Math.max(rows, 1), MAX_ROWS);
}

function describeItem(item: WidgetAgendaItem) {
  if (item.kind !== 'plan') return describeSpecial(item.kind, item.years);
  if (item.outingStreak) return `🔥 Racha de ${formatDays(item.outingStreak)}`;
  if (!item.startTime) return 'Todo el día';
  return [item.startTime, item.endTime]
    .filter((time) => time !== null)
    .map(formatTime)
    .join(' a ');
}

function openItem({ kind, id }: WidgetAgendaItem) {
  if (kind === 'pet') return OPEN_PET;
  return kind === 'special' ? openDate(id) : openPlan(id);
}

function tileTone({ kind, daysLeft }: WidgetAgendaItem) {
  if (daysLeft === 0) return 'today';
  return kind === 'plan' ? 'plan' : 'special';
}

type UpcomingPlansWidgetProps = {
  items: WidgetAgendaItem[];
};

export function UpcomingPlansWidget({ items }: UpcomingPlansWidgetProps) {
  if (items.length === 0) {
    return (
      <WidgetRowMessage
        title="Sin planes próximos"
        description="Agrega un plan en el calendario."
      />
    );
  }

  return (
    <WidgetFrame
      background="surface"
      style={{ paddingHorizontal: widgetSpacing.xxl, paddingVertical: widgetSpacing.md }}
    >
      <FlexWidget
        {...OPEN_CALENDAR}
        style={{
          height: HEADER_HEIGHT,
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <HeartsMark width={22} cutColor={colors.surface} />
        <WidgetText
          text="Próximos planes"
          variant="heading"
          style={{ marginLeft: widgetSpacing.sm }}
        />
      </FlexWidget>
      {items.map((item) => (
        <PlanRow key={item.key} item={item} />
      ))}
    </WidgetFrame>
  );
}

function PlanRow({ item }: { item: WidgetAgendaItem }) {
  return (
    <FlexWidget
      {...openItem(item)}
      style={{
        height: ROW_HEIGHT,
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <DateTile date={item.date} tone={tileTone(item)} size="row" />
      <TitleAndDetail
        title={item.title}
        detail={`${formatNearDay(item.date, item.daysLeft)} · ${describeItem(item)}`}
        titleVariant="item"
        detailVariant="detail"
      />
    </FlexWidget>
  );
}
