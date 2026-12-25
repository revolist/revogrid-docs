import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e/docs',
  timeout: 45_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  use: {
    baseURL: 'http://127.0.0.1:49281',
    viewport: { width: 1280, height: 720 },
    colorScheme: 'light',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'DOCS_E2E=1 pnpm dev --host 127.0.0.1 --port 49281',
    // Contact form tests must use an intercepted local endpoint, never production.
    env: { VITE_API_URL: '/__e2e_contact__' },
    url: 'http://127.0.0.1:49281/demo/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
