import { FlexWidget, TextWidget } from 'react-native-android-widget';

import { colors, fonts } from '@/shared/theme';
import { widgetSpacing } from '@/shared/theme/widget';
import { daysBetween, parseDay, startOfToday } from '@/shared/utils/date';

import { HeartsMark } from './hearts-mark';
import { OPEN_APP } from './links';
import type { WidgetCouple } from './types';
import { WidgetMessage } from './widget-message';
import { color, WidgetFrame, WidgetText } from './widget-ui';

const SMALLEST_NUMBER = 30;
const BIGGEST_NUMBER = 52;
const NUMBER_SHARE = 0.28;

type DaysTogetherWidgetProps = {
  couple: WidgetCouple | null;
  width: number;
};

export function DaysTogetherWidget({ couple, width }: DaysTogetherWidgetProps) {
  if (!couple) {
    return <WidgetMessage title="Pareja" description="Inicia sesión para ver sus días juntos." />;
  }

  if (!couple.startedOn) {
    return (
      <WidgetMessage title="¿Desde cuándo están juntos?" description="Elige la fecha en Pareja." />
    );
  }

  const days = daysBetween(parseDay(couple.startedOn), startOfToday());
  const numberSize = Math.round(width * NUMBER_SHARE);

  return (
    <WidgetFrame
      background="diagonal"
      action={OPEN_APP}
      style={{ padding: widgetSpacing.xxl, justifyContent: 'space-between' }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <WidgetText text="JUNTOS" variant="overline" ink={colors.textMuted} />
        <HeartsMark width={30} cutColor={colors.primarySoft} />
      </FlexWidget>
      <FlexWidget style={{ width: 'match_parent' }}>
        <TextWidget
          text={days.toLocaleString('es')}
          maxLines={1}
          style={{
            fontSize: Math.max(SMALLEST_NUMBER, Math.min(BIGGEST_NUMBER, numberSize)),
            fontFamily: fonts.extrabold,
            color: color(colors.accent),
          }}
        />
        <WidgetText
          text={days === 1 ? 'día juntos' : 'días juntos'}
          variant="title"
          ink={colors.primary}
        />
      </FlexWidget>
      <WidgetText
        text={`${couple.myName} y ${couple.partnerName}`}
        variant="body"
        ink={colors.textMuted}
        lines={1}
      />
    </WidgetFrame>
  );
}
