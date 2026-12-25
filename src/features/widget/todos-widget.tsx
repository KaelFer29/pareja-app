import { CalmTodos } from './calm-todos';
import { PendingTodos } from './pending-todos';
import type { WidgetTodos } from './types';
import { WidgetMessage } from './widget-message';

type TodosWidgetProps = {
  data: WidgetTodos | null;
  width: number;
  height: number;
};

export function TodosWidget({ data, width, height }: TodosWidgetProps) {
  if (!data) {
    return <WidgetMessage title="Pendientes" description="Abre Pareja para ver sus pendientes." />;
  }
  const Layout = data.todos.length === 0 ? CalmTodos : PendingTodos;
  return <Layout data={data} width={width} height={height} />;
}
