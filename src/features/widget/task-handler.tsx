import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { completeTodoFromWidget } from './todos-api';
import { isWidgetName, widgetRenderers, type WidgetRenderer } from './render';
import { TOGGLE_TODO_ACTION } from './todo-item';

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

async function completeTodoAndRender(props: WidgetTaskHandlerProps, render: WidgetRenderer) {
  const id = props.clickActionData?.id;
  if (typeof id !== 'string') return;
  await completeTodoFromWidget(id).catch(() => undefined);
  await renderIfLoaded(render, props);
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
    case 'WIDGET_CLICK':
      if (props.clickAction === TOGGLE_TODO_ACTION) {
        await completeTodoAndRender(props, widgetRenderers[widgetInfo.widgetName]);
      }
      break;
    default:
      break;
  }
}
