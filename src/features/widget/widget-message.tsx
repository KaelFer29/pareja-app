import { colors } from '@/shared/theme';
import { widgetSpacing } from '@/shared/theme/widget';

import { HeartsMark } from './hearts-mark';
import { OPEN_APP } from './links';
import { TitleAndDetail, WidgetFrame, WidgetText } from './widget-ui';

type WidgetMessageProps = {
  title: string;
  description: string;
};

export function WidgetRowMessage({ title, description }: WidgetMessageProps) {
  return (
    <WidgetFrame
      background="horizontal"
      action={OPEN_APP}
      style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: widgetSpacing.xxl }}
    >
      <HeartsMark width={36} cutColor={colors.primarySoft} />
      <TitleAndDetail title={title} detail={description} />
    </WidgetFrame>
  );
}

export function WidgetMessage({ title, description }: WidgetMessageProps) {
  return (
    <WidgetFrame
      background="diagonal"
      action={OPEN_APP}
      style={{ alignItems: 'center', justifyContent: 'center', padding: widgetSpacing.message }}
    >
      <HeartsMark width={44} cutColor={colors.primarySoft} />
      <WidgetText
        text={title}
        variant="title"
        lines={2}
        style={{ marginTop: widgetSpacing.lg, textAlign: 'center' }}
      />
      <WidgetText
        text={description}
        variant="body"
        ink={colors.textMuted}
        lines={2}
        style={{ marginTop: widgetSpacing.xxs, textAlign: 'center' }}
      />
    </WidgetFrame>
  );
}

export function CompactWidgetMessage({ title }: { title: string }) {
  return (
    <WidgetFrame
      background="diagonal"
      action={OPEN_APP}
      style={{ alignItems: 'center', justifyContent: 'center', padding: widgetSpacing.lg }}
    >
      <HeartsMark width={36} cutColor={colors.primarySoft} />
      <WidgetText
        text={title}
        variant="item"
        lines={2}
        style={{ marginTop: widgetSpacing.sm, textAlign: 'center' }}
      />
    </WidgetFrame>
  );
}
