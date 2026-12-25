import { WIDGET_NAMES } from '@/features/widget/names';

import app from '../../app.json';

type PluginEntry = string | [name: string, options: { widgets?: unknown }];

function widgetsOf(plugin: string) {
  const entry = (app.expo.plugins as PluginEntry[]).find(([name]) => name === plugin);
  return entry?.[1] as { widgets: { name: string }[] };
}

test('every widget is registered in app.json, so the phone offers it', () => {
  const registered = widgetsOf('react-native-android-widget').widgets.map(({ name }) => name);
  expect(registered.sort()).toEqual(Object.values(WIDGET_NAMES).sort());
});
