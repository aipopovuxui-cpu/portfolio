import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const { PORTFOLIO_ADMIN_PASSWORD, PORTFOLIO_GITHUB_TOKEN } = process.env;
if (!PORTFOLIO_ADMIN_PASSWORD || !PORTFOLIO_GITHUB_TOKEN) {
  throw new Error('Задайте PORTFOLIO_ADMIN_PASSWORD и PORTFOLIO_GITHUB_TOKEN.');
}

const origin = new URL(process.env.PORTFOLIO_EDITOR_ORIGIN || 'https://popovdesigner.ru').origin;
const repo = '/repos/aipopovuxui-cpu/portfolio';
const sessionLifetime = 8 * 60 * 60 * 1000;
const attemptWindow = 60_000;
const maxAttempts = 10;
const sessions = new Map();
let attempts = [];
const digest = value => createHash('sha256').update(value).digest();
const passwordDigest = digest(PORTFOLIO_ADMIN_PASSWORD);

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

async function login(request, response) {
  const now = Date.now();
  attempts = attempts.filter(time => now - time < attemptWindow);
  if (attempts.length >= maxAttempts) {
    response.setHeader('Retry-After', '60');
    return json(response, 429, { message: 'Слишком много попыток входа. Повторите через минуту.' });
  }
  attempts.push(now);
  const chunks = [];
  let length = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > 4096) return json(response, 413, { message: 'Запрос слишком большой.' });
    chunks.push(chunk);
  }
  let credentials;
  try {
    credentials = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return json(response, 400, { message: 'Не удалось прочитать данные входа.' });
  }
  const password = typeof credentials?.password === 'string' ? credentials.password : '';
  const passwordMatches = timingSafeEqual(digest(password), passwordDigest);
  if (credentials?.username !== 'admin' || typeof credentials.password !== 'string' || !passwordMatches) {
    return json(response, 401, { message: 'Неверный логин или пароль.' });
  }
  for (const [id, expiry] of sessions) if (expiry <= now) sessions.delete(id);
  const session = randomBytes(32).toString('hex');
  sessions.set(session, now + sessionLifetime);
  return json(response, 200, { session });
}

function allowedGitHubRequest(method, url) {
  if (!url.pathname.startsWith(repo + '/')) return false;
  const path = url.pathname.slice(repo.length);
  const sha = '[a-f0-9]{40}';
  if (method === 'GET') {
    if (new RegExp(`^/git/(?:blobs|commits)/${sha}$`).test(path) || path === '/git/ref/heads/main') {
      return !url.search;
    }
    return /^\/contents\/(?:data\/portfolio-content\.js|index\.html|eis-sob\.html|case-[2-6]\.html)$/.test(path) &&
      new RegExp(`^\\?ref=(?:main|${sha})$`).test(url.search);
  }
  if (url.search) return false;
  if (method === 'POST') return /^\/git\/(?:blobs|trees|commits)$/.test(path);
  return method === 'PATCH' && path === '/git/refs/heads/main';
}

async function forward(request, response, url) {
  const headers = {
    Authorization: `Bearer ${PORTFOLIO_GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Portfolio-Editor',
  };
  let body;
  const controller = new AbortController();
  response.once('close', () => controller.abort());
  if (request.method !== 'GET') {
    if (request.headers['content-type'] !== 'application/json') {
      return json(response, 415, { message: 'Ожидается JSON.' });
    }
    const limit = url.pathname.endsWith('/git/blobs') ? 127_000_000 : 16_000_000;
    const declaredLength = request.headers['content-length'];
    if (Number(declaredLength) > limit) return json(response, 413, { message: 'Запрос слишком большой.' });
    headers['Content-Type'] = 'application/json';
    if (declaredLength !== undefined) headers['Content-Length'] = declaredLength;
    body = (async function* () {
      let length = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        length += chunk.length;
        if (length > limit) throw Object.assign(new Error('Request size limit exceeded'), { status: 413 });
        yield chunk;
      }
    })();
  }
  const upstream = await fetch(url, {
    method: request.method, headers, redirect: 'error',
    signal: AbortSignal.any([controller.signal, AbortSignal.timeout(180_000)]),
    ...(body && { body, duplex: 'half' }),
  });
  // GitHub credentials are server configuration, so its 401 is not a session failure.
  if (upstream.status === 401) {
    await upstream.body?.cancel();
    return json(response, 502, { message: 'Серверу не удалось войти в GitHub.' });
  }
  response.writeHead(upstream.status, { 'Content-Type': 'application/json; charset=utf-8' });
  if (upstream.body) await pipeline(Readable.fromWeb(upstream.body), response);
  else response.end();
}

createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Vary', 'Origin');
  if (request.method === 'GET' && request.url === '/health') return json(response, 200, { ok: true });
  if (request.headers.origin !== origin) return json(response, 403, { message: 'Недопустимый источник запроса.' });
  response.setHeader('Access-Control-Allow-Origin', origin);
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, POST, PATCH',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    });
    return response.end();
  }
  try {
    if (request.url === '/login' && request.method === 'POST') return await login(request, response);
    const session = request.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!(sessions.get(session) > Date.now())) {
      sessions.delete(session);
      return json(response, 401, { message: 'Войдите в редактор.' });
    }
    if (request.url === '/logout' && request.method === 'POST') {
      sessions.delete(session);
      return json(response, 200, { ok: true });
    }
    if (!request.url.startsWith('/github' + repo + '/')) {
      return json(response, 404, { message: 'Запрос не найден.' });
    }
    const url = new URL('https://api.github.com' + request.url.slice('/github'.length));
    if (!allowedGitHubRequest(request.method, url)) {
      return json(response, 404, { message: 'Запрос не найден.' });
    }
    return await forward(request, response, url);
  } catch (error) {
    if (response.headersSent) return response.destroy();
    if (error.cause?.status === 413) return json(response, 413, { message: 'Запрос слишком большой.' });
    return json(response, 502, { message: 'Сервер не смог обработать запрос. Повторите попытку.' });
  }
}).listen(Number(process.env.PORT || 8768), process.env.PORTFOLIO_AUTH_BIND || '127.0.0.1');
