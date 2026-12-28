import { handle } from '../api/handler.mjs';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, join, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)));
const port = Number(process.env.PORT || 4173);
const hosting = JSON.parse(await readFile(join(root, 'staticwebapp.config.json'), 'utf8'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
createServer(async (req, res) => {
  try {
    if (req.url === '/api/assessment') {
      let raw = '';
      for await (const part of req) {
        raw += part;
        if (raw.length > 8192) { res.writeHead(413); res.end(); return; }
      }
      let body;
      try { body = JSON.parse(raw); } catch { res.writeHead(400); res.end(); return; }
      const result = await handle({ method:req.method, headers:req.headers, body }, { preview:true });
      res.writeHead(result.status, { 'Content-Type':'application/json', 'Cache-Control':'no-store' });
      res.end(JSON.stringify(result.body));
      return;
    }
    if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) throw new Error('Outside public root');
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store',
      ...hosting.globalHeaders });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Page not found'); }
}).listen(port, '127.0.0.1', () => console.log('Local: http://127.0.0.1:' + port));
