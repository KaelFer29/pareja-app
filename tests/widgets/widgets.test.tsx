import type { WidgetInfo, WidgetTaskHandlerProps } from 'react-native-android-widget';
import { buildWidgetTree } from 'react-native-android-widget/src/api/build-widget-tree';

import { WIDGET_NAMES, type WidgetName } from '@/features/widget/names';
import { widgetRenderers } from '@/features/widget/render';
import { widgetTaskHandler } from '@/features/widget/task-handler';

import { MY_ID, petRow, todoRow, type FakeDatabase } from '../support/database';
import { arrangeDatabase, failNext, recordedCalls, signedOut } from '../support/fake-supabase';

const SIZES = [
  { width: 160, height: 80 },
  { width: 340, height: 180 },
  { width: 340, height: 340 },
];

function widgetInfo(widgetName: string, size = SIZES[1]) {
  return { widgetName, widgetId: 1, ...size } as WidgetInfo;
}

async function draw(name: WidgetName, size = SIZES[1]) {
  return buildWidgetTree(await widgetRenderers[name](widgetInfo(name, size)));
}

function emptyCouple(database: FakeDatabase) {
  Object.assign(database.couples[0], { started_on: null });
  for (const table of ['events', 'important_dates', 'pets', 'photos', 'todos']) {
    database[table] = [];
  }
}

const names = Object.values(WIDGET_NAMES);

describe.each(names)('%s', (name) => {
  test.each(SIZES)('fits $width x $height', async (size) => {
    expect(await draw(name, size)).toMatchSnapshot();
  });

  test('has something to say to a couple that just started', async () => {
    arrangeDatabase(emptyCouple);
    expect(await draw(name)).toMatchSnapshot();
  });

  test('has something to say without a session', async () => {
    signedOut();
    expect(await draw(name)).toMatchSnapshot();
  });
});

describe('details', () => {
  test('a date that is today stands out', async () => {
    jest.setSystemTime(new Date('2027-02-14T12:00:00-03:00'));
    expect(await draw('NextDate')).toMatchSnapshot();
    expect(await draw('DaysTogether')).toMatchSnapshot();
  });

  test('a grown pet out of season that nobody cared for', async () => {
    jest.setSystemTime(new Date('2026-08-20T15:00:00-04:00'));
    arrangeDatabase((database) => {
      database.pets = [
        petRow({ xp: 900, last_care_on: '2026-08-19', updated_at: '2026-08-20T01:00:00Z' }),
      ];
    });
    expect(await draw('Pet', SIZES[0])).toMatchSnapshot();
    expect(await draw('Pet')).toMatchSnapshot();
  });

  test('the pet wears its New Year dress until the year ends', async () => {
    jest.setSystemTime(new Date('2026-12-31T15:00:00-03:00'));
    expect(JSON.stringify(await draw('Pet'))).toContain('assets/pet/new-year/puppy-');
    jest.setSystemTime(new Date('2027-01-01T15:00:00-03:00'));
    expect(JSON.stringify(await draw('Pet'))).toContain('assets/pet/puppy-');
  });

  test('a photo without description shows its day', async () => {
    arrangeDatabase((database) => {
      database.photos = [{ ...database.photos[1], uploaded_by: null }];
    });
    expect(await draw('LatestPhoto')).toMatchSnapshot();
  });

  test('a finished list celebrates what was done this month', async () => {
    arrangeDatabase((database) => {
      database.todos = [
        todoRow({ done: true, done_at: '2026-12-15T20:00:00Z', done_by: MY_ID }),
        todoRow({ id: 'todo-old', done: true, done_at: '2026-10-15T20:00:00Z', done_by: MY_ID }),
      ];
    });
    expect(await draw('Todos')).toMatchSnapshot();
  });

  test('asks the server only for what it shows', async () => {
    for (const name of names) await draw(name);
    expect(recordedCalls()).toMatchSnapshot();
  });
});

describe('background task', () => {
  function task(props: Partial<WidgetTaskHandlerProps>) {
    const renderWidget = jest.fn();
    const handled = widgetTaskHandler({
      widgetInfo: widgetInfo('Todos'),
      renderWidget,
      ...props,
    } as WidgetTaskHandlerProps);
    return handled.then(() => renderWidget);
  }

  test.each(['WIDGET_ADDED', 'WIDGET_UPDATE', 'WIDGET_RESIZED'] as const)(
    '%s draws the widget',
    async (widgetAction) => {
      expect(await task({ widgetAction })).toHaveBeenCalledTimes(1);
    },
  );

  test('a check marks the todo as done and draws again', async () => {
    const renderWidget = await task({
      widgetAction: 'WIDGET_CLICK',
      clickAction: 'TOGGLE_TODO',
      clickActionData: { id: 'todo-bill' },
    });
    expect(recordedCalls('todos.update')).toMatchSnapshot();
    expect(renderWidget).toHaveBeenCalledTimes(1);
  });

  test('a check without a todo does nothing', async () => {
    const renderWidget = await task({ widgetAction: 'WIDGET_CLICK', clickAction: 'TOGGLE_TODO' });
    expect(recordedCalls()).toEqual([]);
    expect(renderWidget).not.toHaveBeenCalled();
  });

  test('keeps the last drawing when the data could not be loaded', async () => {
    failNext('couple_members');
    expect(await task({ widgetAction: 'WIDGET_UPDATE' })).not.toHaveBeenCalled();
  });

  test('ignores other actions and other widgets', async () => {
    expect(await task({ widgetAction: 'WIDGET_DELETED' })).not.toHaveBeenCalled();
    expect(
      await task({ widgetAction: 'WIDGET_UPDATE', widgetInfo: widgetInfo('Unknown') }),
    ).not.toHaveBeenCalled();
  });
});
