/** @jest-environment ./tests/support/phone-in-tokyo.js */
import { screen } from '@testing-library/react-native';
import type { WidgetInfo } from 'react-native-android-widget';
import { buildWidgetTree } from 'react-native-android-widget/src/api/build-widget-tree';

import PhotosScreen from '@/app/(app)/(tabs)/photos';
import PhotoScreen from '@/app/(app)/photos/[id]';
import { widgetRenderers } from '@/features/widget/render';

import { photoRow } from '../support/database';
import { arrangeDatabase } from '../support/fake-supabase';
import { renderScreen } from '../support/render-screen';

const LATE_IN_CHILE = '2026-12-01T01:30:00Z';
const DAY_IN_CHILE = /30 de noviembre/;

beforeEach(() => {
  arrangeDatabase((database) => {
    database.photos = [photoRow({ caption: null, created_at: LATE_IN_CHILE })];
  });
});

test('the phone is already in the next day', () => {
  expect(new Date(LATE_IN_CHILE).getDate()).toBe(1);
});

test('the album groups and names a photo by its day in Chile', async () => {
  await renderScreen(PhotosScreen);
  expect(screen.getByText('Noviembre de 2026')).toBeOnTheScreen();
  expect(screen.getByText(DAY_IN_CHILE)).toBeOnTheScreen();
});

test('an open photo without description shows its day in Chile', async () => {
  await renderScreen(PhotoScreen, { id: 'photo-beach' });
  expect(screen.getAllByText(DAY_IN_CHILE)).toHaveLength(2);
  expect(screen.queryByText(/1 de diciembre/)).toBeNull();
});

test('the widget shows the day in Chile', async () => {
  const size = { widgetName: 'LatestPhoto', widgetId: 1, width: 340, height: 180 } as WidgetInfo;
  const tree = buildWidgetTree(await widgetRenderers.LatestPhoto(size));
  expect(JSON.stringify(tree)).toMatch(DAY_IN_CHILE);
});
