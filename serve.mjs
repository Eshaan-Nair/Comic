// Tiny preview server: node serve.mjs  ->  http://localhost:5180
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
const root = import.meta.dirname, types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
createServer(async (q, r) => {
  try {
    const p = normalize(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (p !== root && !p.startsWith(root.endsWith(sep) ? root : root + sep)) throw 0;
    const f = p.endsWith(sep) || p === root ? join(p, 'index.html') : p;
    const body = await readFile(f);
    r.writeHead(200, { 'content-type': (types[extname(f)] || 'application/octet-stream') + ';charset=utf-8', 'cache-control': 'no-store' }).end(body);
  } catch { r.writeHead(404).end('Not found'); }
}).listen(5180, '127.0.0.1', () => console.log('http://localhost:5180'));
