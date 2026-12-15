import { assertEquals } from 'jsr:@std/assert@1';

import { buildNotesPhotos, type NotesPhotosInput } from './notes-photos.ts';

const KAEL = 'user-kael';
const ANA = 'user-ana';

function input(overrides: Partial<NotesPhotosInput> = {}): NotesPhotosInput {
  return {
    now: new Date('2026-12-15T17:00:00Z'),
    members: [
      { userId: KAEL, name: 'Kael' },
      { userId: ANA, name: 'Ana' },
    ],
    note: {
      title: ' Paseos ',
      content: ' Vamos al museo ',
      author_id: KAEL,
      created_at: '2026-12-11T22:57:23Z',
    },
    replyCount: 2,
    lastReply: {
      content: 'Buena\n\nidea',
      author_id: ANA,
      created_at: '2026-12-15T02:30:00Z',
    },
    photos: [
      { url: 'https://x/1', caption: ' En el parque ', created_at: '2026-12-15T02:27:00Z' },
      { url: 'https://x/2', caption: null, created_at: '2026-12-10T12:00:00Z' },
    ],
    ...overrides,
  };
}

Deno.test('the note carries author, Santiago date and its last reply', () => {
  const feed = buildNotesPhotos(input());
  assertEquals(feed.generated_at, '2026-12-15T14:00:00-03:00');
  assertEquals(feed.names, 'Kael y Ana');
  assertEquals(feed.note, {
    title: 'Paseos',
    content: 'Vamos al museo',
    author: 'Kael',
    at: '2026-12-11T19:57:23-03:00',
    days_ago: 4,
    title_size: 96,
    text_size: 32,
    centered: true,
    more_in_app: false,
    reply_count: 2,
    last_reply: {
      author: 'Ana',
      content: 'Buena idea',
      at: '2026-12-14T23:30:00-03:00',
      days_ago: 1,
    },
  });
});

Deno.test('photos keep their order, caption and Santiago day', () => {
  assertEquals(buildNotesPhotos(input()).photos, [
    { url: 'https://x/1', caption: 'En el parque', date: '2026-12-14' },
    { url: 'https://x/2', caption: null, date: '2026-12-10' },
  ]);
});

Deno.test('a deleted author is shown as Alguien', () => {
  const base = input();
  const feed = buildNotesPhotos(input({ note: base.note && { ...base.note, author_id: null } }));
  assertEquals(feed.note?.author, 'Alguien');
});

Deno.test('missing note, reply and photos are empty values', () => {
  const empty = buildNotesPhotos(input({ note: null, lastReply: null, replyCount: 0, photos: [] }));
  assertEquals(empty.note, null);
  assertEquals(empty.photos, []);
  const alone = buildNotesPhotos(input({ lastReply: null, replyCount: 0 }));
  assertEquals(alone.note?.last_reply, null);
  assertEquals(alone.note?.reply_count, 0);
});

Deno.test('a long reply is shortened so the answer stays small', () => {
  const base = input();
  const feed = buildNotesPhotos(
    input({ lastReply: base.lastReply && { ...base.lastReply, content: 'hola '.repeat(400) } }),
  );
  assertEquals((feed.note?.last_reply?.content.length ?? 0) <= 200, true);
});
