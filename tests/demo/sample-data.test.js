import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';

import { createDemoDatabase } from './sample-data';

test('the dates move with today, except anniversaries', () => {
  const { events, couples, important_dates } = createDemoDatabase(new Date(2027, 5, 10, 12));
  expect(events[0].starts_on).toBe('2027-06-10');
  expect(couples[0].started_on).toBe('2025-02-14');
  expect(important_dates[0].date).toBe('2025-02-14');
});

test('no sample note or photo stays behind', () => {
  const { notes, photos } = createDemoDatabase(new Date(2027, 5, 10, 12));
  const created = [...notes, ...photos].map(({ created_at }) => created_at.slice(0, 4));
  expect(new Set(created)).toEqual(new Set(['2027']));
});

test('changing my profile also changes it in the couple', () => {
  const { profiles, couples } = createDemoDatabase();
  profiles[0].display_name = 'Anita';
  expect(couples[0].members[0].profile.display_name).toBe('Anita');
});

test('every sample photo has its file', () => {
  const paths = createDemoDatabase().photos.flatMap(({ storage_path, collage }) => [
    storage_path,
    ...collage.map((extra) => extra.storage_path),
  ]);
  const missing = paths.filter((path) => !existsSync(join(__dirname, 'photos', basename(path))));
  expect(paths).toHaveLength(9);
  expect(missing).toEqual([]);
});
