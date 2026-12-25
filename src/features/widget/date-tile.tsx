import { FlexWidget } from 'react-native-android-widget';

import { colors } from '@/shared/theme';
import { widgetRadius } from '@/shared/theme/widget';
import { formatMonthShort } from '@/shared/utils/date';

import { color, WidgetText, type WidgetTextVariant } from './widget-ui';

type TileSize = {
  side: number;
  borderRadius: number;
  month: WidgetTextVariant;
  day: WidgetTextVariant;
};

const SLIM_SIDE = 34;

const SIZES = {
  row: { side: 38, borderRadius: widgetRadius.tile, month: 'month', day: 'day' },
  slim: { side: SLIM_SIDE, borderRadius: SLIM_SIDE / 2, month: 'month', day: 'daySmall' },
  regular: { side: 42, borderRadius: widgetRadius.tileLarge, month: 'monthLarge', day: 'dayLarge' },
} as const satisfies Record<string, TileSize>;

const TONES = {
  today: { fill: colors.primary, month: colors.primaryText, day: colors.primaryText },
  special: { fill: colors.accentSoft, month: colors.primary, day: colors.accent },
  plan: { fill: colors.primarySoft, month: colors.primary, day: colors.text },
};

type DateTileProps = {
  date: Date;
  tone: keyof typeof TONES;
  size: keyof typeof SIZES;
};

export function DateTile({ date, tone, size }: DateTileProps) {
  const { side, borderRadius, month, day } = SIZES[size];
  const inks = TONES[tone];

  return (
    <FlexWidget
      style={{
        width: side,
        height: side,
        borderRadius,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: color(inks.fill),
      }}
    >
      <WidgetText text={formatMonthShort(date)} variant={month} ink={inks.month} />
      <WidgetText text={String(date.getDate())} variant={day} ink={inks.day} />
    </FlexWidget>
  );
}
