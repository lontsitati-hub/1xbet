import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, relative } from 'node:path';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream';

const root = join(process.cwd(), 'dist');
const port = Number(process.env.PORT || 3000);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
};
const compressible = new Set(['.html', '.js', '.css', '.json', '.svg']);

createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400); res.end('Bad request'); return;
  }
  const requested = normalize(join(root, pathname === '/' ? 'index.html' : pathname));
  if (relative(root, requested).startsWith('..')) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  const file = existsSync(requested) && statSync(requested).isFile() ? requested : join(root, '404.html');
  if (!existsSync(file)) { res.writeHead(404); res.end('Not found'); return; }
  const extension = extname(file).toLowerCase();
  const isFingerprintAsset = /(?:\.|-)[a-f0-9]{8,}\./i.test(file);
  const headers = {
    'Content-Type': mime[extension] || 'application/octet-stream',
    'Cache-Control': isFingerprintAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    'Vary': 'Accept-Encoding',
  };
  const acceptsGzip = String(req.headers['accept-encoding'] || '').includes('gzip');
  if (acceptsGzip && compressible.has(extension)) {
    headers['Content-Encoding'] = 'gzip';
    res.writeHead(200, headers);
    pipeline(createReadStream(file), createGzip({ level: 6 }), res, () => {});
  } else {
    res.writeHead(200, headers);
    createReadStream(file).pipe(res);
  }
}).listen(port, '0.0.0.0', () => console.log(`Optimized preview serving ${root} on :${port}`));
