// Minimal, zero-dependency API for the bundle builder.
//
//   GET /api/catalog  → data/catalog.json (re-read per request, so edits show up without a restart)

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const CATALOG_PATH = join(ROOT, 'data', 'catalog.json');
const DIST_DIR = join(ROOT, 'dist');
const SERVE_DIST = process.argv.includes('--serve-dist');
const PORT = Number(process.env.PORT ?? (SERVE_DIST ? 4173 : 3001));

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data), {
    'Content-Type': MIME_TYPES['.json'],
    'Cache-Control': 'no-cache',
  });
}

async function handleCatalog(res) {
  try {
    const catalog = JSON.parse(await readFile(CATALOG_PATH, 'utf8'));
    sendJson(res, 200, catalog);
  } catch (error) {
    console.error('[api] Failed to read catalog:', error);
    sendJson(res, 500, { error: 'Catalog is unavailable.' });
  }
}

async function handleStatic(pathname, res) {
  const requested = normalize(join(DIST_DIR, decodeURIComponent(pathname)));
  const isInsideDist = requested === DIST_DIR || requested.startsWith(DIST_DIR + sep);
  const filePath = isInsideDist && extname(requested) ? requested : join(DIST_DIR, 'index.html');

  try {
    const body = await readFile(filePath);
    const isHashedAsset = filePath.includes(`${sep}assets${sep}`);
    send(res, 200, body, {
      'Content-Type': MIME_TYPES[extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
  } catch {
    send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, 'Method not allowed', { Allow: 'GET, HEAD' });
  }
  if (pathname === '/api/catalog')
	return handleCatalog(res);
  if (pathname.startsWith('/api/'))
	return sendJson(res, 404, { error: 'Not found.' });
  if (SERVE_DIST)
	return handleStatic(pathname, res);
  return sendJson(res, 404, { error: 'Not found.' });
});

server.listen(PORT, () => {
  const mode = SERVE_DIST ? 'app + API' : 'API';
  console.log(`[server] ${mode} running at http://localhost:${PORT}`);
});
