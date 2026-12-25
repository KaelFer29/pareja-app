import { createElement, Fragment, type ReactNode } from 'react';
import { Pressable, type PressableProps } from 'react-native';

type Item = Record<string, unknown>;

type GridProps = {
  data: Item[];
  columns: number;
  keyExtractor: (item: Item, index: number) => string;
  renderItem: (info: { item: Item; index: number }) => ReactNode;
  onDragEnd?: (result: { data: Item[] }) => void;
};

function Grid({ data, columns, keyExtractor, renderItem, onDragEnd }: GridProps) {
  return createElement(
    'SortableGrid',
    { testID: 'sortable-grid', columns, onDragEnd },
    data.map((item, index) => (
      <Fragment key={keyExtractor(item, index)}>{renderItem({ item, index })}</Fragment>
    )),
  );
}

function Touchable({ onTap, ...props }: PressableProps & { onTap?: () => void }) {
  return <Pressable onPress={onTap} {...props} />;
}

export default { Grid, Touchable };
