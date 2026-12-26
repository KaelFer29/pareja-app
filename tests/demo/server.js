import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, join } from 'node:path';

import { MY_ID } from '../support/database';
import { runRestQuery } from './rest-query';
import { runRpc } from './rpc';
import { createDemoDatabase } from './sample-data';

const PORT = Number(process.env.DEMO_PORT ?? 54399);
const NEVER_EXPIRES = 4_102_444_800;
const SINGLE_ROW = 'vnd.pgrst.object';
const PHOTOS_FOLDER = join(__dirname, 'photos');

const database = createDemoDatabase();
const uploads = new Map();

const encoded = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

function parseBody(body) {
  return body.length > 0 ? JSON.parse(body.toString()) : {};
}

function answerAuth({ parts }) {
  const user = {
    id: MY_ID,
    email: 'ana@example.com',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00Z',
  };
  if (parts[2] === 'user') return { body: user };
  if (parts[2] === 'logout') return { status: 204 };
  const token = [
    { alg: 'HS256', typ: 'JWT' },
    { sub: MY_ID, exp: NEVER_EXPIRES },
  ].map(encoded);
  return {
    body: {
      access_token: `${token.join('.')}.demo`,
      refresh_token: 'demo',
      token_type: 'bearer',
      expires_in: NEVER_EXPIRES - Math.floor(Date.now() / 1000),
      expires_at: NEVER_EXPIRES,
      user,
    },
  };
}

async function answerRest({ method, parts, params, accept, body }) {
  const columns = parseBody(body);
  if (parts[2] === 'rpc') return { body: runRpc(database, parts[3], columns) };

  const { rows, count } = await runRestQuery(database, {
    method,
    table: parts[2],
    params,
    columns,
  });
  const headers = { 'content-range': `*/${count}` };
  if (!accept.includes(SINGLE_ROW)) return { body: rows, headers };
  if (rows.length > 0) return { body: rows[0], headers };
  return { status: 406, body: { code: 'PGRST116', details: 'The result contains 0 rows' } };
}

function readPhoto(path) {
  try {
    return uploads.get(path) ?? readFileSync(join(PHOTOS_FOLDER, basename(path)));
  } catch {
    return null;
  }
}

function answerStorage({ method, parts, body }) {
  const [, , , action] = parts;
  if (action === 'sign') {
    const paths = parseBody(body).paths;
    return { body: paths.map((path) => ({ path, error: null, signedURL: `/files/${path}` })) };
  }
  if (method === 'POST') uploads.set(parts.slice(4).join('/'), body);
  if (method !== 'GET') return { body: {} };
  const photo = readPhoto(parts.slice(3).join('/'));
  return photo ? { body: photo, type: 'image/jpeg' } : { status: 404, body: {} };
}

function answer(request) {
  const [service] = request.parts;
  if (service === 'auth') return answerAuth(request);
  if (service === 'rest') return answerRest(request);
  if (service === 'storage') return answerStorage(request);
  return { status: 404, body: {} };
}

async function readRequest(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const url = new URL(request.url ?? '/', 'http://demo');
  return {
    method: request.method ?? 'GET',
    parts: decodeURIComponent(url.pathname).split('/').filter(Boolean),
    params: url.searchParams,
    accept: request.headers.accept ?? '',
    body: Buffer.concat(chunks),
  };
}

async function respond(request, response) {
  const {
    status = 200,
    body,
    type = 'application/json',
    headers,
  } = await answer(await readRequest(request));
  response.writeHead(status, { 'content-type': type, ...headers });
  response.end(Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

createServer((request, response) => {
  respond(request, response).catch((error) => {
    console.error(`${request.method} ${request.url}: ${error.message}`);
    response.writeHead(500).end(JSON.stringify({ message: error.message }));
  });
}).listen(PORT, () => console.log(`Datos de muestra en el puerto ${PORT}`));
