import type { ReactNode } from 'react';
import {
  FlexWidget,
  TextWidget,
  type ClickActionProps,
  type ColorProp,
  type FlexWidgetStyle,
  type TextWidgetStyle,
} from 'react-native-android-widget';

import { colors } from '@/shared/theme';
import { widgetRadius, widgetSpacing, widgetTypography } from '@/shared/theme/widget';

export function color(value: string) {
  return value as ColorProp;
}

const PINK_TO_BROWN = { from: color(colors.primarySoft), to: color(colors.accentSoft) };

const BACKGROUNDS = {
  surface: { backgroundColor: color(colors.surface) },
  diagonal: { backgroundGradient: { ...PINK_TO_BROWN, orientation: 'TL_BR' } },
  horizontal: { backgroundGradient: { ...PINK_TO_BROWN, orientation: 'LEFT_RIGHT' } },
} as const;

type WidgetFrameProps = {
  background: keyof typeof BACKGROUNDS;
  action?: ClickActionProps;
  style?: FlexWidgetStyle;
  children: ReactNode;
};

export function WidgetFrame({ background, action, style, children }: WidgetFrameProps) {
  return (
    <FlexWidget
      {...action}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        borderRadius: widgetRadius.frame,
        ...BACKGROUNDS[background],
        ...style,
      }}
    >
      {children}
    </FlexWidget>
  );
}

export type WidgetTextVariant = keyof typeof widgetTypography;

type WidgetTextProps = {
  text: string;
  variant: WidgetTextVariant;
  ink?: string;
  lines?: number;
  style?: TextWidgetStyle;
};

export function WidgetText({ text, variant, ink = colors.text, lines, style }: WidgetTextProps) {
  return (
    <TextWidget
      text={text}
      {...(lines && { maxLines: lines, truncate: 'END' as const })}
      style={{ ...widgetTypography[variant], color: color(ink), ...style }}
    />
  );
}

type TitleAndDetailProps = {
  title: string;
  detail: string;
  titleVariant?: WidgetTextVariant;
  detailVariant?: WidgetTextVariant;
  marginRight?: number;
  children?: ReactNode;
};

export function TitleAndDetail({
  title,
  detail,
  titleVariant = 'title',
  detailVariant = 'body',
  marginRight,
  children,
}: TitleAndDetailProps) {
  return (
    <FlexWidget style={{ flex: 1, marginLeft: widgetSpacing.lg, marginRight }}>
      <WidgetText text={title} variant={titleVariant} lines={1} />
      <WidgetText text={detail} variant={detailVariant} ink={colors.textMuted} lines={1} />
      {children}
    </FlexWidget>
  );
}
