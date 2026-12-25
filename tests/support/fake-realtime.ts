import type { Row } from './database';

export type ChangeFilter = { event: string; schema: string; table: string; filter?: string };

type Listener = { filter: ChangeFilter; notify: (payload: { new: Row }) => void };

type StatusListener = (status: string) => void;

class FakeChannel {
  readonly listeners: Listener[] = [];
  onStatus: StatusListener | null = null;

  constructor(readonly name: string) {}

  on(_kind: string, filter: ChangeFilter, notify: Listener['notify']) {
    this.listeners.push({ filter, notify });
    return this;
  }

  subscribe(onStatus?: StatusListener) {
    this.onStatus = onStatus ?? null;
    return this;
  }
}

const PRIMARY_KEYS: Record<string, string> = { pets: 'couple_id' };

function arrives({ event, filter, table }: ChangeFilter, change: string) {
  if (event !== '*' && event !== change) return false;
  if (change !== 'DELETE' || !filter) return true;
  return filter.startsWith(`${PRIMARY_KEYS[table] ?? 'id'}=`);
}

export class FakeRealtime {
  private channels: FakeChannel[] = [];

  reset() {
    this.channels = [];
  }

  channel(name: string) {
    const channel = new FakeChannel(name);
    this.channels.push(channel);
    return channel;
  }

  remove(channel: unknown) {
    this.channels = this.channels.filter((item) => item !== channel);
  }

  names() {
    return this.channels.map((channel) => channel.name);
  }

  confirmSubscriptions() {
    this.channels.forEach((channel) => channel.onStatus?.('SUBSCRIBED'));
  }

  emit(table: string, change: 'INSERT' | 'UPDATE' | 'DELETE', row: Row = {}) {
    for (const channel of this.channels) {
      for (const { filter, notify } of channel.listeners) {
        if (filter.table === table && arrives(filter, change)) notify({ new: row });
      }
    }
  }
}
