import { assertEquals } from 'jsr:@std/assert@1';

import { createHandler, type HandlerDeps } from './handler.ts';

const TOKEN = 'a'.repeat(40);
const FEED = { generated_at: '2026-12-14T15:42:00-03:00' };

function deps(overrides: Partial<HandlerDeps> = {}): HandlerDeps {
  return {
    token: TOKEN,
    coupleId: 'couple-1',
    loadFeed: (coupleId) => Promise.resolve({ ...FEED, coupleId }),
    readArt: (name) => Promise.resolve(new TextEncoder().encode(name)),
    ...overrides,
  };
}

function get(path: string, authorization?: string) {
  const headers = authorization ? { authorization } : undefined;
  return new Request(`https://example.supabase.co/functions/v1/trmnl-feed${path}`, { headers });
}

Deno.test('the feed answers JSON with the right bearer token', async () => {
  const response = await createHandler(deps())(get('', `Bearer ${TOKEN}`));
  assertEquals(response.status, 200);
  assertEquals(response.headers.get('content-type'), 'application/json; charset=utf-8');
  assertEquals(response.headers.get('cache-control'), 'no-store');
  assertEquals(await response.json(), { ...FEED, coupleId: 'couple-1' });
});

Deno.test('the feed refuses a missing or wrong token', async () => {
  const handler = createHandler(deps());
  for (const authorization of [undefined, `Bearer ${'b'.repeat(40)}`, TOKEN, `Bearer ${TOKEN}x`]) {
    const response = await handler(get('', authorization));
    assertEquals(response.status, 401);
    assertEquals(await response.json(), { error: 'unauthorized' });
  }
});

Deno.test('the feed refuses to run without a long enough token or a couple', async () => {
  for (const missing of [{ token: undefined }, { token: 'short' }, { coupleId: undefined }]) {
    const response = await createHandler(deps(missing))(get('', `Bearer ${TOKEN}`));
    assertEquals(response.status, 500);
    assertEquals(await response.json(), { error: 'not_configured' });
  }
});

Deno.test('the feed reports a data failure without details', async () => {
  const failing = deps({ loadFeed: () => Promise.reject(new Error('db down')) });
  const response = await createHandler(failing)(get('', `Bearer ${TOKEN}`));
  assertEquals(response.status, 502);
  assertEquals(await response.json(), { error: 'unavailable' });
});

Deno.test('art is served without a token and only for known files', async () => {
  const handler = createHandler(deps());
  const art = await handler(get('/art/christmas-adult-happy.png'));
  assertEquals(art.status, 200);
  assertEquals(art.headers.get('content-type'), 'image/png');
  assertEquals(await art.text(), 'christmas-adult-happy.png');

  for (const path of ['/art/index.ts', '/art/..%2Findex.ts', '/art/cat-happy.png']) {
    const response = await handler(get(path));
    assertEquals(response.status, 404);
    await response.body?.cancel();
  }
});

Deno.test('only GET is allowed', async () => {
  const request = new Request('https://example.supabase.co/functions/v1/trmnl-feed', {
    method: 'POST',
    headers: { authorization: `Bearer ${TOKEN}` },
  });
  const response = await createHandler(deps())(request);
  assertEquals(response.status, 405);
  await response.body?.cancel();
});
