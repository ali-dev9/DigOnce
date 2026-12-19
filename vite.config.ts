import { Readable } from 'node:stream';
import { defineConfig, type Connect } from 'vite';
import worker from './worker';
import { parsePath } from './src/work-order-api';

const localParse: Connect.NextHandleFunction = async (req, res, next) => {
  const url = new URL(req.url ?? '/', 'http://' + (req.headers.host || '127.0.0.1'));
  if (url.pathname !== parsePath) return next();

  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(name, value);
  }
  const init: RequestInit & { duplex?: 'half' } = { headers, method: req.method };
  if (req.method === 'POST') {
    init.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
    init.duplex = 'half';
  }

  try {
    const response = await worker.fetch(new Request(url, init), {});
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  } catch {
    res.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ error: 'Live AI is unavailable. Continue with manual entry or a saved demo example.' }));
  }
};

export default defineConfig({
  plugins: [{
    name: 'dig-once-local-api',
    configureServer(server) { server.middlewares.use(localParse); },
    configurePreviewServer(server) { server.middlewares.use(localParse); },
  }],
});

