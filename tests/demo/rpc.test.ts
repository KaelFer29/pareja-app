import { createDatabase, MY_ID, type FakeDatabase } from '../support/database';
import { runRpc } from './rpc';

let database: FakeDatabase;

beforeEach(() => {
  database = createDatabase();
});

test('reorders the notes as they were left', () => {
  runRpc(database, 'reorder_notes', { ordered_ids: ['note-love', 'note-groceries'] });
  expect(database.notes.map(({ id, position }) => [id, position])).toEqual([
    ['note-groceries', 2],
    ['note-love', 1],
  ]);
});

test('shares several photos as one collage of mine', () => {
  runRpc(database, 'share_photos', {
    target_couple_id: 'couple-1',
    photo_ids: ['one', 'two', 'three'],
    photo_caption: '',
    cover_width: 1600,
    cover_height: 900,
  });
  expect(database.photos.at(-1)).toMatchObject({
    id: 'one',
    storage_path: 'couple-1/one.jpg',
    caption: null,
    width: 1600,
    uploaded_by: MY_ID,
    collage: [
      { id: 'two', storage_path: 'couple-1/two.jpg', position: 1 },
      { id: 'three', storage_path: 'couple-1/three.jpg', position: 2 },
    ],
  });
});

test('remembers who took care of the pet', () => {
  const pet = runRpc(database, 'care_for_pet', { action: 'play', local_day: '2026-12-25' });
  expect(pet).toBe(database.pets[0]);
  expect(pet).toMatchObject({
    last_action: 'play',
    last_actor: MY_ID,
    last_care_on: '2026-12-25',
  });
});

test('answers empty to a function it does not have', () => {
  expect(runRpc(database, 'schedule_outing', {})).toBeNull();
});
