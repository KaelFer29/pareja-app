import { FlexWidget, ImageWidget, ListWidget, TextWidget } from 'react-native-android-widget';

import { petTodoArt } from '@/shared/lib/pet-art';
import { colors, fonts } from '@/shared/theme';

import type { WidgetTodo, WidgetTodos } from './types';
import { color, WIDGET_RADIUS, WidgetMessage } from './widget-ui';

export const TOGGLE_TODO_ACTION = 'TOGGLE_TODO';

const TODOS_URI = 'pareja://todos';
const NEW_TODO_URI = 'pareja://todos/new';
const PADDING = 12;
const BUBBLE_HEIGHT = 24;
const ROW_HEIGHT = 40;
const CHECK_SIZE = 22;
const CHECK_TOUCH_WIDTH = 32;
const CARD_RADIUS = 18;
const CARD_PADDING = 8;
const MAX_IMAGE_SHARE = 0.36;

const background = {
  from: color(colors.primarySoft),
  to: color(colors.accentSoft),
  orientation: 'LEFT_RIGHT',
} as const;

type TodosWidgetProps = {
  data: WidgetTodos | null;
  width: number;
  height: number;
};

function headline(total: number) {
  return total === 1 ? '¡Les queda 1!' : `¡Les quedan ${total}!`;
}

function TodoItem({ todo, first }: { todo: WidgetTodo; first: boolean }) {
  return (
    <FlexWidget
      style={{
        height: ROW_HEIGHT,
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: first ? 0 : 1,
        borderTopColor: color(colors.border),
      }}
    >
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
      <FlexWidget
        clickAction="OPEN_URI"
        clickActionData={{ uri: TODOS_URI }}
        style={{ flex: 1, height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center' }}
      >
        <FlexWidget style={{ flex: 1, alignItems: 'center' }}>
          <TextWidget
            text={todo.content}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 13,
              fontFamily: fonts.bold,
              color: color(colors.text),
              textAlign: 'center',
            }}
          />
        </FlexWidget>
        {todo.due && (
          <FlexWidget
            style={{
              marginLeft: 6,
              paddingHorizontal: 5,
              paddingVertical: 2,
              borderRadius: 8,
              backgroundColor: color(todo.due.tone.soft),
            }}
          >
            <TextWidget
              text={todo.due.label}
              style={{
                fontSize: 10,
                fontFamily: fonts.extrabold,
                color: color(todo.due.tone.strong),
              }}
            />
          </FlexWidget>
        )}
      </FlexWidget>
    </FlexWidget>
  );
}

function PendingTodos({ data, width, height }: TodosWidgetProps & { data: WidgetTodos }) {
  const imageSize = Math.round(
    Math.min(height - PADDING * 2 - BUBBLE_HEIGHT, width * MAX_IMAGE_SHARE),
  );

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        padding: PADDING,
        paddingLeft: PADDING - 4,
        borderRadius: WIDGET_RADIUS,
        backgroundGradient: background,
      }}
    >
      <FlexWidget
        clickAction="OPEN_URI"
        clickActionData={{ uri: TODOS_URI }}
        style={{ width: imageSize, alignItems: 'center' }}
      >
        <FlexWidget
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 12,
            backgroundColor: color(colors.surface),
          }}
        >
          <TextWidget
            text={headline(data.total)}
            maxLines={1}
            truncate="END"
            style={{
              fontSize: 12,
              fontFamily: fonts.extrabold,
              color: color(colors.primaryPressed),
            }}
          />
        </FlexWidget>
        <ImageWidget
          image={petTodoArt(data.stage, true)}
          imageWidth={imageSize}
          imageHeight={imageSize}
          style={{ marginTop: 2 }}
        />
      </FlexWidget>
      <FlexWidget
        style={{
          flex: 1,
          height: 'match_parent',
          marginLeft: 8,
          padding: CARD_PADDING,
          borderRadius: CARD_RADIUS,
          backgroundColor: color(colors.surface),
        }}
      >
        <ListWidget style={{ height: 'match_parent', width: 'match_parent' }}>
          {data.todos.map((todo, index) => (
            <TodoItem key={todo.id} todo={todo} first={index === 0} />
          ))}
        </ListWidget>
      </FlexWidget>
    </FlexWidget>
  );
}

function CalmTodos({ data, width, height }: TodosWidgetProps & { data: WidgetTodos }) {
  const allDone = data.doneThisMonth > 0;
  const imageSize = Math.round(Math.min(height - PADDING * 2, width * MAX_IMAGE_SHARE));
  const message = allDone
    ? `Este mes tacharon ${data.doneThisMonth} ${data.doneThisMonth === 1 ? 'pendiente' : 'pendientes'}.`
    : 'Anoten lo que tienen por hacer.';

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: TODOS_URI }}
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        padding: PADDING,
        paddingLeft: PADDING - 4,
        borderRadius: WIDGET_RADIUS,
        backgroundGradient: background,
      }}
    >
      <ImageWidget
        image={petTodoArt(data.stage, false)}
        imageWidth={imageSize}
        imageHeight={imageSize}
      />
      <FlexWidget style={{ flex: 1, marginLeft: 8, alignItems: 'center' }}>
        <TextWidget
          text={allDone ? '¡Todo listo!' : '¿Anotamos algo?'}
          maxLines={1}
          style={{ fontSize: 14, fontFamily: fonts.extrabold, color: color(colors.primaryPressed) }}
        />
        <FlexWidget
          style={{
            width: 'match_parent',
            height: 1,
            marginVertical: 8,
            backgroundColor: color(colors.border),
          }}
        />
        <TextWidget
          text={message}
          maxLines={2}
          truncate="END"
          style={{
            fontSize: 12,
            fontFamily: fonts.semibold,
            color: color(colors.textMuted),
            textAlign: 'center',
          }}
        />
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: NEW_TODO_URI }}
          style={{
            marginTop: 8,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 16,
            backgroundColor: color(colors.primary),
          }}
        >
          <TextWidget
            text="+ Agregar pendiente"
            style={{ fontSize: 12, fontFamily: fonts.extrabold, color: color(colors.primaryText) }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}

export function TodosWidget({ data, width, height }: TodosWidgetProps) {
  if (!data) {
    return <WidgetMessage title="Pendientes" description="Abre Pareja para ver sus pendientes." />;
  }

  if (data.todos.length === 0) {
    return <CalmTodos data={data} width={width} height={height} />;
  }

  return <PendingTodos data={data} width={width} height={height} />;
}
