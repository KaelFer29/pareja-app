import type { ReactNode } from 'react';
import type { ClickActionProps } from 'react-native-android-widget';

import { widgetSpacing } from '@/shared/theme/widget';

import { WidgetFrame } from './widget-ui';

const MAX_IMAGE_SHARE = 0.36;

export function todosImageSize(width: number, height: number, reservedHeight = 0) {
  return Math.round(
    Math.min(height - widgetSpacing.xl * 2 - reservedHeight, width * MAX_IMAGE_SHARE),
  );
}

type TodosFrameProps = {
  action?: ClickActionProps;
  children: ReactNode;
};

export function TodosFrame({ action, children }: TodosFrameProps) {
  return (
    <WidgetFrame
      background="horizontal"
      action={action}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: widgetSpacing.xl,
        paddingLeft: widgetSpacing.md,
      }}
    >
      {children}
    </WidgetFrame>
  );
}
