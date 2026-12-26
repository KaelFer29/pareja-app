import type { FakeDatabase, Row } from '../support/database';
import { FakeQuery } from '../support/fake-query';

const NOT_FILTERS = ['select', 'order', 'limit', 'or'];

let createdRows = 0;

type RestRequest = {
  method: string;
  table: string;
  params: URLSearchParams;
  columns?: Row;
};

function parseValue(text: string) {
  if (text === 'true') return true;
  if (text === 'false') return false;
  return text;
}

function applyFilter(query: FakeQuery, column: string, condition: string) {
  const dot = condition.indexOf('.');
  const operator = condition.slice(0, dot);
  const value = condition.slice(dot + 1);
  if (operator === 'eq') return query.eq(column, parseValue(value));
  if (operator === 'neq') return query.neq(column, parseValue(value));
  if (operator === 'gte') return query.gte(column, value);
  if (operator === 'lte') return query.lte(column, value);
  if (operator === 'lt') return query.lt(column, value);
  throw new Error(`El modo demo no conoce el filtro ${column}=${condition}`);
}

function applyOrder(query: FakeQuery, order: string) {
  for (const part of order.split(',')) {
    const [column, direction, nulls] = part.split('.');
    query.order(column, {
      ascending: direction !== 'desc',
      nullsFirst: nulls ? nulls === 'nullsfirst' : undefined,
    });
  }
}

function applyWrite(query: FakeQuery, method: string, columns: Row) {
  const now = new Date().toISOString();
  if (method === 'POST') {
    query.insert({ id: `demo-${++createdRows}`, created_at: now, updated_at: now, ...columns });
  }
  if (method === 'PATCH') query.update(columns);
  if (method === 'DELETE') query.delete();
}

export async function runRestQuery(
  database: FakeDatabase,
  { method, table, params, columns = {} }: RestRequest,
) {
  const query = new FakeQuery(table, database, async (_call, succeed) => succeed());
  applyWrite(query, method, columns);
  for (const [column, condition] of params) {
    if (!NOT_FILTERS.includes(column)) applyFilter(query, column, condition);
  }
  const order = params.get('order');
  const limit = params.get('limit');
  if (order) applyOrder(query, order);
  if (limit) query.limit(Number(limit));

  const { data, count } = await query;
  return { rows: data as Row[], count: count ?? 0 };
}
