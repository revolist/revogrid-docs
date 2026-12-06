import { createServer } from 'node:http';
import { createServer as createViteServer } from 'vite';
import { createDatabase, loadPivot } from './sql-pivot.mjs';

const db = createDatabase();
const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: 'spa',
});
const server = createServer(async (req, res) => {
  if (req.url !== '/api/pivot/load') return vite.middlewares(req, res);
  if (req.method !== 'POST') {
    res.writeHead(405, { Allow: 'POST' }).end();
    return;
  }
  try {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 16_384) {
        res.writeHead(413).end('Request too large');
        return;
      }
      chunks.push(chunk);
    }
    const request = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    // Local synthetic demo scope. In production, derive this from the verified session.
    const response = loadPivot(db, request, 'demo');
    res
      .writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      })
      .end(JSON.stringify(response));
  } catch (error) {
    res
      .writeHead(400, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ error: error.message }));
  }
});
server.listen(49315, '127.0.0.1', () =>
  console.log('SQL Pivot: http://127.0.0.1:49315'),
);
async function close() {
  server.close();
  await vite.close();
  db.close();
}
process.once('SIGINT', close);
process.once('SIGTERM', close);
