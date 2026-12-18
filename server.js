const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const NODE_MODULES_DIR = path.join(__dirname, 'node_modules');
const DATA_DIR = path.join(__dirname, 'data');
const DEFAULTS_FILE = path.join(DATA_DIR, 'defaults.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const VENDOR_ROUTES = {
  '/vendor/jspdf.umd.min.js': path.join(NODE_MODULES_DIR, 'jspdf', 'dist', 'jspdf.umd.min.js'),
  '/vendor/html2canvas.min.js': path.join(NODE_MODULES_DIR, 'html2canvas', 'dist', 'html2canvas.min.js'),
};

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(err.code === 'ENOENT' ? 'Not Found' : 'Internal Server Error');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

function readJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const reqPath = (req.url || '/').split('?')[0];

  // Persistent defaults API (saves signature + profile on disk)
  if (reqPath === '/api/defaults' && req.method === 'GET') {
    fs.readFile(DEFAULTS_FILE, 'utf8', (err, raw) => {
      if (err) {
        if (err.code === 'ENOENT') return sendJson(res, 200, {});
        return sendJson(res, 500, { error: 'Failed to read defaults' });
      }
      try {
        return sendJson(res, 200, JSON.parse(raw));
      } catch {
        return sendJson(res, 200, {});
      }
    });
    return;
  }

  if (reqPath === '/api/defaults' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DEFAULTS_FILE, JSON.stringify(body, null, 2), 'utf8');
      return sendJson(res, 200, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Invalid JSON' });
    }
  }

  if (VENDOR_ROUTES[reqPath]) {
    return sendFile(res, VENDOR_ROUTES[reqPath]);
  }

  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  sendFile(res, fullPath);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Cover Letter Generator running at http://127.0.0.1:${PORT}`);
});
