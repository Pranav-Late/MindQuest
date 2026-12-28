// Unified local MindQuest server: serves index.html, ALL Games/ static assets,
// GET /api/config (actual provider name), and POST /api/understand (hardened).
// Run from project root: node server.js   (Node 18+, no installs required)
const http = require('http');
const fs = require('fs');
const path = require('path');
const {
  MAX_BODY_BYTES,
  getActiveProvider,
} = require('./api/_utils');
const understandHandler = require('./api/understand');

const ROOT = __dirname;

// Load .env from root if present (without exposing keys)
const ENV_CANDIDATES = [
  path.join(ROOT, '.env'),
  path.join(ROOT, '.env.txt'),
];
for (const envPath of ENV_CANDIDATES) {
  try {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const m = line.replace(/^\uFEFF/, '').match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m) process.env[m[1]] ||= m[2].replace(/^["']|["']$/g, '');
    }
  } catch {}
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function createResponseShim(res) {
  const shim = {
    statusCode: 200,
    setHeader: (k, v) => res.setHeader(k, v),
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      if (!res.headersSent) {
        res.writeHead(this.statusCode, { 'content-type': 'application/json; charset=utf-8' });
      }
      res.end(JSON.stringify(data));
    },
  };
  return shim;
}

const PORT = Number(process.env.PORT) || 3000;

http.createServer((req, res) => {
  const send = (code, body, type = 'application/json; charset=utf-8') => {
    if (res.headersSent) return;
    res.writeHead(code, { 'content-type': type });
    res.end(body);
  };

  let urlPath = '/';
  try {
    urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    return send(400, 'Bad request', 'text/plain; charset=utf-8');
  }

  // API: active provider info (safe, no secrets)
  if ((req.method === 'GET' || req.method === 'HEAD') && urlPath === '/api/config') {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'HEAD') return send(200, '');
    return send(200, JSON.stringify(getActiveProvider(process.env)));
  }

  // API: hardened emotional understanding endpoint
  if (urlPath === '/api/understand') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(405, JSON.stringify({ error: 'method_not_allowed', message: 'Use POST.' }));
    }
    const chunks = [];
    let size = 0;
    let aborted = false;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) {
        aborted = true;
        send(413, JSON.stringify({ error: 'payload_too_large', message: 'Request body exceeds allowed size.' }));
        req.destroy();
      } else {
        chunks.push(c);
      }
    });
    req.on('end', async () => {
      if (aborted) return;
      const bodyStr = Buffer.concat(chunks).toString('utf8');
      const reqShim = { method: req.method, headers: req.headers, socket: req.socket, body: bodyStr };
      await understandHandler(reqShim, createResponseShim(res));
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, '{}');

  // Never serve dotfiles (.env, .git, etc.)
  if (urlPath.split('/').some((seg) => seg.startsWith('.'))) {
    return send(403, 'Forbidden', 'text/plain; charset=utf-8');
  }

  const rootResolved = path.resolve(ROOT);
  let filePath = path.resolve(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  // Prevent directory traversal outside ROOT
  if (filePath !== rootResolved && !filePath.startsWith(rootResolved + path.sep)) {
    return send(403, 'Forbidden', 'text/plain; charset=utf-8');
  }

  try {
    let stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      stat = fs.statSync(filePath);
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': contentType });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  } catch {
    send(404, 'Not found', 'text/plain; charset=utf-8');
  }
}).listen(PORT, '127.0.0.1', () => {
  const info = getActiveProvider(process.env);
  console.log(`MindQuest running at http://localhost:${PORT}  (AI: ${info.providerLabel})`);
});
