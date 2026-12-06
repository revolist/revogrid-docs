import { createServer } from 'vite';
import { openBookingStore } from './store.ts';
import { createBookingServer } from './http.ts';

const store = openBookingStore();
const api = createBookingServer(store);
api.listen(49314, '127.0.0.1');
const vite = await createServer();
await vite.listen();
vite.printUrls();

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    await vite.close();
    api.close(() => {
      store.close();
      process.exit(0);
    });
  });
}
