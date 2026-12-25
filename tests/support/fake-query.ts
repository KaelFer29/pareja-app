import { MY_ID, NOW, type FakeDatabase, type Row } from './database';

type QueryResult = { data: unknown; error: Error | null; count: number | null };

type Respond = (
  call: string,
  succeed: () => QueryResult,
  fail: (error: Error) => QueryResult,
) => Promise<QueryResult>;

type OrderOptions = { ascending?: boolean; nullsFirst?: boolean };

type Order = Required<OrderOptions> & { column: string };

type Write = { kind: 'insert' | 'update' | 'delete'; columns: Row };

const NEW_ROW_DEFAULTS: Row = {
  created_at: NOW.toISOString(),
  updated_at: NOW.toISOString(),
  author_id: MY_ID,
  created_by: MY_ID,
  sender_id: MY_ID,
  uploaded_by: MY_ID,
  user_id: MY_ID,
  pinned: false,
  position: 0,
  done: false,
  done_at: null,
  done_by: null,
};

function compareValues(a: unknown, b: unknown) {
  if (a === b) return 0;
  return String(a) < String(b) ? -1 : 1;
}

function compareRows(a: Row, b: Row, { column, ascending, nullsFirst }: Order) {
  const left = a[column] ?? null;
  const right = b[column] ?? null;
  if (left === null || right === null) {
    if (left === right) return 0;
    return (left === null) === nullsFirst ? -1 : 1;
  }
  return ascending ? compareValues(left, right) : compareValues(right, left);
}

export class FakeQuery implements PromiseLike<QueryResult> {
  private steps: string[] = [];
  private filters: ((row: Row) => boolean)[] = [];
  private orders: Order[] = [];
  private maximum = Infinity;
  private isSingle = false;
  private isHead = false;
  private write: Write | null = null;

  constructor(
    private readonly table: string,
    private readonly database: FakeDatabase,
    private readonly respond: Respond,
  ) {}

  select(columns?: string, options?: { count?: string; head?: boolean }) {
    this.isHead = options?.head ?? false;
    return this.step('select', columns, options);
  }

  insert(columns: Row) {
    this.write = { kind: 'insert', columns };
    return this.step('insert', columns);
  }

  update(columns: Row) {
    this.write = { kind: 'update', columns };
    return this.step('update', columns);
  }

  delete() {
    this.write = { kind: 'delete', columns: {} };
    return this.step('delete');
  }

  eq(column: string, value: unknown) {
    return this.filter('eq', column, value, (current) => current === value);
  }

  neq(column: string, value: unknown) {
    return this.filter('neq', column, value, (current) => current !== value);
  }

  gte(column: string, value: string) {
    return this.filter('gte', column, value, (current) => String(current ?? '') >= value);
  }

  lt(column: string, value: string) {
    return this.filter('lt', column, value, (current) => String(current ?? '') < value);
  }

  lte(column: string, value: string) {
    return this.filter('lte', column, value, (current) => String(current ?? '') <= value);
  }

  or(expression: string) {
    return this.step('or', expression);
  }

  order(column: string, options: OrderOptions = {}) {
    const ascending = options.ascending ?? true;
    this.orders.push({ column, ascending, nullsFirst: options.nullsFirst ?? !ascending });
    return this.step('order', column, Object.keys(options).length > 0 ? options : undefined);
  }

  limit(maximum: number) {
    this.maximum = maximum;
    return this.step('limit', maximum);
  }

  single() {
    this.isSingle = true;
    return this.step('single');
  }

  maybeSingle() {
    this.isSingle = true;
    return this.step('maybeSingle');
  }

  then<Fulfilled = QueryResult, Rejected = never>(
    onFulfilled?: ((result: QueryResult) => Fulfilled | PromiseLike<Fulfilled>) | null,
    onRejected?: ((reason: unknown) => Rejected | PromiseLike<Rejected>) | null,
  ): PromiseLike<Fulfilled | Rejected> {
    return this.respond(
      `${this.table}.${this.steps.join('.')}`,
      () => this.run(),
      (error) => ({ data: null, error, count: null }),
    ).then(onFulfilled, onRejected);
  }

  private step(name: string, ...options: unknown[]) {
    const described = options
      .filter((option) => option !== undefined)
      .map((option) => JSON.stringify(option));
    this.steps.push(`${name}(${described.join(', ')})`);
    return this;
  }

  private filter(
    name: string,
    column: string,
    value: unknown,
    matches: (current: unknown) => boolean,
  ) {
    this.filters.push((row) => !(column in row) || matches(row[column]));
    return this.step(name, column, value);
  }

  private run(): QueryResult {
    const rows = this.write ? this.applyWrite(this.write) : this.readRows();
    const visible = rows.slice(0, this.maximum);
    if (this.isHead) return { data: null, error: null, count: rows.length };
    return {
      data: this.isSingle ? (visible[0] ?? null) : visible,
      error: null,
      count: rows.length,
    };
  }

  private readRows() {
    const rows = (this.database[this.table] ?? []).filter((row) =>
      this.filters.every((matches) => matches(row)),
    );
    return rows
      .map((row) => ({ ...row }))
      .sort((a, b) => {
        for (const order of this.orders) {
          const result = compareRows(a, b, order);
          if (result !== 0) return result;
        }
        return 0;
      });
  }

  private applyWrite({ kind, columns }: Write) {
    const table = (this.database[this.table] ??= []);
    if (kind === 'insert') {
      const row = { ...NEW_ROW_DEFAULTS, id: `new-${this.table}`, ...columns };
      table.push(row);
      return [{ ...row }];
    }

    const matched = table.filter((row) => this.filters.every((matches) => matches(row)));
    if (kind === 'delete') {
      this.database[this.table] = table.filter((row) => !matched.includes(row));
      return [];
    }

    matched.forEach((row) => {
      for (const [column, value] of Object.entries(columns)) {
        if (value !== undefined) row[column] = value;
      }
    });
    return matched.map((row) => ({ ...row }));
  }
}
