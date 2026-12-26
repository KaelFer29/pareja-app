import type { FakeDatabase } from '../support/database';
import { runRestQuery } from './rest-query';

let database: FakeDatabase;

beforeEach(() => {
  database = {
    notes: [
      { id: 'a', couple_id: 'one', pinned: false, position: 2 },
      { id: 'b', couple_id: 'one', pinned: true, position: 3 },
      { id: 'c', couple_id: 'one', pinned: false, position: 1 },
      { id: 'd', couple_id: 'two', pinned: false, position: 1 },
    ],
  };
});

function run(method: string, params: string, columns?: Record<string, unknown>) {
  return runRestQuery(database, {
    method,
    table: 'notes',
    params: new URLSearchParams(params),
    columns,
  });
}

const idsOf = (rows: Record<string, unknown>[]) => rows.map(({ id }) => id);

test('reads the filters, the order and the limit of the address', async () => {
  const sorted = await run('GET', 'select=*&couple_id=eq.one&order=pinned.desc,position.asc');
  expect(idsOf(sorted.rows)).toEqual(['b', 'c', 'a']);
  const loose = await run('GET', 'pinned=eq.false&position=lt.2&limit=1');
  expect(loose.rows).toHaveLength(1);
  expect(loose.count).toBe(2);
});

test('every new row has its own id', async () => {
  const first = await run('POST', 'select=*', { title: 'Uno' });
  const second = await run('POST', 'select=*', { title: 'Dos' });
  expect(first.rows[0].id).not.toBe(second.rows[0].id);
  expect(database.notes).toHaveLength(6);
});

test('changes and deletes only the rows that match', async () => {
  await run('PATCH', 'id=eq.a', { pinned: true });
  await run('DELETE', 'id=eq.c');
  expect(database.notes.map(({ id, pinned }) => [id, pinned])).toEqual([
    ['a', true],
    ['b', true],
    ['d', false],
  ]);
});

test('tells which filter it does not know', async () => {
  await expect(run('GET', 'id=ilike.a')).rejects.toThrow('id=ilike.a');
});
