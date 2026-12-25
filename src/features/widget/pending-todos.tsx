import { FlexWidget, ImageWidget, ListWidget } from 'react-native-android-widget';

import { petTodoArt } from '@/shared/lib/pet-art';
import { colors } from '@/shared/theme';
import { widgetRadius, widgetSpacing } from '@/shared/theme/widget';

import { OPEN_TODOS } from './links';
import { TodoItem } from './todo-item';
import { TodosFrame, todosImageSize } from './todos-frame';
import type { WidgetTodos } from './types';
import { WidgetChip } from './widget-chip';
import { color } from './widget-ui';

const BUBBLE_HEIGHT = 24;

type PendingTodosProps = {
  data: WidgetTodos;
  width: number;
  height: number;
};

export function PendingTodos({ data, width, height }: PendingTodosProps) {
  const imageSize = todosImageSize(width, height, BUBBLE_HEIGHT);

  return (
    <TodosFrame>
      <FlexWidget {...OPEN_TODOS} style={{ width: imageSize, alignItems: 'center' }}>
        <WidgetChip
          shape="bubble"
          text={data.total === 1 ? '¡Les queda 1!' : `¡Les quedan ${data.total}!`}
          ink={colors.primaryPressed}
          fill={colors.surface}
          lines={1}
        />
        <ImageWidget
          image={petTodoArt(data.stage, true)}
          imageWidth={imageSize}
          imageHeight={imageSize}
          style={{ marginTop: widgetSpacing.xxs }}
        />
      </FlexWidget>
      <FlexWidget
        style={{
          flex: 1,
          height: 'match_parent',
          marginLeft: widgetSpacing.md,
          padding: widgetSpacing.md,
          borderRadius: widgetRadius.card,
          backgroundColor: color(colors.surface),
        }}
      >
        <ListWidget style={{ height: 'match_parent', width: 'match_parent' }}>
          {data.todos.map((todo, index) => (
            <TodoItem key={todo.id} todo={todo} isFirst={index === 0} />
          ))}
        </ListWidget>
      </FlexWidget>
    </TodosFrame>
  );
}
