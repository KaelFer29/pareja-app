import { FlexWidget, ImageWidget, TextWidget } from 'react-native-android-widget';

import { petTodoArt } from '@/shared/lib/pet-art';
import { colors } from '@/shared/theme';
import { widgetSpacing, widgetTypography } from '@/shared/theme/widget';

import { OPEN_NEW_TODO, OPEN_TODOS } from './links';
import { TodosFrame, todosImageSize } from './todos-frame';
import type { WidgetTodos } from './types';
import { WidgetChip } from './widget-chip';
import { color, WidgetText } from './widget-ui';

type CalmTodosProps = {
  data: WidgetTodos;
  width: number;
  height: number;
};

function celebrate(doneThisMonth: number) {
  return `Este mes tacharon ${doneThisMonth} ${doneThisMonth === 1 ? 'pendiente' : 'pendientes'}.`;
}

export function CalmTodos({ data, width, height }: CalmTodosProps) {
  const allDone = data.doneThisMonth > 0;
  const imageSize = todosImageSize(width, height);

  return (
    <TodosFrame action={OPEN_TODOS}>
      <ImageWidget
        image={petTodoArt(data.stage, false)}
        imageWidth={imageSize}
        imageHeight={imageSize}
      />
      <FlexWidget style={{ flex: 1, marginLeft: widgetSpacing.md, alignItems: 'center' }}>
        <TextWidget
          text={allDone ? '¡Todo listo!' : '¿Anotamos algo?'}
          maxLines={1}
          style={{ ...widgetTypography.heading, color: color(colors.primaryPressed) }}
        />
        <FlexWidget
          style={{
            width: 'match_parent',
            height: 1,
            marginVertical: widgetSpacing.md,
            backgroundColor: color(colors.border),
          }}
        />
        <WidgetText
          text={allDone ? celebrate(data.doneThisMonth) : 'Anoten lo que tienen por hacer.'}
          variant="body"
          ink={colors.textMuted}
          lines={2}
          style={{ textAlign: 'center' }}
        />
        <WidgetChip
          shape="button"
          text="+ Agregar pendiente"
          ink={colors.primaryText}
          fill={colors.primary}
          action={OPEN_NEW_TODO}
          style={{ marginTop: widgetSpacing.md }}
        />
      </FlexWidget>
    </TodosFrame>
  );
}
