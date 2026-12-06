import { createServer, type IncomingMessage } from 'node:http';
import { bookingAvailability, bookingResources } from '../shared/fixtures.ts';
import type { BookingStore } from './store.ts';

async function body(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 64 * 1024) throw new Error('Request too large.');
    chunks.push(Buffer.from(chunk));
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

// Loopback-only teaching server. Add your authenticated tenant and permission
// boundary before exposing equivalent endpoints to other users.
export function createBookingServer(store: BookingStore) {
  return createServer(async (request, response) => {
    response.setHeader('Content-Type', 'application/json');
    response.setHeader('Cache-Control', 'no-store');
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    try {
      if (request.method === 'GET' && url.pathname === '/api/events') {
        const events = store.list(
          url.searchParams.get('start') ?? '',
          url.searchParams.get('end') ?? '',
          url.searchParams.getAll('resource'),
        );
        response.end(JSON.stringify({ events, rangeComplete: true }));
      } else if (
        request.method === 'GET' &&
        url.pathname === '/api/resources'
      ) {
        response.end(JSON.stringify({ resources: bookingResources }));
      } else if (
        request.method === 'GET' &&
        url.pathname === '/api/availability'
      ) {
        response.end(JSON.stringify({ availability: bookingAvailability }));
      } else if (
        request.method === 'POST' &&
        url.pathname === '/api/commands'
      ) {
        const receipt = store.submit(
          await body(request),
          request.headers['x-demo-reject'] === 'true',
        );
        if (request.headers['x-demo-lose-response'] === 'true') {
          // Receipt and booking have already committed in one transaction.
          response.destroy();
        } else {
          response.end(JSON.stringify(receipt));
        }
      } else if (
        request.method === 'GET' &&
        url.pathname.startsWith('/api/receipts/')
      ) {
        response.end(
          JSON.stringify(
            store.recover(decodeURIComponent(url.pathname.slice(14))),
          ),
        );
      } else if (request.method === 'POST' && url.pathname === '/api/reset') {
        store.reset();
        response.end(JSON.stringify({ reset: true }));
      } else {
        response.statusCode = 404;
        response.end(JSON.stringify({ error: 'Not found.' }));
      }
    } catch (error) {
      response.statusCode = 400;
      response.end(
        JSON.stringify({
          error: error instanceof Error ? error.message : 'Invalid request.',
        }),
      );
    }
  });
}
