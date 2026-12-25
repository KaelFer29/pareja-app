import { FlexWidget } from 'react-native-android-widget';

import { colors } from '@/shared/theme';
import { widgetSpacing } from '@/shared/theme/widget';

import { OPEN_TODOS } from './links';
import type { WidgetTodo } from './types';
import { WidgetChip } from './widget-chip';
import { color, WidgetText } from './widget-ui';

export const TOGGLE_TODO_ACTION = 'TOGGLE_TODO';

const ROW_HEIGHT = 40;
const CHECK_SIZE = 22;
const CHECK_TOUCH_WIDTH = 32;

export function TodoItem({ todo, isFirst }: { todo: WidgetTodo; isFirst: boolean }) {
  return (
    <FlexWidget
      style={{
        height: ROW_HEIGHT,
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: isFirst ? 0 : 1,
        borderTopColor: color(colors.border),
      }}
    >
      <TodoCheck todo={todo} />
      <FlexWidget
        {...OPEN_TODOS}
        style={{ flex: 1, height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center' }}
      >
        <FlexWidget style={{ flex: 1, alignItems: 'center' }}>
          <WidgetText
            text={todo.content}
            variant="item"
            lines={1}
            style={{ textAlign: 'center' }}
          />
        </FlexWidget>
        {todo.due && (
          <WidgetChip
            shape="tag"
            text={todo.due.label}
            ink={todo.due.tone.strong}
            fill={todo.due.tone.soft}
            style={{ marginLeft: widgetSpacing.sm }}
          />
        )}
      </FlexWidget>
    </FlexWidget>
  );
}

function TodoCheck({ todo }: { todo: WidgetTodo }) {
  return (
    <FlexWidget
      clickAction={TOGGLE_TODO_ACTION}
      clickActionData={{ id: todo.id }}
      style={{
        width: CHECK_TOUCH_WIDTH,
        height: ROW_HEIGHT,
        alignItems: 'flex-start',
        justifyContent: 'center',
      }}
    >
      <FlexWidget
        style={{
          width: CHECK_SIZE,
          height: CHECK_SIZE,
          borderRadius: CHECK_SIZE / 2,
          borderWidth: 2,
          borderColor: color(todo.swatch.strong),
          backgroundColor: color(todo.swatch.soft),
        }}
      />
    </FlexWidget>
  );
}
