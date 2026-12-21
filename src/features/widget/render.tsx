import type { WidgetInfo } from 'react-native-android-widget';

import {
  getCoupleForWidget,
  getLatestPhotoForWidget,
  getNextDateForWidget,
  getPetForWidget,
  getTodosForWidget,
  getUpcomingAgendaForWidget,
} from './api';
import { DaysTogetherWidget } from './days-together-widget';
import { LatestPhotoWidget } from './latest-photo-widget';
import { WIDGET_NAMES, type WidgetName } from './names';
import { NextDateWidget } from './next-date-widget';
import { PetWidget } from './pet-widget';
import { TodosWidget } from './todos-widget';
import { PLAN_ROW_HEIGHT, PLANS_HEADER_HEIGHT, UpcomingPlansWidget } from './upcoming-plans-widget';

export type WidgetRenderer = (info: WidgetInfo) => Promise<React.JSX.Element>;

export const widgetRenderers: Record<WidgetName, WidgetRenderer> = {
  [WIDGET_NAMES.latestPhoto]: async ({ width, height }) => {
    const photo = await getLatestPhotoForWidget();
    return <LatestPhotoWidget photo={photo} width={width} height={height} />;
  },
  [WIDGET_NAMES.daysTogether]: async ({ width }) => {
    const couple = await getCoupleForWidget();
    return <DaysTogetherWidget couple={couple} width={width} />;
  },
  [WIDGET_NAMES.nextDate]: async ({ height }) => {
    const next = await getNextDateForWidget();
    return <NextDateWidget next={next} height={height} />;
  },
  [WIDGET_NAMES.pet]: async ({ width, height }) => {
    const pet = await getPetForWidget();
    return <PetWidget pet={pet} width={width} height={height} />;
  },
  [WIDGET_NAMES.upcomingPlans]: async ({ height }) => {
    const rows = Math.min(
      Math.max(Math.floor((height - PLANS_HEADER_HEIGHT) / PLAN_ROW_HEIGHT), 1),
      6,
    );
    const items = await getUpcomingAgendaForWidget(rows);
    return <UpcomingPlansWidget items={items} />;
  },
  [WIDGET_NAMES.todos]: async ({ width, height }) => {
    const data = await getTodosForWidget();
    return <TodosWidget data={data} width={width} height={height} />;
  },
};

export function isWidgetName(name: string): name is WidgetName {
  return name in widgetRenderers;
}
