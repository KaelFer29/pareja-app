import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { isWidgetName, widgetRenderers, type WidgetRenderer } from './render';

async function renderIfLoaded(
  render: WidgetRenderer,
  { widgetInfo, renderWidget }: WidgetTaskHandlerProps,
) {
  try {
    renderWidget(await render(widgetInfo));
  } catch {
    return;
  }
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetInfo, widgetAction } = props;
  if (!isWidgetName(widgetInfo.widgetName)) return;

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED':
      await renderIfLoaded(widgetRenderers[widgetInfo.widgetName], props);
      break;
    default:
      break;
  }
}
