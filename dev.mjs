import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createProgressHandler } from './api/progress.js';
import { SimulatedBlob } from './lib/progress-storage.js';

const started = Date.now();
const clockRate = Number(process.env.H2O_DEV_CLOCK_RATE ?? 1);
const progress = createProgressHandler({
  storage: new SimulatedBlob(), code: 'local-fixture', adminCode: 'prueba-medallas',
  limits: { target: 20, preventive: 30, critical: 40, limit: 50 },
  now: () => started + Math.round((Date.now() - started) * clockRate)
});
const worker = await mkdtemp(resolve(tmpdir(), 'h2o-dev-'));
const workerPath = resolve(worker, 'sw.js');
execFileSync(process.execPath, ['scripts/build-offline.mjs', workerPath]);
const workerSource = await readFile(workerPath);
await rm(worker, { recursive: true });

const root = resolve('public');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary'
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/sw.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(workerSource);
    return;
  }
  if (url.pathname === '/api/progress') {
    req.query = Object.fromEntries(url.searchParams);
    if (req.method === 'POST') {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 4 * 1024 * 1024) {
          res.writeHead(413).end();
          return;
        }
        chunks.push(chunk);
      }
      req.body = Buffer.concat(chunks).toString('utf8');
    }
    res.status = status => { res.statusCode = status; return res; };
    res.json = value => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(value));
    };
    await progress(req, res);
    return;
  }
  try {
    const file = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(root + sep)) return res.writeHead(404).end();
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, '0.0.0.0', () => console.log(`H2O Estudio: http://localhost:${port}`));
