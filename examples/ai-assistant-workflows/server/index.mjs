import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  scriptedProposal,
  toAssistantResult,
  validatePrompt,
} from './policy.mjs';
import { interpretWithModel } from './provider.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT ?? 5178);
const key = process.env.OPENAI_API_KEY;
const model = process.env.AI_MODEL;
if (Boolean(key) !== Boolean(model))
  throw new Error('Set both OPENAI_API_KEY and AI_MODEL, or neither.');

const vite = await createViteServer({
  root,
  server: { middlewareMode: true },
  appType: 'spa',
});
function send(response, status, value) {
  response.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(value));
}

async function readBody(request) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 16384) throw new Error('Request is too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const server = createServer(async (request, response) => {
  // This is a local demo, not an authenticated public service. Reject other hosts/origins.
  const host = request.headers.host;
  const hosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
  if (
    !hosts.has(host) ||
    (request.headers.origin && request.headers.origin !== `http://${host}`)
  ) {
    return send(response, 403, { error: 'Use the local demo origin.' });
  }
  const url = new URL(request.url, `http://${host}`);
  if (url.pathname === '/api/status' && request.method === 'GET') {
    return send(response, 200, { mode: key ? 'live' : 'scripted' });
  }
  const route = /^\/api\/interpret\/(grid|pivot)$/.exec(url.pathname);
  if (route && request.method === 'POST') {
    const controller = new AbortController();
    response.on('close', () => {
      if (!response.writableEnded) controller.abort();
    });
    try {
      if (!request.headers['content-type']?.startsWith('application/json')) {
        return send(response, 415, { error: 'Send application/json.' });
      }
      const prompt = validatePrompt(await readBody(request));
      const proposal = key
        ? await interpretWithModel(prompt, route[1], {
            key,
            model,
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(30000),
            ]),
          })
        : scriptedProposal(prompt);
      const result = toAssistantResult(route[1], proposal);
      if (!controller.signal.aborted) send(response, 200, result);
    } catch (error) {
      if (!controller.signal.aborted)
        send(response, 400, {
          error:
            error instanceof Error ? error.message : 'Interpretation failed.',
        });
    }
    return;
  }
  if (url.pathname.startsWith('/api/'))
    return send(response, 404, { error: 'Unknown route.' });
  vite.middlewares(request, response);
});

server.listen(port, '127.0.0.1', () => {
  console.log(
    `AI example: http://127.0.0.1:${port} (${key ? 'live' : 'scripted'} mode)`,
  );
});
