import { FlexWidget, ImageWidget, OverlapWidget } from 'react-native-android-widget';

import { colors } from '@/shared/theme';
import { widgetRadius, widgetSpacing } from '@/shared/theme/widget';
import { formatDayWithoutYear, toChileDate } from '@/shared/utils/date';

import { HeartsMark } from './hearts-mark';
import { openPhoto } from './links';
import type { WidgetPhoto } from './types';
import { CompactWidgetMessage, WidgetMessage } from './widget-message';
import { color, WidgetText } from './widget-ui';

const COMPACT_SIDE = 150;

type LatestPhotoWidgetProps = {
  photo: WidgetPhoto | null;
  width: number;
  height: number;
};

export function LatestPhotoWidget({ photo, width, height }: LatestPhotoWidgetProps) {
  const compact = Math.min(width, height) < COMPACT_SIDE;

  if (!photo) {
    const title = 'Aún no hay fotos';
    if (compact) return <CompactWidgetMessage title={title} />;
    return <WidgetMessage title={title} description="Comparte la primera desde Pareja." />;
  }

  return (
    <OverlapWidget
      {...openPhoto(photo.id)}
      style={{ height: 'match_parent', width: 'match_parent', borderRadius: widgetRadius.frame }}
    >
      <ImageWidget
        image={photo.url as `https:${string}`}
        imageWidth={width}
        imageHeight={height}
        resizeMode="cover"
        radius={widgetRadius.frame}
      />
      <FlexWidget
        style={{ height: 'match_parent', width: 'match_parent', justifyContent: 'space-between' }}
      >
        <HeartsCorner compact={compact} />
        <PhotoCaption photo={photo} compact={compact} />
      </FlexWidget>
    </OverlapWidget>
  );
}

function HeartsCorner({ compact }: { compact: boolean }) {
  const side = compact ? 24 : 30;

  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        alignItems: 'flex-end',
        padding: compact ? widgetSpacing.md : widgetSpacing.lg,
      }}
    >
      <FlexWidget
        style={{
          width: side,
          height: side,
          borderRadius: side / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color(colors.surface),
        }}
      >
        <HeartsMark width={side * 0.72} height={side * 0.56} cutColor={colors.surface} />
      </FlexWidget>
    </FlexWidget>
  );
}

function PhotoCaption({ photo, compact }: { photo: WidgetPhoto; compact: boolean }) {
  const caption = compact ? null : photo.caption;
  const day = formatDayWithoutYear(toChileDate(photo.createdAt));

  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        paddingTop: compact ? widgetSpacing.fadeCompact : widgetSpacing.fade,
        paddingBottom: compact ? widgetSpacing.captionCompact : widgetSpacing.xl,
        paddingHorizontal: compact ? widgetSpacing.lg : widgetSpacing.xxl,
        borderBottomLeftRadius: widgetRadius.frame,
        borderBottomRightRadius: widgetRadius.frame,
        backgroundGradient: {
          from: color(colors.photoFadeStart),
          to: color(colors.photoFadeEnd),
          orientation: 'TOP_BOTTOM',
        },
      }}
    >
      {caption && <WidgetText text={caption} variant="title" ink={colors.primaryText} lines={2} />}
      <WidgetText
        text={[photo.authorName, day].filter(Boolean).join(' · ')}
        variant="detail"
        ink={colors.photoMeta}
        lines={1}
        style={{ marginTop: caption ? widgetSpacing.xxs : 0 }}
      />
    </FlexWidget>
  );
}
