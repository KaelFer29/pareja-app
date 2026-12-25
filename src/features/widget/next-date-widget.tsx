import { colors } from '@/shared/theme';
import { widgetRadius, widgetSpacing } from '@/shared/theme/widget';
import { formatDayWithoutYear } from '@/shared/utils/date';
import { formatDaysLeft } from '@/shared/utils/day-count';
import { formatYears } from '@/shared/utils/occurrence';

import { DateTile } from './date-tile';
import { openDate } from './links';
import type { WidgetNextDate } from './types';
import { WidgetChip } from './widget-chip';
import { WidgetRowMessage } from './widget-message';
import { TitleAndDetail, WidgetFrame } from './widget-ui';

const SLIM_HEIGHT = 90;
const SOON_DAYS = 7;

type NextDateWidgetProps = {
  next: WidgetNextDate | null;
  height: number;
};

export function NextDateWidget({ next, height }: NextDateWidgetProps) {
  if (!next) {
    return (
      <WidgetRowMessage
        title="Sin fechas próximas"
        description="Agrega fechas importantes en Pareja."
      />
    );
  }

  const slim = height < SLIM_HEIGHT;
  const isSoon = next.daysLeft <= SOON_DAYS;
  const day = formatDayWithoutYear(next.date);

  return (
    <WidgetFrame
      background="surface"
      action={openDate(next.id)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: slim ? widgetSpacing.md : widgetSpacing.xl,
        borderRadius: slim ? Math.min(height / 2, widgetRadius.frameSlim) : widgetRadius.frame,
      }}
    >
      <DateTile
        date={next.date}
        tone={next.daysLeft === 0 ? 'today' : 'special'}
        size={slim ? 'slim' : 'regular'}
      />
      <TitleAndDetail
        title={next.title}
        detail={[day, formatYears(next.years)].filter(Boolean).join(' · ')}
        marginRight={widgetSpacing.md}
      />
      <WidgetChip
        shape="pill"
        text={formatDaysLeft(next.daysLeft)}
        ink={isSoon ? colors.primaryText : colors.primary}
        fill={isSoon ? colors.primary : colors.primarySoft}
      />
    </WidgetFrame>
  );
}
