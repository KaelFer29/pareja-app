import type { Database } from './database.types';
import { supabase } from './supabase';

type Tables = Database['public']['Tables'];

type CoupleTable = {
  [Name in keyof Tables]: Tables[Name]['Row'] extends { couple_id: string } ? Name : never;
}[keyof Tables];

type Change = {
  table: keyof Tables;
  event: '*' | 'INSERT' | 'UPDATE' | 'DELETE';
  filter?: string;
};

type Subscription<Row> = {
  name: string;
  changes: Change[];
  onChange: (row: Row) => void;
  onReady: () => void;
};

export function subscribeToChanges<Row extends object>({
  name,
  changes,
  onChange,
  onReady,
}: Subscription<Row>) {
  const channel = supabase.channel(name);
  for (const change of changes) {
    channel.on<Row>('postgres_changes', { schema: 'public', ...change }, (payload) =>
      onChange(payload.new as Row),
    );
  }
  channel.subscribe((status) => {
    if (status === 'SUBSCRIBED') onReady();
  });

  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToCoupleTables(
  name: string,
  coupleId: string,
  tables: CoupleTable[],
  onChange: () => void,
) {
  const filter = `couple_id=eq.${coupleId}`;
  const changes = tables.flatMap((table): Change[] => [
    { table, event: 'INSERT', filter },
    { table, event: 'UPDATE', filter },
    { table, event: 'DELETE' },
  ]);
  return subscribeToChanges({
    name: `${name}:${coupleId}`,
    changes,
    onChange,
    onReady: onChange,
  });
}
