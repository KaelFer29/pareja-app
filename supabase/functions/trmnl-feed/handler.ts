import { ART_FILES } from './feed.ts';

const MIN_TOKEN_LENGTH = 32;
const ART_PATH = /\/art\/([^/]+)$/;
const NOTES_PHOTOS_PATH = /\/notes-photos\/?$/;

export type HandlerDeps = {
  token: string | undefined;
  coupleId: string | undefined;
  loadFeed: (coupleId: string) => Promise<unknown>;
  loadNotesPhotos: (coupleId: string) => Promise<unknown>;
  readArt: (name: string) => Promise<Uint8Array<ArrayBuffer>>;
};

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function digest(value: string) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

async function tokensMatch(authorization: string | null, token: string) {
  const [given, expected] = await Promise.all([
    digest(authorization ?? ''),
    digest(`Bearer ${token}`),
  ]);
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= given[index] ^ expected[index];
  }
  return difference === 0;
}

async function serveArt(name: string, readArt: HandlerDeps['readArt']) {
  if (!ART_FILES.has(name)) return json({ error: 'not_found' }, 404);
  return new Response(await readArt(name), {
    headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' },
  });
}

export function createHandler(deps: HandlerDeps) {
  return async function handle(request: Request) {
    if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405);

    const { pathname } = new URL(request.url);
    const art = pathname.match(ART_PATH);
    if (art) return serveArt(art[1], deps.readArt);

    const { token, coupleId } = deps;
    if (!token || token.length < MIN_TOKEN_LENGTH || !coupleId) {
      return json({ error: 'not_configured' }, 500);
    }
    if (!(await tokensMatch(request.headers.get('authorization'), token))) {
      return json({ error: 'unauthorized' }, 401);
    }

    const load = NOTES_PHOTOS_PATH.test(pathname) ? deps.loadNotesPhotos : deps.loadFeed;
    try {
      return json(await load(coupleId), 200);
    } catch (error) {
      console.error('trmnl-feed could not load the feed', error);
      return json({ error: 'unavailable' }, 502);
    }
  };
}
