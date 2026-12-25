import {
  FlexWidget,
  type ClickActionProps,
  type FlexWidgetStyle,
} from 'react-native-android-widget';

import { widgetChips } from '@/shared/theme/widget';

import { color, WidgetText, type WidgetTextVariant } from './widget-ui';

type ChipShape = keyof typeof widgetChips;

const LETTERS: Record<ChipShape, WidgetTextVariant> = {
  tag: 'tag',
  count: 'label',
  bubble: 'action',
  pill: 'label',
  button: 'action',
};

type WidgetChipProps = {
  shape: ChipShape;
  text: string;
  ink: string;
  fill: string;
  lines?: number;
  action?: ClickActionProps;
  style?: FlexWidgetStyle;
};

export function WidgetChip({ shape, text, ink, fill, lines, action, style }: WidgetChipProps) {
  return (
    <FlexWidget
      {...action}
      style={{ ...widgetChips[shape], backgroundColor: color(fill), ...style }}
    >
      <WidgetText text={text} variant={LETTERS[shape]} ink={ink} lines={lines} />
    </FlexWidget>
  );
}
